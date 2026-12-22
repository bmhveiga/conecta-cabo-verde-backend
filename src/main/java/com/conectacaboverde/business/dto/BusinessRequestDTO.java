package com.conectacaboverde.business.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class BusinessRequestDTO {

    @NotBlank(message = "O nome do negócio é obrigatório")
    private String name;

    @Size(max = 1000, message = "A descrição não pode exceder 1000 caracteres")
    private String description;

    @Size(max = 160, message = "Não pode exceder 160 caracteres")
    private String tagline;
    public String getTagline() { return tagline; }
    public void setTagline(String value) { this.tagline = value; }

    @Size(max = 1800, message = "Não pode exceder 1800 caracteres")
    private String services;
    public String getServices() { return services; }
    public void setServices(String value) { this.services = value; }

    @Size(max = 600, message = "Não pode exceder 600 caracteres")
    private String openingHours;
    public String getOpeningHours() { return openingHours; }
    public void setOpeningHours(String value) { this.openingHours = value; }

    @Size(max = 500, message = "Não pode exceder 500 caracteres")
    private String website;
    public String getWebsite() { return website; }
    public void setWebsite(String value) { this.website = value; }

    @Size(max = 32, message = "Não pode exceder 32 caracteres")
    private String whatsapp;
    public String getWhatsapp() { return whatsapp; }
    public void setWhatsapp(String value) { this.whatsapp = value; }

    @Size(max = 500, message = "Não pode exceder 500 caracteres")
    private String facebook;
    public String getFacebook() { return facebook; }
    public void setFacebook(String value) { this.facebook = value; }

    @Size(max = 500, message = "Não pode exceder 500 caracteres")
    private String instagram;
    public String getInstagram() { return instagram; }
    public void setInstagram(String value) { this.instagram = value; }

    @Size(max = 500, message = "Não pode exceder 500 caracteres")
    private String linkedin;
    public String getLinkedin() { return linkedin; }
    public void setLinkedin(String value) { this.linkedin = value; }

    @NotBlank(message = "O telefone é obrigatório")
    private String phone;

    @Email(message = "Introduza um e-mail válido")
    private String email;

    @Size(max = 255, message = "O endereço não pode exceder 255 caracteres")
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


    @NotBlank(message = "A categoria é obrigatória")
    private String categoryId;

    @NotBlank(message = "A subcategoria é obrigatória")
    private String subcategoryId;

    @NotBlank(message = "A ilha é obrigatória")
    private String islandId;

    @NotBlank(message = "O município é obrigatório")
    private String municipalityId;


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
    public String getCategoryId() { return categoryId; }
    public void setCategoryId(String categoryId) { this.categoryId = categoryId; }
    public String getSubcategoryId() { return subcategoryId; }
    public void setSubcategoryId(String subcategoryId) { this.subcategoryId = subcategoryId; }
    public String getIslandId() { return islandId; }
    public void setIslandId(String islandId) { this.islandId = islandId; }
    public String getMunicipalityId() { return municipalityId; }
    public void setMunicipalityId(String municipalityId) { this.municipalityId = municipalityId; }
}
