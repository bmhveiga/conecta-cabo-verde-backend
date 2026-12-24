package com.conectacaboverde.user.profile;

import com.conectacaboverde.business.entity.Business;
import com.conectacaboverde.user.entity.User;
import jakarta.persistence.*;

@Entity
@Table(name = "business_favorites", uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "business_id"}))
public class Favorite {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "business_id", nullable = false)
    private Business business;
    protected Favorite() {}
    Favorite(User user, Business business) { this.user = user; this.business = business; }
    Business business() { return business; }
}
