package com.conectacaboverde.market;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="market_reports",uniqueConstraints=@UniqueConstraint(columnNames={"user_id","listing_id"}))
class MarketReport {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
 Long userId, listingId;
 @Column(length=500) String reason;
 Instant createdAt=Instant.now();
 boolean resolved;
 protected MarketReport(){}
 MarketReport(Long userId,Long listingId,String reason){this.userId=userId;this.listingId=listingId;this.reason=reason;}
}
