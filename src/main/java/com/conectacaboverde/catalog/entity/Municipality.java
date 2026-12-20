package com.conectacaboverde.catalog.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "municipalities")
public class Municipality {
    @Id
    @Column(length = 100)
    private String id;
    @Column(nullable = false)
    private String name;
    @ManyToOne(optional = false)
    @JoinColumn(name = "island_id", nullable = false)
    private Island island;

    protected Municipality() {}

    public Municipality(String id, String name, Island island) {
        this.id = id;
        this.name = name;
        this.island = island;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public Island getIsland() { return island; }
}
