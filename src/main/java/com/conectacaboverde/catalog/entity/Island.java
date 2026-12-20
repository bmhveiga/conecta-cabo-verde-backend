package com.conectacaboverde.catalog.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "islands")
public class Island {
    @Id
    @Column(length = 100)
    private String id;
    @Column(nullable = false)
    private String name;
    @Column(nullable = false)
    private boolean inhabited;

    protected Island() {}

    public Island(String id, String name, boolean inhabited) {
        this.id = id;
        this.name = name;
        this.inhabited = inhabited;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public boolean isInhabited() { return inhabited; }
}
