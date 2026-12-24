package com.conectacaboverde.admin;
import jakarta.persistence.*;
import java.time.LocalDate;
@Entity @Table(name="discovery_metrics",uniqueConstraints=@UniqueConstraint(columnNames={"metric_day","metric_type","metric_key"}))
class DiscoveryMetric {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
 LocalDate metricDay;
 String metricType;
 @Column(length=100) String metricKey;
 Long metricCount=1L;
}
