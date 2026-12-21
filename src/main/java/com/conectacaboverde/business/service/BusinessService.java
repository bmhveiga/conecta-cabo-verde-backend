package com.conectacaboverde.business.service;

import com.conectacaboverde.business.dto.BusinessRequestDTO;
import com.conectacaboverde.business.dto.BusinessResponseDTO;
import com.conectacaboverde.business.entity.Business;
import com.conectacaboverde.business.image.BusinessImageService;
import com.conectacaboverde.business.entity.BusinessStatus;
import com.conectacaboverde.business.repository.BusinessRepository;
import com.conectacaboverde.catalog.service.CatalogService;
import com.conectacaboverde.exception.BusinessNotFoundException;
import com.conectacaboverde.exception.UnauthorizedBusinessAccessException;
import com.conectacaboverde.user.entity.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class BusinessService {

    private final BusinessRepository businessRepository;
    private final CatalogService catalog;
    private final BusinessImageService imageService;

    public BusinessService(BusinessRepository businessRepository, CatalogService catalog, BusinessImageService imageService) {
        this.businessRepository = businessRepository;
        this.catalog = catalog;
        this.imageService = imageService;
    }

    public BusinessResponseDTO createBusiness(BusinessRequestDTO requestDTO, User owner) {
        Business business = new Business();
        applyFields(business, requestDTO);
        business.setStatus(BusinessStatus.PENDING);
        business.setOwner(owner);
        return toResponse(businessRepository.saveAndFlush(business));
    }

    @Transactional(readOnly = true)
    public List<BusinessResponseDTO> getMyBusinesses(Long ownerId) {
        return businessRepository.findByOwnerId(ownerId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<BusinessResponseDTO> getApprovedBusinesses() {
        return businessRepository.findByStatus(BusinessStatus.APPROVED).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<BusinessResponseDTO> getPendingBusinesses() {
        return businessRepository.findByStatus(BusinessStatus.PENDING).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<BusinessResponseDTO> getAllBusinesses() {
        return businessRepository.findAll().stream().map(this::toResponse).toList();
    }

    public BusinessResponseDTO approveBusiness(Long businessId) {
        return changeStatus(businessId, BusinessStatus.APPROVED);
    }

    public BusinessResponseDTO rejectBusiness(Long businessId) {
        return changeStatus(businessId, BusinessStatus.REJECTED);
    }

    private BusinessResponseDTO changeStatus(Long businessId, BusinessStatus status) {
        Business business = findBusiness(businessId);
        business.setStatus(status);
        return toResponse(businessRepository.saveAndFlush(business));
    }

    public BusinessResponseDTO updateBusiness(Long businessId, BusinessRequestDTO requestDTO, User currentUser) {
        Business business = findOwnedBusiness(businessId, currentUser);
        applyFields(business, requestDTO);
        return toResponse(businessRepository.saveAndFlush(business));
    }

    public void deleteBusiness(Long businessId, User currentUser) {
        Business business = businessRepository.lockById(businessId)
                .orElseThrow(() -> new BusinessNotFoundException("Negócio não encontrado"));
        if (!business.getOwner().getId().equals(currentUser.getId()))
            throw new UnauthorizedBusinessAccessException("Não tem permissão para aceder a este negócio");
        imageService.deleteAll(businessId);
        businessRepository.delete(business);
    }

    private Business findBusiness(Long id) {
        return businessRepository.findById(id)
                .orElseThrow(() -> new BusinessNotFoundException("Negócio não encontrado"));
    }

    private Business findOwnedBusiness(Long id, User user) {
        Business business = findBusiness(id);
        if (!business.getOwner().getId().equals(user.getId())) {
            throw new UnauthorizedBusinessAccessException("Não tem permissão para aceder a este negócio");
        }
        return business;
    }

    private void applyFields(Business business, BusinessRequestDTO request) {
        var classification = catalog.resolve(request.getCategoryId(), request.getSubcategoryId(),
                request.getIslandId(), request.getMunicipalityId());
        business.setName(request.getName());
        business.setDescription(request.getDescription());
        if (request.getTagline() != null) business.setTagline(optional(request.getTagline()));
        if (request.getServices() != null) business.setServices(optional(request.getServices()));
        if (request.getOpeningHours() != null) business.setOpeningHours(optional(request.getOpeningHours()));
        if (request.getWebsite() != null) business.setWebsite(webLink(request.getWebsite()));
        if (request.getWhatsapp() != null) business.setWhatsapp(whatsappNumber(request.getWhatsapp()));
        if (request.getFacebook() != null) business.setFacebook(webLink(request.getFacebook()));
        if (request.getInstagram() != null) business.setInstagram(webLink(request.getInstagram()));
        if (request.getLinkedin() != null) business.setLinkedin(webLink(request.getLinkedin()));
        business.setPhone(request.getPhone());
        business.setEmail(request.getEmail());
        business.setAddress(request.getAddress());
        business.setSubcategory(classification.subcategory());
        business.setMunicipality(classification.municipality());
    }

    // Missing optional fields preserve profiles updated by older clients; an empty string clears them.
    private static String optional(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private static String webLink(String value) {
        String cleaned = optional(value);
        if (cleaned == null) return null;
        try {
            var uri = java.net.URI.create(cleaned);
            if (uri.getHost() != null && uri.getUserInfo() == null &&
                    ("https".equalsIgnoreCase(uri.getScheme()) || "http".equalsIgnoreCase(uri.getScheme()))) {
                return cleaned;
            }
        } catch (IllegalArgumentException ignored) { }
        throw new org.springframework.web.server.ResponseStatusException(
                org.springframework.http.HttpStatus.BAD_REQUEST, "O site e as redes sociais devem ter endereços HTTP ou HTTPS completos.");
    }

    private static String whatsappNumber(String value) {
        String cleaned = optional(value);
        if (cleaned == null) return null;
        if (!cleaned.matches("\\+[1-9][0-9 .()-]{6,25}"))
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST, "Utilize um número internacional de WhatsApp que comece com +.");
        String digits = cleaned.replaceAll("[^0-9]", "");
        if (digits.length() < 7 || digits.length() > 15)
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST, "O número de WhatsApp deve conter entre 7 e 15 algarismos.");
        return "+" + digits;
    }

    private BusinessResponseDTO toResponse(Business business) {
        BusinessResponseDTO response = new BusinessResponseDTO();
        response.setId(business.getId());
        response.setName(business.getName());
        response.setDescription(business.getDescription());
        response.setTagline(business.getTagline());
        response.setServices(business.getServices());
        response.setOpeningHours(business.getOpeningHours());
        response.setWebsite(business.getWebsite());
        response.setWhatsapp(business.getWhatsapp());
        response.setFacebook(business.getFacebook());
        response.setInstagram(business.getInstagram());
        response.setLinkedin(business.getLinkedin());
        response.setPhone(business.getPhone());
        response.setEmail(business.getEmail());
        response.setAddress(business.getAddress());
        response.setStatus(business.getStatus());
        response.setOwnerId(business.getOwner().getId());
        response.setCreatedAt(business.getCreatedAt());
        response.setUpdatedAt(business.getUpdatedAt());
        var sub = business.getSubcategory();
        if (sub != null) {
            response.setSubcategoryId(sub.getId());
            response.setSubcategoryName(com.conectacaboverde.catalog.service.CatalogLabels.displayName(sub.getId(), sub.getName()));
            response.setCategoryId(sub.getCategory().getId());
            response.setCategoryName(com.conectacaboverde.catalog.service.CatalogLabels.displayName(sub.getCategory().getId(), sub.getCategory().getName()));
        }
        var municipality = business.getMunicipality();
        if (municipality != null) {
            response.setMunicipalityId(municipality.getId());
            response.setMunicipalityName(municipality.getName());
            response.setIslandId(municipality.getIsland().getId());
            response.setIslandName(municipality.getIsland().getName());
        }
        response.setImages(imageService.metadata(business.getId()));
        return response;
    }
}
