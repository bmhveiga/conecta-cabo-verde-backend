package com.conectacaboverde.activity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
interface ActivityReportRepository extends JpaRepository<ActivityReport,Long>{
 boolean existsByUserIdAndActivityId(Long user,Long activity);
 List<ActivityReport> findByResolvedFalseOrderByCreatedAtDesc();
 void deleteByUserId(Long user);
}
