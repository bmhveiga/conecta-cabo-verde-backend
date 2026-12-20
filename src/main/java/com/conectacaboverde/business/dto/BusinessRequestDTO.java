package com.conectacaboverde.business.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class BusinessRequestDTO {

    @NotBlank(message = "Business name is required")
    private String name;

    @Size(max = 1000, message = "Description must not exceed 1000 characters")
    private String description;

    @Size(max = 160)
    private String tagline;
    public String getTagline() { return tagline; }
    public void setTagline(String value) { this.tagline = value; }

    @Size(max = 1800)
    private String services;
    public String getServices() { return services; }
    public void setServices(String value) { this.services = value; }

    @Size(max = 600)
    private String openingHours;
    public String getOpeningHours() { return openingHours; }
    public void setOpeningHours(String value) { this.openingHours = value; }

    @Size(max = 500)
    private String website;
    public String getWebsite() { return website; }
    public void setWebsite(String value) { this.website = value; }

    @Size(max = 32)
    private String whatsapp;
    public String getWhatsapp() { return whatsapp; }
    public void setWhatsapp(String value) { this.whatsapp = value; }

    @Size(max = 500)
    private String facebook;
    public String getFacebook() { return facebook; }
    public void setFacebook(String value) { this.facebook = value; }

    @Size(max = 500)
    private String instagram;
    public String getInstagram() { return instagram; }
    public void setInstagram(String value) { this.instagram = value; }

    @Size(max = 500)
    private String linkedin;
    public String getLinkedin() { return linkedin; }
    public void setLinkedin(String value) { this.linkedin = value; }

    @NotBlank(message = "Phone is required")
    private String phone;

    @Email(message = "Email must be valid")
    private String email;

    @Size(max = 255, message = "Address must not exceed 255 characters")
    private String address;

    @NotBlank(message = "Category is required")
    private String categoryId;

    @NotBlank(message = "Subcategory is required")
    private String subcategoryId;

    @NotBlank(message = "Island is required")
    private String islandId;

    @NotBlank(message = "Municipality is required")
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
