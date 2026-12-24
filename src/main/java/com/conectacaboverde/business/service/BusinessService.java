package com.conectacaboverde.business.service;

import com.conectacaboverde.business.dto.BusinessRequestDTO;
import com.conectacaboverde.business.dto.BusinessResponseDTO;
import com.conectacaboverde.business.entity.Business;
import com.conectacaboverde.business.image.BusinessImageService;
import com.conectacaboverde.business.entity.BusinessStatus;
import com.conectacaboverde.business.entity.MapVisibility;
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
    private final com.conectacaboverde.user.profile.FavoriteRepository favorites;
    private final com.conectacaboverde.admin.AuditService audit;

    public BusinessService(BusinessRepository businessRepository, CatalogService catalog, BusinessImageService imageService, com.conectacaboverde.user.profile.FavoriteRepository favorites,com.conectacaboverde.admin.AuditService audit) {
        this.businessRepository = businessRepository;
        this.catalog = catalog;
        this.imageService = imageService;
        this.favorites = favorites;this.audit=audit;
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
        return businessRepository.findByStatus(BusinessStatus.APPROVED).stream().map(this::toPublicResponse).toList();
    }

    @Transactional(readOnly = true)
    public BusinessResponseDTO getApprovedBusiness(Long id) {
        return businessRepository.findById(id)
                .filter(b -> b.getStatus() == BusinessStatus.APPROVED && !b.getOwner().isSuspended())
                .map(this::toPublicResponse)
                .orElseThrow(() -> new BusinessNotFoundException("Negócio não encontrado"));
    }

    @Transactional(readOnly = true)
    public List<BusinessResponseDTO> getRelatedBusinesses(Long id) {
        var b = getApprovedBusiness(id);
        return businessRepository.findRelated(id, BusinessStatus.APPROVED, b.getSubcategoryId(),
                b.getCategoryId(), b.getMunicipalityId(), b.getIslandId(),
                org.springframework.data.domain.PageRequest.of(0, 3)).stream().map(this::toPublicResponse).toList();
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
        return changeStatus(businessId, BusinessStatus.APPROVED, null);
    }

    public BusinessResponseDTO rejectBusiness(Long businessId, String reason) {
        return changeStatus(businessId, BusinessStatus.REJECTED,
                optional(com.conectacaboverde.admin.AdminAccess.optional(reason, 500)));
    }

    // The owner asks for a new review of a rejected business; approval still belongs to staff.
    public BusinessResponseDTO resubmitBusiness(Long businessId, User currentUser) {
        Business business = lockOwnedBusiness(businessId, currentUser);
        if (business.getStatus() != BusinessStatus.REJECTED)
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.CONFLICT, "Só pode voltar a submeter um negócio rejeitado.");
        business.setStatus(BusinessStatus.PENDING);
        business.setRejectionReason(null);
        return toResponse(businessRepository.saveAndFlush(business));
    }

    private BusinessResponseDTO changeStatus(Long businessId, BusinessStatus status, String rejectionReason) {
        Business business = businessRepository.lockById(businessId).orElseThrow(()->new BusinessNotFoundException("Negócio não encontrado"));
        if(status==BusinessStatus.APPROVED&&business.getOwner().isSuspended())throw com.conectacaboverde.admin.AdminAccess.bad("O proprietário está suspenso.");
        audit.record("STATUS","business",businessId.toString(),business.getStatus()+" → "+status);
        business.setStatus(status);
        business.setRejectionReason(rejectionReason);
        return toResponse(businessRepository.saveAndFlush(business));
    }

    public BusinessResponseDTO updateBusiness(Long businessId, BusinessRequestDTO requestDTO, User currentUser) {
        Business business = lockOwnedBusiness(businessId, currentUser);
        var approvedContent = reviewedContent(business);
        applyFields(business, requestDTO);
        if (business.getStatus() == BusinessStatus.APPROVED && !approvedContent.equals(reviewedContent(business)))
            business.setStatus(BusinessStatus.PENDING);
        return toResponse(businessRepository.saveAndFlush(business));
    }

    public void deleteBusiness(Long businessId, User currentUser) {
        Business business = businessRepository.lockById(businessId)
                .orElseThrow(() -> new BusinessNotFoundException("Negócio não encontrado"));
        if (!business.getOwner().getId().equals(currentUser.getId()))
            throw new UnauthorizedBusinessAccessException("Não tem permissão para aceder a este negócio");
        favorites.removeBusiness(businessId);
        imageService.deleteAll(businessId);
        businessRepository.delete(business);
    }

    // Content staff approve. Hours, contacts (phone, WhatsApp, e-mail) and location are left out: they stay live.
    // Mirrored by changesNeedReview in frontend/lib/business.ts, which only drives the warning.
    private static List<String> reviewedContent(Business b) {
        return java.util.stream.Stream.of(b.getName(), b.getDescription(), b.getTagline(), b.getServices(),
                        b.getWebsite(), b.getFacebook(), b.getInstagram(), b.getLinkedin(),
                        b.getSubcategory() == null ? null : b.getSubcategory().getId())
                .map(value -> value == null ? "" : value.replace("\r\n", "\n").trim()).toList();
    }

    // Locked so that an edit and a moderation decision cannot overwrite each other.
    private Business lockOwnedBusiness(Long id, User user) {
        Business business = businessRepository.lockById(id)
                .orElseThrow(() -> new BusinessNotFoundException("Negócio não encontrado"));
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
        applyMapLocation(business, request, classification.municipality().getId());
        business.setMunicipality(classification.municipality());
    }

    private static void applyMapLocation(Business business, BusinessRequestDTO request, String municipalityId) {
        var mode = request.getMapVisibility();
        var latitude = request.getMapLatitude();
        var longitude = request.getMapLongitude();
        // Older clients omit all map fields. Preserve consent, except when a public point's municipality changes.
        if (mode == null && latitude == null && longitude == null) {
            if (business.getMapVisibility() == MapVisibility.PUBLIC && business.getMunicipality() != null &&
                    !business.getMunicipality().getId().equals(municipalityId)) {
                business.setMapVisibility(MapVisibility.NONE);
                business.setMapLatitude(null);
                business.setMapLongitude(null);
            }
            return;
        }
        if (mode == null || (mode != MapVisibility.PUBLIC && (latitude != null || longitude != null))) {
            throw invalidLocation("Coordenadas só são aceites com autorização de localização pública.");
        }
        if (mode == MapVisibility.PUBLIC) {
            if (latitude == null || longitude == null || !Double.isFinite(latitude) || !Double.isFinite(longitude) ||
                    latitude < 14.65 || latitude > 17.35 || longitude < -25.42 || longitude > -22.52)
                throw invalidLocation("Selecione um ponto válido no arquipélago de Cabo Verde.");
        }
        business.setMapVisibility(mode);
        business.setMapLatitude(mode == MapVisibility.PUBLIC ? latitude : null);
        business.setMapLongitude(mode == MapVisibility.PUBLIC ? longitude : null);
    }

    private static org.springframework.web.server.ResponseStatusException invalidLocation(String message) {
        return new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST, message);
    }

    public BusinessResponseDTO toPublicResponse(Business business) {
        var response = toResponse(business);
        response.setRejectionReason(null);
        // Explicit privacy modes conceal the stored address from public profiles/API, not just the map.
        if (business.getMapVisibility() == MapVisibility.AREA || business.getMapVisibility() == MapVisibility.NONE)
            response.setAddress(null);
        return response;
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

    public BusinessResponseDTO toResponse(Business business) {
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
        response.setMapVisibility(business.getMapVisibility());
        if (business.getMapVisibility() == MapVisibility.PUBLIC) {
            response.setMapLatitude(business.getMapLatitude());
            response.setMapLongitude(business.getMapLongitude());
        }
        response.setStatus(business.getStatus());
        response.setRejectionReason(business.getRejectionReason());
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
