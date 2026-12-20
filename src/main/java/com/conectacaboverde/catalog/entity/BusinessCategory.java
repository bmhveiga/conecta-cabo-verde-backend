package com.conectacaboverde.catalog.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "business_categories")
public class BusinessCategory {
    @Id
    @Column(length = 100)
    private String id;
    @Column(nullable = false)
    private String name;

    protected BusinessCategory() {}

    public BusinessCategory(String id, String name) {
        this.id = id;
        this.name = name;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
}
