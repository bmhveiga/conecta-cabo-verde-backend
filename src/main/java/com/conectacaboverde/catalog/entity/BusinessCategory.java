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
    private Boolean archived;
    private Integer sortOrder;
    @Column(length=500) private String description;
    public boolean isArchived(){return Boolean.TRUE.equals(archived);}
    public int getSortOrder(){return sortOrder==null?0:sortOrder;}
    public String getDescription(){return description;}
    public void configure(String name,String description,int order,boolean archived){this.name=name;this.description=description;this.sortOrder=order;this.archived=archived;}

    protected BusinessCategory() {}

    public BusinessCategory(String id, String name) {
        this.id = id;
        this.name = name;
    }

    public String getId() { return id; }
    public String getName() { return name; }
}

