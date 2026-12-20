package com.conectacaboverde.business.image;

import com.conectacaboverde.business.entity.Business;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "business_images", uniqueConstraints = @UniqueConstraint(
        name = "uk_business_image_slot", columnNames = {"business_id", "image_type", "slot_number"}))
public class BusinessImage {
    @Id
    String id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "business_id", nullable = false)
    Business business;
    @Enumerated(EnumType.STRING)
    @Column(name = "image_type", nullable = false)
    ImageType type;
    @Column(name = "slot_number", nullable = false)
    int slot;
    @Column(name = "display_order", nullable = false)
    int position;
    @Column(nullable = false)
    String fullKey;
    @Column(nullable = false)
    String thumbnailKey;
    @Column(nullable = false)
    String contentType;
    int width;
    int height;
    long sizeBytes;
    @Column(nullable = false)
    Instant uploadedAt;

    protected BusinessImage() {}
}
