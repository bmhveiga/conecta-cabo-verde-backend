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

    private String phone;

    private String email;

    private String address;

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
