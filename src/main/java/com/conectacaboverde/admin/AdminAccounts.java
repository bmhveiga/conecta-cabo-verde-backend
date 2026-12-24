package com.conectacaboverde.admin;
import com.conectacaboverde.user.entity.*;
import com.conectacaboverde.user.repository.UserRepository;
import com.conectacaboverde.business.repository.BusinessRepository;
import com.conectacaboverde.business.entity.BusinessStatus;
import com.conectacaboverde.market.MarketService;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
@Service @Transactional
public class AdminAccounts {
 private final UserRepository users;private final BusinessRepository businesses;private final MarketService market;private final com.conectacaboverde.activity.ActivityService activities;private final AdminAccess access;private final AuditService audit;
 public AdminAccounts(UserRepository users,BusinessRepository businesses,MarketService market,com.conectacaboverde.activity.ActivityService activities,AdminAccess access,AuditService audit){this.users=users;this.businesses=businesses;this.market=market;this.activities=activities;this.access=access;this.audit=audit;}
 public record Account(Long id,String fullName,String email,Role role,boolean suspended,String country,String region,String city,java.time.LocalDateTime createdAt,long businesses,long advertisements){}
 private Account dto(User u){return new Account(u.getId(),u.getFullName(),u.getEmail(),u.getRole(),u.isSuspended(),u.getCountry(),u.getRegion(),u.getCity(),u.getCreatedAt(),businesses.countByOwnerId(u.getId()),market.ownerCount(u.getId()));}
 @Transactional(readOnly=true) public Page<Account> page(String q,String role,String status,Pageable p){access.admin();Specification<User> spec=(r,c,b)->{var predicates=new ArrayList<jakarta.persistence.criteria.Predicate>();if(q!=null&&!q.isBlank()){String pattern="%"+q.toLowerCase(Locale.ROOT)+"%";predicates.add(b.or(b.like(b.lower(r.get("email")),pattern),b.like(b.lower(r.get("fullName")),pattern)));}if(role!=null&&!role.isBlank()){try{predicates.add(b.equal(r.get("role"),Role.valueOf(role)));}catch(IllegalArgumentException e){throw AdminAccess.bad("Função inválida.");}}if("suspended".equals(status))predicates.add(b.isTrue(r.get("suspended")));if("active".equals(status))predicates.add(b.or(b.isNull(r.get("suspended")),b.isFalse(r.get("suspended"))));return b.and(predicates.toArray(jakarta.persistence.criteria.Predicate[]::new));};return users.findAll(spec,p).map(this::dto);}
 private User target(Long id){var u=users.findById(id).orElseThrow(AdminAccess::missing);return users.lockByEmail(u.getEmail()).orElseThrow(AdminAccess::missing);}
 public Account suspend(Long id,boolean suspend,String reason){var actor=access.admin();var u=target(id);if(u.getRole()==Role.SUPER_ADMIN||u.getId().equals(actor.getId())||u.getRole().canModerate()&&actor.getRole()!=Role.SUPER_ADMIN)throw AdminAccess.forbidden();u.setSuspended(suspend);if(suspend){for(var b:businesses.findByOwnerId(id))if(b.getStatus()==BusinessStatus.APPROVED){b.setStatus(BusinessStatus.REJECTED);b.setRejectionReason("A conta do proprietário foi suspensa.");}market.suspendOwner(id);activities.suspendOwner(id);}audit.record(suspend?"SUSPEND":"REACTIVATE","user",id.toString(),AdminAccess.required(reason,500));return dto(u);}
 public Account role(Long id,Role role,String reason){var actor=access.superAdmin();var u=target(id);if(role==null||role==Role.SUPER_ADMIN||u.getRole()==Role.SUPER_ADMIN||u.getId().equals(actor.getId()))throw AdminAccess.forbidden();String old=u.getRole().name();u.setRole(role);audit.record("ROLE","user",id.toString(),old+" → "+role+": "+AdminAccess.required(reason,500));return dto(u);}
}
