package com.conectacaboverde.catalog.repository;

import com.conectacaboverde.catalog.entity.BusinessCategory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BusinessCategoryRepository extends JpaRepository<BusinessCategory, String> {}
