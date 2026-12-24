package com.conectacaboverde.business.entity;

import com.conectacaboverde.user.entity.User;
import com.conectacaboverde.catalog.entity.BusinessSubcategory;
import com.conectacaboverde.catalog.entity.Municipality;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "businesses")
public class Business {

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

    public User getOwner() {
        return owner;
    }

    public void setOwner(User owner) {
        this.owner = owner;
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

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Business info
    private String name;

    @Column(length = 1000)
    private String description;

    @Column(length = 160)
    private String tagline;
    public String getTagline() { return tagline; }
    public void setTagline(String value) { this.tagline = value; }

    @Column(length = 1800)
    private String services;
    public String getServices() { return services; }
    public void setServices(String value) { this.services = value; }

    @Column(length = 600)
    private String openingHours;
    public String getOpeningHours() { return openingHours; }
    public void setOpeningHours(String value) { this.openingHours = value; }

    @Column(length = 500)
    private String website;
    public String getWebsite() { return website; }
    public void setWebsite(String value) { this.website = value; }

    @Column(length = 32)
    private String whatsapp;
    public String getWhatsapp() { return whatsapp; }
    public void setWhatsapp(String value) { this.whatsapp = value; }

    @Column(length = 500)
    private String facebook;
    public String getFacebook() { return facebook; }
    public void setFacebook(String value) { this.facebook = value; }

    @Column(length = 500)
    private String instagram;
    public String getInstagram() { return instagram; }
    public void setInstagram(String value) { this.instagram = value; }

    @Column(length = 500)
    private String linkedin;
    public String getLinkedin() { return linkedin; }
    public void setLinkedin(String value) { this.linkedin = value; }

    private String phone;

    private String email;

    private String address;
    @Enumerated(EnumType.STRING)
    @Column(name = "map_visibility", length = 16)
    private MapVisibility mapVisibility;
    @Column(name = "map_latitude")
    private Double mapLatitude;
    @Column(name = "map_longitude")
    private Double mapLongitude;
    public MapVisibility getMapVisibility() { return mapVisibility; }
    public void setMapVisibility(MapVisibility value) { this.mapVisibility = value; }
    public Double getMapLatitude() { return mapLatitude; }
    public void setMapLatitude(Double value) { this.mapLatitude = value; }
    public Double getMapLongitude() { return mapLongitude; }
    public void setMapLongitude(Double value) { this.mapLongitude = value; }


    // Parent categories and islands are derived from these two foreign keys.
    // Nullable for listings created before the catalog was introduced.
    @ManyToOne
    @JoinColumn(name = "subcategory_id")
    private BusinessSubcategory subcategory;

    @ManyToOne
    @JoinColumn(name = "municipality_id")
    private Municipality municipality;

    public BusinessSubcategory getSubcategory() { return subcategory; }
    public void setSubcategory(BusinessSubcategory subcategory) { this.subcategory = subcategory; }
    public Municipality getMunicipality() { return municipality; }
    public void setMunicipality(Municipality municipality) { this.municipality = municipality; }

    // Status (approval workflow later)
    @Enumerated(EnumType.STRING)
    private BusinessStatus status;

    // Shown only to the owner and staff while the business is REJECTED.
    @Column(name = "rejection_reason", length = 500)
    private String rejectionReason;
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String value) { this.rejectionReason = value; }

    // Relationship: many businesses → one user
    @ManyToOne
    @JoinColumn(name = "owner_id")
    private User owner;

    // Timestamps
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}

// Getters and setters
