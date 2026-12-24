package com.conectacaboverde.admin;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="platform_featured",uniqueConstraints=@UniqueConstraint(columnNames={"item_type","item_id"}))
class FeaturedItem {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
 String itemType;Long itemId;int position;
 Instant startsAt,endsAt;
}
