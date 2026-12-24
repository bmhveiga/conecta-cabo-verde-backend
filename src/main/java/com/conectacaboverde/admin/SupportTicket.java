package com.conectacaboverde.admin;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="support_tickets",indexes={@Index(columnList="status"),@Index(columnList="owner_id")})
class SupportTicket {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
 Long ownerId,assignedId;
 String subject,category,status="NEW",priority="NORMAL";
 @Column(length=2000) String description;
 Instant createdAt=Instant.now(),updatedAt=Instant.now();
 boolean example;
}
