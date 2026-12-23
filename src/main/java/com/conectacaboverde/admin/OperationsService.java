package com.conectacaboverde.admin;
import com.conectacaboverde.user.repository.UserRepository;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.math.*;
import java.util.*;
import static com.conectacaboverde.admin.AdminAccess.*;
@Service @Transactional
public class OperationsService {
 private final AdminAccess access;private final AuditService audit;private final ExpenseRepository expenses;private final SupportRepository tickets;private final SupportMessageRepository messages;private final UserRepository users;
 public OperationsService(AdminAccess access,AuditService audit,ExpenseRepository expenses,SupportRepository tickets,SupportMessageRepository messages,UserRepository users){this.access=access;this.audit=audit;this.expenses=expenses;this.tickets=tickets;this.messages=messages;this.users=users;}
 public record ExpenseInput(String description,String category,BigDecimal amount,String currency,LocalDate expenseDate,String recurrence,String notes){}
 public record ExpenseView(Long id,ExpenseInput data,boolean example){}
 public record Cost(String currency,BigDecimal monthly,BigDecimal annual,BigDecimal recorded){}
 private ExpenseView dto(Expense e){return new ExpenseView(e.id,new ExpenseInput(e.description,e.category,e.amount,e.currency,e.expenseDate,e.recurrence,e.notes),e.example);}
 @Transactional(readOnly=true) public Page<ExpenseView> expenses(Pageable p){access.superAdmin();return expenses.findAll(p).map(this::dto);}
 @Transactional(readOnly=true) public List<Cost> costs(){access.superAdmin();var result=new TreeMap<String,BigDecimal[]>();for(var e:expenses.findAll()){var r=result.computeIfAbsent(e.currency,k->new BigDecimal[]{BigDecimal.ZERO,BigDecimal.ZERO,BigDecimal.ZERO});r[2]=r[2].add(e.amount);if(e.recurrence.equals("MONTHLY")){r[0]=r[0].add(e.amount);r[1]=r[1].add(e.amount.multiply(BigDecimal.valueOf(12)));}else if(e.recurrence.equals("YEARLY")){r[0]=r[0].add(e.amount.divide(BigDecimal.valueOf(12),2,RoundingMode.HALF_UP));r[1]=r[1].add(e.amount);}}return result.entrySet().stream().map(e->new Cost(e.getKey(),e.getValue()[0],e.getValue()[1],e.getValue()[2])).toList();}
 public ExpenseView saveExpense(Long id,ExpenseInput d){access.superAdmin();if(d==null||d.amount()==null||d.amount().signum()<=0||d.amount().scale()>2||d.amount().compareTo(new BigDecimal("1000000000"))>0||d.expenseDate()==null||d.currency()==null||!Set.of("CVE","USD","EUR","GBP","CAD","BRL","CHF").contains(d.currency())||d.recurrence()==null||!Set.of("ONCE","MONTHLY","YEARLY").contains(d.recurrence()))throw bad("Despesa inválida.");var e=id==null?new Expense():expenses.findById(id).orElseThrow(AdminAccess::missing);e.description=required(d.description(),160);e.category=required(d.category(),100);e.amount=d.amount();e.currency=d.currency();e.recurrence=d.recurrence();e.expenseDate=d.expenseDate();e.notes=optional(d.notes(),1000);expenses.save(e);audit.record(id==null?"CREATE":"UPDATE","expense",e.id.toString(),"Despesa "+e.currency+" "+e.amount);return dto(e);}
 public void deleteExpense(Long id){access.superAdmin();var e=expenses.findById(id).orElseThrow(AdminAccess::missing);expenses.delete(e);audit.record("DELETE","expense",id.toString(),"Despesa eliminada");}
 public record TicketInput(String subject,String category,String description){}
 public record TicketUpdate(String status,String priority,Long assignedId){}
 public record Reply(String message,boolean internal){}
 public record Message(Long id,String message,boolean internal,boolean staff,Instant createdAt){}
 public record Ticket(Long id,Long ownerId,Long assignedId,String subject,String category,String description,String status,String priority,Instant createdAt,Instant updatedAt,boolean example,List<Message> messages){}
 private Ticket ticket(SupportTicket t,boolean staff,boolean detail){return new Ticket(t.id,staff?t.ownerId:null,staff?t.assignedId:null,t.subject,t.category,t.description,t.status,t.priority,t.createdAt,t.updatedAt,t.example,detail?messages.findByTicketIdOrderByIdAsc(t.id).stream().filter(m->staff||!m.internal).map(m->new Message(m.id,m.message,m.internal,!Objects.equals(m.authorId,t.ownerId),m.createdAt)).toList():List.of());}
 private Long user(String email){return users.findByEmail(email).filter(u->!u.isSuspended()).orElseThrow(AdminAccess::forbidden).getId();}
 public Ticket create(String email,TicketInput r){Long id=user(email);if(tickets.findByOwnerId(id,PageRequest.of(0,1)).getTotalElements()>=500)throw bad("Limite de pedidos atingido.");var t=new SupportTicket();t.ownerId=id;t.subject=required(r.subject(),150);t.category=required(r.category(),80);t.description=required(r.description(),2000);tickets.save(t);return ticket(t,false,true);}
 @Transactional(readOnly=true) public Page<Ticket> my(String email,Pageable page){return tickets.findByOwnerId(user(email),page).map(t->ticket(t,false,false));}
 @Transactional(readOnly=true) public Page<Ticket> all(Pageable p){var a=access.staff();return (a.getRole()==com.conectacaboverde.user.entity.Role.MODERATOR?tickets.findByAssignedIdOrAssignedIdIsNull(a.getId(),p):tickets.findAll(p)).map(t->ticket(t,true,false));}
 private void authorizeTicket(SupportTicket t,com.conectacaboverde.user.entity.User a){if(a.getRole()==com.conectacaboverde.user.entity.Role.MODERATOR&&t.assignedId!=null&&!t.assignedId.equals(a.getId()))throw forbidden();}
 private SupportTicket find(Long id){return tickets.findById(id).orElseThrow(AdminAccess::missing);}
 @Transactional(readOnly=true) public Ticket detail(String email,Long id,boolean staff){var t=find(id);if(staff)authorizeTicket(t,access.staff());else if(!Objects.equals(t.ownerId,user(email)))throw missing();return ticket(t,staff,true);}
 public Ticket update(Long id,TicketUpdate r){var actor=access.staff();var t=find(id);authorizeTicket(t,actor);if(r.status()==null||!Set.of("NEW","REVIEW","WAITING","RESOLVED","CLOSED").contains(r.status())||r.priority()==null||!Set.of("LOW","NORMAL","HIGH").contains(r.priority()))throw bad("Estado inválido.");if(r.assignedId()!=null)users.findById(r.assignedId()).filter(u->u.getRole().canModerate()&&!u.isSuspended()).orElseThrow(()->bad("Responsável inválido."));if(actor.getRole()==com.conectacaboverde.user.entity.Role.MODERATOR&&r.assignedId()!=null&&!r.assignedId().equals(actor.getId()))throw forbidden();t.status=r.status();t.priority=r.priority();t.assignedId=r.assignedId();t.updatedAt=Instant.now();audit.record("UPDATE","support",id.toString(),r.status()+" / "+r.priority());return ticket(t,true,true);}
 public Ticket reply(String email,Long id,Reply r,boolean staff){var t=find(id);if(staff)authorizeTicket(t,access.staff());Long actor=staff?access.staff().getId():user(email);if(!staff&&(!Objects.equals(t.ownerId,actor)||r.internal()))throw forbidden();if("CLOSED".equals(t.status))throw bad("Pedido encerrado.");var m=new SupportMessage();m.ticketId=id;m.authorId=actor;m.internal=r.internal();m.message=required(r.message(),2000);messages.save(m);t.updatedAt=Instant.now();if(staff)audit.record("REPLY","support",id.toString(),m.internal?"Nota interna":"Resposta");return ticket(t,staff,true);}
}
