package com.conectacaboverde.business.image;

import com.conectacaboverde.business.entity.Business;
import com.conectacaboverde.business.entity.BusinessStatus;
import com.conectacaboverde.business.repository.BusinessRepository;
import com.conectacaboverde.exception.BusinessNotFoundException;
import com.conectacaboverde.exception.UnauthorizedBusinessAccessException;
import com.conectacaboverde.media.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.NoSuchFileException;
import java.time.Instant;
import java.util.*;

@Service
@Transactional
public class BusinessImageService {
    private final BusinessRepository businesses;
    private final BusinessImageRepository images;
    private final ImageProcessor processor;
    private final MediaStorage storage;
    private final MediaCleanup cleanup;

    public BusinessImageService(BusinessRepository businesses, BusinessImageRepository images,
                                ImageProcessor processor, MediaStorage storage, MediaCleanup cleanup) {
        this.businesses = businesses;
        this.images = images;
        this.processor = processor;
        this.storage = storage;
        this.cleanup = cleanup;
    }

    private Business find(Long id, boolean lock) {
        return (lock ? businesses.lockById(id) : businesses.findById(id))
                .orElseThrow(() -> new BusinessNotFoundException("Negócio não encontrado"));
    }

    private boolean canManage(Business business, Authentication auth) {
        return auth != null && auth.isAuthenticated() &&
                (auth.getAuthorities().stream().anyMatch(a -> java.util.Set.of("ROLE_ADMIN","ROLE_SUPER_ADMIN","ROLE_MODERATOR").contains(a.getAuthority()))
                        || isOwner(business, auth));
    }

    private static boolean isOwner(Business business, Authentication auth) {
        return business.getOwner().getEmail().equals(auth.getName());
    }

    // Photos added or removed by the owner need a new review. Staff changes and reordering do not.
    private static void requireReview(Business business, Authentication auth) {
        if (business.getStatus() == BusinessStatus.APPROVED && isOwner(business, auth))
            business.setStatus(BusinessStatus.PENDING);
    }

    private Business manage(Long id, Authentication auth) {
        Business business = find(id, true);
        if (!canManage(business, auth))
            throw new UnauthorizedBusinessAccessException("Não tem permissão para gerir estas imagens");
        return business;
    }

    private void checkVisible(Business business, Authentication auth) {
        if (business.getStatus() != BusinessStatus.APPROVED && !canManage(business, auth))
            throw new BusinessNotFoundException("Negócio não encontrado");
    }

    @Transactional(readOnly = true)
    public List<BusinessImageDTO> list(Long businessId, Authentication auth) {
        checkVisible(find(businessId, false), auth);
        return metadata(businessId);
    }

    // Used only by the existing owner, admin and approved-directory response builders.
    @Transactional(readOnly = true)
    public List<BusinessImageDTO> metadata(Long businessId) {
        return images.findByBusinessIdOrderByPositionAscIdAsc(businessId).stream()
                .map(BusinessImageDTO::from).toList();
    }

    public BusinessImageDTO upload(Long businessId, ImageType type, MultipartFile file, Authentication auth) {
        Business business = manage(businessId, auth);
        List<BusinessImage> existing = images.findByBusinessIdOrderByPositionAscIdAsc(businessId);
        var sameType = existing.stream().filter(i -> i.type == type).toList();
        if (type == ImageType.GALLERY && sameType.size() >= 15)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A galeria está limitada a 15 fotografias.");
        var processed = processor.process(file);
        String id = UUID.randomUUID().toString();
        BusinessImage image = new BusinessImage();
        image.id = id;
        image.business = business;
        image.type = type;
        if (type == ImageType.GALLERY) {
            Set<Integer> used = new HashSet<>();
            sameType.forEach(i -> used.add(i.slot));
            while (used.contains(image.slot)) image.slot++;
            image.position = sameType.stream().mapToInt(i -> i.position).max().orElse(-1) + 1;
        }
        image.fullKey = id + "-full." + processed.extension();
        image.thumbnailKey = id + "-thumb." + processed.extension();
        image.width = processed.width();
        image.height = processed.height();
        image.contentType = processed.contentType();
        image.sizeBytes = processed.full().length;
        image.uploadedAt = Instant.now();
        cleanup.removeOnRollback(image.fullKey, image.thumbnailKey);
        try {
            storage.put(image.fullKey, processed.full());
            storage.put(image.thumbnailKey, processed.thumb());
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Não foi possível guardar a imagem.", ex);
        }
        if (type != ImageType.GALLERY && !sameType.isEmpty()) {
            remove(sameType.getFirst());
            images.flush();
        }
        requireReview(business, auth);
        return BusinessImageDTO.from(images.saveAndFlush(image));
    }

    private BusinessImage image(Long businessId, String id) {
        return images.findByBusinessIdAndId(businessId, id)
                .orElseThrow(() -> new BusinessNotFoundException("Imagem não encontrada"));
    }

    public void delete(Long businessId, String id, Authentication auth) {
        Business business = manage(businessId, auth);
        remove(image(businessId, id));
        requireReview(business, auth);
    }

    // BusinessService holds a write lock when removing an entire business.
    public void deleteAll(Long businessId) {
        images.findByBusinessIdOrderByPositionAscIdAsc(businessId).forEach(this::remove);
        images.flush();
    }

    private void remove(BusinessImage image) {
        cleanup.removeAfterCommit(image.fullKey, image.thumbnailKey);
        images.delete(image);
    }

    public List<BusinessImageDTO> reorder(Long businessId, List<String> ids, Authentication auth) {
        manage(businessId, auth);
        var gallery = images.findByBusinessIdOrderByPositionAscIdAsc(businessId).stream()
                .filter(i -> i.type == ImageType.GALLERY).toList();
        if (ids == null || ids.size() != gallery.size() ||
                !new HashSet<>(ids).equals(new HashSet<>(gallery.stream().map(i -> i.id).toList())))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Indique cada imagem da galeria uma única vez.");
        for (BusinessImage image : gallery) image.position = ids.indexOf(image.id);
        images.flush();
        return metadata(businessId);
    }

    public record Content(byte[] bytes, String contentType) {}

    @Transactional(readOnly = true)
    public Content content(Long businessId, String id, boolean thumbnail, Authentication auth) {
        checkVisible(find(businessId, false), auth);
        BusinessImage image = image(businessId, id);
        try {
            return new Content(storage.read(thumbnail ? image.thumbnailKey : image.fullKey), image.contentType);
        } catch (NoSuchFileException ex) {
            throw new BusinessNotFoundException("Ficheiro de imagem não encontrado");
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Não foi possível ler a imagem.", ex);
        }
    }
}

