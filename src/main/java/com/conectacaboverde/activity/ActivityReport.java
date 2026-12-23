package com.conectacaboverde.activity;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="activity_reports",uniqueConstraints=@UniqueConstraint(columnNames={"user_id","activity_id"}))
class ActivityReport {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id; Long userId,activityId;
 @Column(length=500) String reason;
 Instant createdAt=Instant.now(); boolean resolved;
 protected ActivityReport(){}
 ActivityReport(Long user,Long activity,String reason){userId=user;activityId=activity;this.reason=reason;}
}
