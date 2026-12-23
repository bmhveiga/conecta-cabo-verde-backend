package com.conectacaboverde.admin;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="admin_audit",indexes=@Index(columnList="occurred_at"))
class AuditEvent {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
 Long actorId;
 String actorRole,action,entityType,entityId;
 @Column(length=1000) String details;
 Instant occurredAt=Instant.now();
}
