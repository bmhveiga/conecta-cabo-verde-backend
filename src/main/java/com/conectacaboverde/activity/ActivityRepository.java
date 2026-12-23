package com.conectacaboverde.activity;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import java.util.*;
interface ActivityRepository extends JpaRepository<Activity,Long>,JpaSpecificationExecutor<Activity>{
 @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select a from Activity a where a.id=:id") Optional<Activity> lock(@Param("id")Long id);
 List<Activity> findByOwnerIdOrderByUpdatedAtDesc(Long owner);
 long countByOwnerId(Long owner);
 boolean existsByExampleTrue();
}
