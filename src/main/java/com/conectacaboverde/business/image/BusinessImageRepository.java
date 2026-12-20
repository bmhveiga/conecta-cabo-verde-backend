package com.conectacaboverde.business.image;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BusinessImageRepository extends JpaRepository<BusinessImage, String> {
    List<BusinessImage> findByBusinessIdOrderByPositionAscIdAsc(Long businessId);
    Optional<BusinessImage> findByBusinessIdAndId(Long businessId, String id);
}
