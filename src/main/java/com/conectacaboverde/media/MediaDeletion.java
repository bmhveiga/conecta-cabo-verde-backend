package com.conectacaboverde.media;

import jakarta.persistence.*;

@Entity
@Table(name = "media_deletions")
public class MediaDeletion {
    @Id
    private String storageKey;
    protected MediaDeletion() {}
    public MediaDeletion(String storageKey) { this.storageKey = storageKey; }
    public String getStorageKey() { return storageKey; }
}
