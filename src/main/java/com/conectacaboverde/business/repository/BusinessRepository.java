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
}



