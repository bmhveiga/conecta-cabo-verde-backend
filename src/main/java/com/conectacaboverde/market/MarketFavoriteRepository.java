package com.conectacaboverde.market;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
interface MarketFavoriteRepository extends JpaRepository<MarketFavorite,Long>{
 boolean existsByUserIdAndListingId(Long userId,Long listingId);
 List<MarketFavorite> findByUserId(Long userId);
 void deleteByUserIdAndListingId(Long userId,Long listingId);
 void deleteByUserId(Long userId);
}
