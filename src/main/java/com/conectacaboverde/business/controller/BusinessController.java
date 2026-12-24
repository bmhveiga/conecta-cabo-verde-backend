package com.conectacaboverde.business.controller;

import com.conectacaboverde.business.dto.BusinessRequestDTO;
import com.conectacaboverde.business.dto.BusinessResponseDTO;
import com.conectacaboverde.business.service.BusinessService;
import com.conectacaboverde.user.entity.User;
import com.conectacaboverde.user.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/businesses")
public class BusinessController {

    private final BusinessService businessService;
    private final UserRepository userRepository;
    private final com.conectacaboverde.admin.PlatformConfig config;

    public BusinessController(BusinessService businessService, UserRepository userRepository, com.conectacaboverde.admin.PlatformConfig config) {
        this.businessService = businessService;
        this.userRepository = userRepository;
        this.config = config;
    }

    @PostMapping
    public BusinessResponseDTO createBusiness(@Valid @RequestBody BusinessRequestDTO requestDTO,
                                              Authentication authentication) {

        String email = authentication.getName();

        User owner = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilizador autenticado não encontrado"));

        return businessService.createBusiness(requestDTO, owner);
    }

    @GetMapping("/my")
    public List<BusinessResponseDTO> getMyBusinesses(Authentication authentication) {

        String email = authentication.getName();

        User owner = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilizador autenticado não encontrado"));

        return businessService.getMyBusinesses(owner.getId());
    }

    @GetMapping
    public List<BusinessResponseDTO> getApprovedBusinesses() {
        return businessService.getApprovedBusinesses();
    }

    @GetMapping("/public/{id}")
    public BusinessResponseDTO getApprovedBusiness(@PathVariable Long id) {
        if (!config.businessEnabled()) throw com.conectacaboverde.admin.AdminAccess.missing();
        return businessService.getApprovedBusiness(id);
    }

    @GetMapping("/public/{id}/related")
    public List<BusinessResponseDTO> getRelatedBusinesses(@PathVariable Long id) {
        if (!config.businessEnabled()) throw com.conectacaboverde.admin.AdminAccess.missing();
        return businessService.getRelatedBusinesses(id);
    }

    @GetMapping("/admin")
    public List<BusinessResponseDTO> getAllBusinesses() {
        return businessService.getAllBusinesses();
    }

    @GetMapping("/pending")
    public List<BusinessResponseDTO> getPendingBusinesses() {
        return businessService.getPendingBusinesses();
    }

    @PutMapping("/{id}/approve")
    public BusinessResponseDTO approveBusiness(@PathVariable Long id) {
        return businessService.approveBusiness(id);
    }

    public record Rejection(String reason) {}

    @PutMapping("/{id}/reject")
    public BusinessResponseDTO rejectBusiness(@PathVariable Long id, @RequestBody(required = false) Rejection rejection) {
        return businessService.rejectBusiness(id, rejection == null ? null : rejection.reason());
    }

    @PutMapping("/{id}/resubmit")
    public BusinessResponseDTO resubmitBusiness(@PathVariable Long id, Authentication authentication) {
        User currentUser = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Utilizador autenticado não encontrado"));
        return businessService.resubmitBusiness(id, currentUser);
    }

    @PutMapping("/{id}")
    public BusinessResponseDTO updateBusiness(@PathVariable Long id,
                                              @Valid @RequestBody BusinessRequestDTO requestDTO,
                                              Authentication authentication) {

        String email = authentication.getName();

        User currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilizador autenticado não encontrado"));

        return businessService.updateBusiness(id, requestDTO, currentUser);
    }

    @DeleteMapping("/{id}")
    public String deleteBusiness(@PathVariable Long id, Authentication authentication) {

        String email = authentication.getName();

        User currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Utilizador autenticado não encontrado"));

        businessService.deleteBusiness(id, currentUser);

        return "Negócio eliminado com sucesso";
    }
}
