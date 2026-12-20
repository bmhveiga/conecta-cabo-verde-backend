package com.conectacaboverde.catalog.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "business_subcategories")
public class BusinessSubcategory {
    @Id
    @Column(length = 100)
    private String id;
    @Column(nullable = false)
    private String name;
    @ManyToOne(optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private BusinessCategory category;

    protected BusinessSubcategory() {}

    public BusinessSubcategory(String id, String name, BusinessCategory category) {
        this.id = id;
        this.name = name;
        this.category = category;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public BusinessCategory getCategory() { return category; }
}
