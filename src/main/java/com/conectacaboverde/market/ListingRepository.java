package com.conectacaboverde.market;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import java.util.*;
interface ListingRepository extends JpaRepository<Listing,Long>, JpaSpecificationExecutor<Listing> {
    @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select l from Listing l where l.id=:id")
    Optional<Listing> lock(@Param("id") Long id);
    List<Listing> findByOwnerIdOrderByUpdatedAtDesc(Long id);
    boolean existsByExampleTrue();
    long countByOwnerId(Long ownerId);
    @Modifying @Query("update Listing l set l.status=:expired where l.status=:published and l.expiresAt<=:now")
    int expire(@Param("published") Listing.Status published,@Param("expired") Listing.Status expired,@Param("now") java.time.Instant now);
}
