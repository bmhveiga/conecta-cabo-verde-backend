package com.conectacaboverde.user.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String fullName;
    @Column(unique = true)
    private String email;
    private String password;
    @Enumerated(EnumType.STRING)
    private Role role;
    private Boolean suspended;
    public boolean isSuspended(){return Boolean.TRUE.equals(suspended);}
    public void setSuspended(boolean value){suspended=value;}
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    @Column(length = 1000)
    private String biography;
    @Column(length = 2)
    private String country;
    @Column(length = 100)
    private String region;
    @Column(length = 100)
    private String city;
    @Column(length = 40)
    private String phone;
    private String avatarKey;
    private String avatarContentType;

    public String getBiography() { return biography; }
    public void setBiography(String value) { biography = value; }
    public String getCountry() { return country; }
    public void setCountry(String value) { country = value; }
    public String getRegion() { return region; }
    public void setRegion(String value) { region = value; }
    public String getCity() { return city; }
    public void setCity(String value) { city = value; }
    public String getPhone() { return phone; }
    public void setPhone(String value) { phone = value; }
    public String getAvatarKey() { return avatarKey; }
    public void setAvatarKey(String value) { avatarKey = value; }
    public String getAvatarContentType() { return avatarContentType; }
    public void setAvatarContentType(String value) { avatarContentType = value; }


    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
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
}

