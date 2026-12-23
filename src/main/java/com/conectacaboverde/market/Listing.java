package com.conectacaboverde.market;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.*;

@Entity
@Table(name="market_listings", indexes={@Index(columnList="status,expires_at"),@Index(columnList="owner_id"),@Index(columnList="country,region,city")})
class Listing {
    enum Status { DRAFT, PUBLISHED, PAUSED, COMPLETED, EXPIRED, REMOVED }
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
    @Column(nullable=false) Long ownerId;
    Long businessId;
    @Column(length=100) String title;
    @Column(length=2000) String description;
    String categoryId, subcategory, type, priceMode, currency;
    @Column(name="item_condition") String condition;
    Long amount;
    String country, region, city, contact, contactValue, advertiser;
    @Column(length=3000) String searchText;
    Instant consentAt;
    @Enumerated(EnumType.STRING) Status status=Status.DRAFT;
    Instant createdAt=Instant.now(), publishedAt, expiresAt, updatedAt=Instant.now();
    boolean example;
    Boolean moderationHold;
    @ElementCollection @CollectionTable(name="market_attributes",joinColumns=@JoinColumn(name="listing_id"))
    @MapKeyColumn(name="attribute_name") @Column(name="attribute_value",length=500)
    Map<String,String> attributes=new HashMap<>();
    @ElementCollection @CollectionTable(name="market_photos",joinColumns=@JoinColumn(name="listing_id"))
    @OrderColumn(name="position") List<Photo> photos=new ArrayList<>();
    @Embeddable static class Photo {
        String photoId, fullKey, thumbKey, contentType;
        protected Photo() {}
        Photo(String id,String full,String thumb,String content){photoId=id;fullKey=full;thumbKey=thumb;contentType=content;}
    }
}
