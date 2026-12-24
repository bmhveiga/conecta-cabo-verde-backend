package com.conectacaboverde.business.repository;

import com.conectacaboverde.business.entity.Business;
import com.conectacaboverde.business.entity.BusinessStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BusinessRepository extends JpaRepository<Business, Long>, org.springframework.data.jpa.repository.JpaSpecificationExecutor<Business> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from Business b where b.id = :id")
    Optional<Business> lockById(@Param("id") Long id);
    long countByOwnerId(Long ownerId);
    List<Business> findByOwnerId(Long ownerId);
    List<Business> findByStatus(BusinessStatus status);

    @Query("""
        select b from Business b
        left join b.subcategory s left join s.category c
        left join b.municipality m left join m.island i
        where b.id <> :id and b.status = :status
          and (b.owner.suspended is null or b.owner.suspended = false)
          and (s.id = :subcategory or c.id = :category or m.id = :municipality or i.id = :island)
        order by (case when s.id = :subcategory then 8 else 0 end +
                  case when c.id = :category then 4 else 0 end +
                  case when m.id = :municipality then 3 else 0 end +
                  case when i.id = :island then 1 else 0 end) desc, b.name asc, b.id asc
        """)
    List<Business> findRelated(@Param("id") Long id, @Param("status") BusinessStatus status,
        @Param("subcategory") String subcategory, @Param("category") String category,
        @Param("municipality") String municipality, @Param("island") String island,
        org.springframework.data.domain.Pageable pageable);
}



