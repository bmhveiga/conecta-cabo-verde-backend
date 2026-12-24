package com.conectacaboverde.market;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
interface MarketReportRepository extends JpaRepository<MarketReport,Long>{
 long countByResolvedFalse();
 boolean existsByUserIdAndListingId(Long userId,Long listingId);
 List<MarketReport> findByResolvedFalseOrderByCreatedAtDesc();
 void deleteByUserId(Long userId);
}
