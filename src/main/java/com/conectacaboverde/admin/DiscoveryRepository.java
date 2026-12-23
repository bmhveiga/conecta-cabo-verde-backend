package com.conectacaboverde.admin;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.Optional;
interface DiscoveryRepository extends JpaRepository<DiscoveryMetric,Long>{
 Optional<DiscoveryMetric> findByMetricDayAndMetricTypeAndMetricKey(LocalDate day,String type,String key);
 long countByMetricDay(LocalDate day);
 void deleteByMetricDayBefore(LocalDate day);
}
