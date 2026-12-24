package com.conectacaboverde.market;
import jakarta.persistence.*;
@Entity @Table(name="market_favorites",uniqueConstraints=@UniqueConstraint(columnNames={"user_id","listing_id"}))
class MarketFavorite {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
 Long userId, listingId;
 protected MarketFavorite(){}
 MarketFavorite(Long userId,Long listingId){this.userId=userId;this.listingId=listingId;}
}
