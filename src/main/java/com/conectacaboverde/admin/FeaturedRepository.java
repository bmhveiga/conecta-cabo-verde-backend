package com.conectacaboverde.admin;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
interface FeaturedRepository extends JpaRepository<FeaturedItem,Long>{
 List<FeaturedItem> findAllByOrderByPositionAscIdAsc();
 Optional<FeaturedItem> findByItemTypeAndItemId(String type,Long id);
}
