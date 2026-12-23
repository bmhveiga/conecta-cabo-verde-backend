package com.conectacaboverde.admin;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="support_messages",indexes=@Index(columnList="ticket_id"))
class SupportMessage {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) Long id;
 Long ticketId,authorId;
 @Column(length=2000) String message;
 boolean internal;
 Instant createdAt=Instant.now();
}
