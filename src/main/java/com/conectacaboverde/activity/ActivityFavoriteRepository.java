package com.conectacaboverde.activity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
interface ActivityFavoriteRepository extends JpaRepository<ActivityFavorite,Long>{
 List<ActivityFavorite> findByUserId(Long id);
 boolean existsByUserIdAndActivityId(Long user,Long activity);
 void deleteByUserIdAndActivityId(Long user,Long activity);
 void deleteByUserId(Long user);
}
