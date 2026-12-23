package com.conectacaboverde.admin;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.*;
@Service
public class AuditService {
 private final AuditRepository repo;private final AdminAccess access;
 public AuditService(AuditRepository repo,AdminAccess access){this.repo=repo;this.access=access;}
 public record Entry(Long id,Long actorId,String actorRole,String action,String entityType,String entityId,String details,java.time.Instant occurredAt){}
 @Transactional public void record(String action,String entity,String id,String details){var u=access.staff();var e=new AuditEvent();e.actorId=u.getId();e.actorRole=u.getRole().name();e.action=action;e.entityType=entity;e.entityId=id;e.details=AdminAccess.optional(details,1000);repo.save(e);}
 @Transactional(readOnly=true) public Page<Entry> page(Pageable p){access.superAdmin();return repo.findAll(p).map(e->new Entry(e.id,e.actorId,e.actorRole,e.action,e.entityType,e.entityId,e.details,e.occurredAt));}
}
