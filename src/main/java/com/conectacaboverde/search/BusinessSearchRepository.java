package com.conectacaboverde.search;

import com.conectacaboverde.business.entity.Business;
import com.conectacaboverde.business.entity.MapVisibility;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/** Only public search fields are selected, never entities or contact/address data. */
public interface BusinessSearchRepository extends Repository<Business, Long> {
    interface Row {
        Long getId(); String getTitle(); String getDescription(); String getTagline(); String getServices();
        String getCategoryId(); String getCategory(); String getSubcategoryId(); String getSubcategory(); String getRegion(); String getRegionName();
        String getCity(); String getCityName(); LocalDateTime getCreatedAt(); MapVisibility getMapVisibility();
    }
    @Query("""
        select b.id as id, b.name as title, b.description as description, b.tagline as tagline, b.services as services,
        c.id as categoryId, c.name as category, s.id as subcategoryId, s.name as subcategory, i.id as region, i.name as regionName,
        m.id as city, m.name as cityName, b.createdAt as createdAt, b.mapVisibility as mapVisibility
        from Business b left join b.subcategory s left join s.category c
        left join b.municipality m left join m.island i
        where b.status = com.conectacaboverde.business.entity.BusinessStatus.APPROVED and b.id > :after
        and (:region = '' or i.id = :region) and (:city = '' or m.id = :city)
        order by b.id asc
        """)
    List<Row> scan(@Param("after") long after, @Param("region") String region, @Param("city") String city, Pageable batch);
    interface ImageRow { Long getBusinessId(); String getImageId(); com.conectacaboverde.business.image.ImageType getImageType(); }
    @Query("""
        select i.business.id as businessId, i.id as imageId, i.type as imageType
        from BusinessImage i where i.business.id in :ids order by i.position, i.id
        """)
    List<ImageRow> thumbnails(@Param("ids") List<Long> ids);
}
