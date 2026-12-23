package com.conectacaboverde.user.profile;

import com.conectacaboverde.business.entity.BusinessStatus;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    @Query("select f from Favorite f join fetch f.business b where f.user.id = :userId and b.status = :status order by f.id desc")
    List<Favorite> visible(@Param("userId") Long userId, @Param("status") BusinessStatus status);
    boolean existsByUserIdAndBusinessId(Long userId, Long businessId);
    @Modifying @Query("delete from Favorite f where f.user.id = :userId and f.business.id = :businessId")
    void remove(@Param("userId") Long userId, @Param("businessId") Long businessId);
    @Modifying @Query("delete from Favorite f where f.business.id = :id")
    void removeBusiness(@Param("id") Long id);
    @Modifying @Query("delete from Favorite f where f.user.id = :id")
    void removeUser(@Param("id") Long id);
}
