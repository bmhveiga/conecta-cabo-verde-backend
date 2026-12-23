package com.conectacaboverde.user.profile;

import com.conectacaboverde.business.dto.BusinessResponseDTO;
import com.conectacaboverde.business.entity.BusinessStatus;
import com.conectacaboverde.business.repository.BusinessRepository;
import com.conectacaboverde.business.service.BusinessService;
import com.conectacaboverde.catalog.repository.IslandRepository;
import com.conectacaboverde.catalog.repository.MunicipalityRepository;
import com.conectacaboverde.media.*;
import com.conectacaboverde.user.entity.User;
import com.conectacaboverde.user.repository.UserRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.*;

@Service
@Transactional
public class ProfileService {
    private final UserRepository users;
    private final BusinessRepository businesses;
    private final BusinessService businessService;
    private final FavoriteRepository favorites;
    private final com.conectacaboverde.admin.PlatformConfig platform;
    private final IslandRepository islands;
    private final MunicipalityRepository municipalities;
    private final ImageProcessor processor;
    private final MediaStorage storage;
    private final MediaCleanup cleanup;
    private final Map<String, Map<String, List<String>>> diaspora;

    public ProfileService(UserRepository users, BusinessRepository businesses, BusinessService businessService,
                          FavoriteRepository favorites, com.conectacaboverde.admin.PlatformConfig platform, IslandRepository islands, MunicipalityRepository municipalities,
                          ImageProcessor processor, MediaStorage storage, MediaCleanup cleanup, ObjectMapper mapper) throws IOException {
        this.users = users; this.businesses = businesses; this.businessService = businessService;
        this.favorites = favorites; this.platform=platform; this.islands = islands; this.municipalities = municipalities;
        this.processor = processor; this.storage = storage; this.cleanup = cleanup;
        try (var stream = new ClassPathResource("profile-diaspora.json").getInputStream()) {
            diaspora = mapper.readValue(stream, new TypeReference<>() {});
        }
    }

    private User current(String email, boolean lock) {
        return (lock ? users.lockByEmail(email) : users.findByEmail(email))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Volte a iniciar sessão."));
    }
    private ProfileDTO dto(User u) {
        return new ProfileDTO(u.getId(), u.getFullName(), u.getEmail(), u.getRole(), u.getBiography(), u.getCountry(),
            u.getRegion(), u.getCity(), u.getPhone(), u.getAvatarKey() != null, businesses.countByOwnerId(u.getId()));
    }
    @Transactional(readOnly = true)
    public ProfileDTO get(String email) { return dto(current(email, false)); }
    public ProfileDTO update(String email, ProfileDTO.Update request) {
        User user = current(email, true);
        String country = clean(request.country()), region = clean(request.region()), city = clean(request.city());
        validateLocation(country, region, city);
        user.setFullName(request.fullName().trim());
        user.setBiography(clean(request.biography()));
        user.setCountry(country); user.setRegion(region); user.setCity(city);
        user.setPhone(clean(request.phone()));
        user.setUpdatedAt(LocalDateTime.now());
        return dto(user);
    }

    private void validateLocation(String country, String region, String city) {
        if (country == null) { if (region != null || city != null) throw invalid(); return; }
        if (region == null && city != null) throw invalid();
        if ("CV".equals(country)) {
            if (region != null && islands.findById(region).filter(i -> i.isInhabited()).isEmpty()) throw invalid();
            if (city != null && municipalities.findById(city).filter(m -> m.getIsland().getId().equals(region)).isEmpty()) throw invalid();
        } else {
            var regions = diaspora.get(country);
            if (regions == null || (region != null && !regions.containsKey(region))
                || (city != null && !regions.get(region).contains(city))) throw invalid();
        }
    }
    private ResponseStatusException invalid() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selecione uma localidade válida.");
    }
    private static String clean(String s) { return s == null || s.isBlank() ? null : s.trim(); }

    public ProfileDTO upload(String email, MultipartFile file) {
        User user = current(email, true);
        var image = processor.process(file);
        String key = UUID.randomUUID() + "-thumb." + image.extension();
        cleanup.removeOnRollback(key);
        try { storage.put(key, image.thumb()); }
        catch (IOException ex) { throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Não foi possível guardar a fotografia.", ex); }
        if (user.getAvatarKey() != null) cleanup.removeAfterCommit(user.getAvatarKey());
        user.setAvatarKey(key);
        user.setAvatarContentType(image.contentType());
        return dto(user);
    }
    public record Photo(byte[] bytes, String contentType) {}
    @Transactional(readOnly = true)
    public Photo photo(String email) {
        var user = current(email, false);
        if (user.getAvatarKey() == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Fotografia não encontrada.");
        try { return new Photo(storage.read(user.getAvatarKey()), user.getAvatarContentType()); }
        catch (IOException ex) { throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Fotografia não encontrada."); }
    }
    public ProfileDTO deletePhoto(String email) {
        var user = current(email, true);
        if (user.getAvatarKey() != null) cleanup.removeAfterCommit(user.getAvatarKey());
        user.setAvatarKey(null); user.setAvatarContentType(null);
        return dto(user);
    }
    @Transactional(readOnly = true)
    public List<BusinessResponseDTO> saved(String email) {
        if(!platform.businessEnabled())return List.of();
        var user = current(email, false);
        return favorites.visible(user.getId(), BusinessStatus.APPROVED).stream()
                .map(f -> businessService.toPublicResponse(f.business())).toList();
    }
    public void save(String email, Long businessId) {
        if(!platform.businessEnabled())throw com.conectacaboverde.admin.AdminAccess.missing();
        var user = current(email, true);
        var business = businesses.lockById(businessId).filter(b -> b.getStatus() == BusinessStatus.APPROVED)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Negócio não encontrado."));
        if (!favorites.existsByUserIdAndBusinessId(user.getId(), businessId)) favorites.save(new Favorite(user, business));
    }
    public void unsave(String email, Long businessId) {
        favorites.remove(current(email, true).getId(), businessId);
    }
}
