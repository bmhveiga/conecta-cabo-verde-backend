package com.conectacaboverde.business.dto;

import com.conectacaboverde.business.entity.BusinessStatus;

import java.time.LocalDateTime;

public class BusinessResponseDTO {

    private java.util.List<com.conectacaboverde.business.image.BusinessImageDTO> images = java.util.List.of();
    public java.util.List<com.conectacaboverde.business.image.BusinessImageDTO> getImages() { return images; }
    public void setImages(java.util.List<com.conectacaboverde.business.image.BusinessImageDTO> images) { this.images = images; }

    private Long id;
    private String name;
    private String description;
    private String tagline;
    public String getTagline() { return tagline; }
    public void setTagline(String value) { this.tagline = value; }

    private String services;
    public String getServices() { return services; }
    public void setServices(String value) { this.services = value; }

    private String openingHours;
    public String getOpeningHours() { return openingHours; }
    public void setOpeningHours(String value) { this.openingHours = value; }

    private String website;
    public String getWebsite() { return website; }
    public void setWebsite(String value) { this.website = value; }

    private String whatsapp;
    public String getWhatsapp() { return whatsapp; }
    public void setWhatsapp(String value) { this.whatsapp = value; }

    private String facebook;
    public String getFacebook() { return facebook; }
    public void setFacebook(String value) { this.facebook = value; }

    private String instagram;
    public String getInstagram() { return instagram; }
    public void setInstagram(String value) { this.instagram = value; }

    private String linkedin;
    public String getLinkedin() { return linkedin; }
    public void setLinkedin(String value) { this.linkedin = value; }

    private String phone;
    private String email;
    private String address;
    private com.conectacaboverde.business.entity.MapVisibility mapVisibility;
    private Double mapLatitude;
    private Double mapLongitude;
    public com.conectacaboverde.business.entity.MapVisibility getMapVisibility() { return mapVisibility; }
    public void setMapVisibility(com.conectacaboverde.business.entity.MapVisibility value) { this.mapVisibility = value; }
    public Double getMapLatitude() { return mapLatitude; }
    public void setMapLatitude(Double value) { this.mapLatitude = value; }
    public Double getMapLongitude() { return mapLongitude; }
    public void setMapLongitude(Double value) { this.mapLongitude = value; }

    private String categoryId;
    private String categoryName;
    private String subcategoryId;
    private String subcategoryName;
    private String islandId;
    private String islandName;
    private String municipalityId;
    private String municipalityName;
    private BusinessStatus status;
    private String rejectionReason;
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String value) { this.rejectionReason = value; }
    private Long ownerId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public BusinessStatus getStatus() {
        return status;
    }

    public void setStatus(BusinessStatus status) {
        this.status = status;
    }

    public Long getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(Long ownerId) {
        this.ownerId = ownerId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    public String getCategoryId() { return categoryId; }
    public void setCategoryId(String categoryId) { this.categoryId = categoryId; }
    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
    public String getSubcategoryId() { return subcategoryId; }
    public void setSubcategoryId(String subcategoryId) { this.subcategoryId = subcategoryId; }
    public String getSubcategoryName() { return subcategoryName; }
    public void setSubcategoryName(String subcategoryName) { this.subcategoryName = subcategoryName; }
    public String getIslandId() { return islandId; }
    public void setIslandId(String islandId) { this.islandId = islandId; }
    public String getIslandName() { return islandName; }
    public void setIslandName(String islandName) { this.islandName = islandName; }
    public String getMunicipalityId() { return municipalityId; }
    public void setMunicipalityId(String municipalityId) { this.municipalityId = municipalityId; }
    public String getMunicipalityName() { return municipalityName; }
    public void setMunicipalityName(String municipalityName) { this.municipalityName = municipalityName; }
}

