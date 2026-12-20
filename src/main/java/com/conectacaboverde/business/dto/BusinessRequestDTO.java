package com.conectacaboverde.business.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class BusinessRequestDTO {

    @NotBlank(message = "O nome do negócio é obrigatório.")
    private String name;

    @Size(max = 1000, message = "A descrição não pode exceder 1000 caracteres.")
    private String description;

    @NotBlank(message = "O telefone é obrigatório.")
    private String phone;

    @Email(message = "Introduza um e-mail válido.")
    private String email;

    @Size(max = 255, message = "A morada não pode exceder 255 caracteres.")
    private String address;

    @NotBlank(message = "A categoria é obrigatória.")
    private String categoryId;

    @NotBlank(message = "A subcategoria é obrigatória.")
    private String subcategoryId;

    @NotBlank(message = "A ilha é obrigatória.")
    private String islandId;

    @NotBlank(message = "O concelho é obrigatório.")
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
