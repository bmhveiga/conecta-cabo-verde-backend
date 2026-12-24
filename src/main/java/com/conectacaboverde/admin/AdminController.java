package com.conectacaboverde.admin;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.web.multipart.MultipartFile;
import com.conectacaboverde.user.entity.Role;
import com.conectacaboverde.user.service.UserService;
import com.conectacaboverde.business.repository.BusinessRepository;
import com.conectacaboverde.business.service.BusinessService;
import com.conectacaboverde.business.entity.Business;
import com.conectacaboverde.business.entity.BusinessStatus;
import com.conectacaboverde.market.MarketService;
import java.time.*;
import java.util.*;
@RestController @RequestMapping("/api/admin")
public class AdminController {
 private final AdminAccess access;private final AdminAccounts accounts;private final AdminStats stats;private final PlatformConfig config;private final AuditService audit;private final AdminCatalog catalog;private final OperationsService ops;private final ContentService content;private final BusinessRepository businesses;private final BusinessService business;private final MarketService market;private final UserService users;
 public AdminController(AdminAccess access,AdminAccounts accounts,AdminStats stats,PlatformConfig config,AuditService audit,AdminCatalog catalog,OperationsService ops,ContentService content,BusinessRepository businesses,BusinessService business,MarketService market,UserService users){this.access=access;this.accounts=accounts;this.stats=stats;this.config=config;this.audit=audit;this.catalog=catalog;this.ops=ops;this.content=content;this.businesses=businesses;this.business=business;this.market=market;this.users=users;}
 static Pageable page(int page,int size){if(page<0||page>10000||size<1||size>100)throw AdminAccess.bad("Paginação inválida.");return PageRequest.of(page,size,Sort.by(Sort.Direction.DESC,"id"));}
 public record Identity(Long id,String name,Role role){}
 public record Change(String action,String reason){}
 public record RoleChange(Role role,String reason){}
 public record Value(String value){}
 @GetMapping("/identity") public Identity identity(){var u=access.staff();return new Identity(u.getId(),u.getFullName(),u.getRole());}
 @GetMapping("/dashboard") public AdminStats.Dashboard dashboard(@RequestParam(required=false) LocalDate start,@RequestParam(required=false) LocalDate end){return stats.dashboard(start,end);}
 @GetMapping("/users") public Page<AdminAccounts.Account> users(@RequestParam(defaultValue="")String q,@RequestParam(defaultValue="")String role,@RequestParam(defaultValue="")String status,@RequestParam(defaultValue="0")int page,@RequestParam(defaultValue="25")int size){return accounts.page(q,role,status,page(page,size));}
 @PutMapping("/users/{id}/status") public AdminAccounts.Account suspend(@PathVariable Long id,@RequestBody Change r){if(!Set.of("suspend","reactivate").contains(r.action()))throw AdminAccess.bad("Ação inválida.");return accounts.suspend(id,"suspend".equals(r.action()),r.reason());}
 @PutMapping("/users/{id}/role") public AdminAccounts.Account role(@PathVariable Long id,@RequestBody RoleChange r){return accounts.role(id,r.role(),r.reason());}
 @DeleteMapping("/users/{id}") public void delete(@PathVariable Long id){var a=access.admin();if(a.getId().equals(id))throw AdminAccess.forbidden();if(businesses.countByOwnerId(id)>0)throw new org.springframework.web.server.ResponseStatusException(HttpStatus.CONFLICT,"O utilizador possui negócios; remova ou transfira os registos primeiro.");users.deleteUser(id);}
 @GetMapping("/businesses") public Page<com.conectacaboverde.business.dto.BusinessResponseDTO> businesses(@RequestParam(defaultValue="")String q,@RequestParam(defaultValue="")String status,@RequestParam(defaultValue="")String category,@RequestParam(defaultValue="")String region,@RequestParam(required=false)Long owner,@RequestParam(defaultValue="0")int page,@RequestParam(defaultValue="25")int size){access.staff();org.springframework.data.jpa.domain.Specification<Business> spec=(r,c,b)->{var p=new ArrayList<jakarta.persistence.criteria.Predicate>();if(!q.isBlank())p.add(b.like(b.lower(r.get("name")),"%"+q.toLowerCase(Locale.ROOT)+"%"));if(!status.isBlank()){try{p.add(b.equal(r.get("status"),BusinessStatus.valueOf(status)));}catch(IllegalArgumentException e){throw AdminAccess.bad("Estado inválido.");}}if(!category.isBlank())p.add(b.equal(r.get("subcategory").get("category").get("id"),category));if(!region.isBlank())p.add(b.equal(r.get("municipality").get("island").get("id"),region));if(owner!=null)p.add(b.equal(r.get("owner").get("id"),owner));return b.and(p.toArray(jakarta.persistence.criteria.Predicate[]::new));};return businesses.findAll(spec,page(page,size)).map(business::toResponse);}
 @org.springframework.transaction.annotation.Transactional @PutMapping("/businesses/{id}/status") public com.conectacaboverde.business.dto.BusinessResponseDTO businessStatus(@PathVariable Long id,@RequestBody Change r){access.staff();String reason=AdminAccess.required(r.reason(),500);if(!Set.of("approve","reject","suspend").contains(r.action()))throw AdminAccess.bad("Ação inválida.");var result="approve".equals(r.action())?business.approveBusiness(id):business.rejectBusiness(id,reason);audit.record(r.action(),"business",id.toString(),reason);return result;}
 @GetMapping("/market") public Page<MarketService.AdminAd> market(@RequestParam(defaultValue="")String q,@RequestParam(defaultValue="")String status,@RequestParam(defaultValue="")String category,@RequestParam(defaultValue="")String region,@RequestParam(required=false)Long owner,@RequestParam(defaultValue="0")int page,@RequestParam(defaultValue="25")int size){return market.adminListings(q,status,category,region,owner,page(page,size));}
 @PutMapping("/market/{id}/status") public void marketStatus(@PathVariable Long id,@RequestBody Change r){market.moderate(id,r.action(),r.reason());}
 @GetMapping("/reports") public List<com.conectacaboverde.market.MarketDTO.Report> reports(java.security.Principal p){access.staff();return market.reports(p.getName());}
 @org.springframework.transaction.annotation.Transactional @PutMapping("/reports/{id}") public void report(@PathVariable Long id,@RequestBody Change r,java.security.Principal p){access.staff();if(!Set.of("remove","dismiss").contains(r.action()))throw AdminAccess.bad("Ação inválida.");AdminAccess.required(r.reason(),500);market.resolve(p.getName(),id,"remove".equals(r.action()));audit.record("REPORT","market-report",id.toString(),r.reason());}
 @GetMapping("/catalog") public List<AdminCatalog.Item> catalog(){return catalog.catalog();}
 @PutMapping("/catalog") public AdminCatalog.Item catalog(@RequestBody AdminCatalog.Input r){return catalog.put(r);}
 @GetMapping("/geography") public List<AdminCatalog.Place> geography(){return catalog.geography();}
 @GetMapping("/modules") public List<PlatformConfig.Module> modules(){return config.modules();}
 @PutMapping("/modules/{id}") public void module(@PathVariable String id,@RequestBody Value r){config.setMode(id,r.value());}
 @GetMapping("/settings") public Map<String,String> settings(){return config.settings();}
 @PutMapping("/settings/{key}") public void settings(@PathVariable String key,@RequestBody Value r){config.update(key,r.value());}
 @PostMapping("/banner") public void banner(@RequestParam("file")MultipartFile file){content.banner(file);}
 @GetMapping("/featured") public List<ContentService.Feature> featured(){return content.all();}
 @PostMapping("/featured") public ContentService.Feature featured(@RequestBody ContentService.Feature r){return content.save(r);}
 @DeleteMapping("/featured/{id}") public void featured(@PathVariable Long id){content.delete(id);}
 @GetMapping("/audit") public Page<AuditService.Entry> audit(@RequestParam(defaultValue="0")int page,@RequestParam(defaultValue="25")int size){return audit.page(page(page,size));}
 @GetMapping("/infrastructure") public AdminStats.Health health(){return stats.health();}
 @GetMapping("/expenses") public Page<OperationsService.ExpenseView> expenses(@RequestParam(defaultValue="0")int page,@RequestParam(defaultValue="25")int size){return ops.expenses(page(page,size));}
 @GetMapping("/expenses/totals") public List<OperationsService.Cost> costs(){return ops.costs();}
 @PostMapping("/expenses") public OperationsService.ExpenseView expense(@RequestBody OperationsService.ExpenseInput r){return ops.saveExpense(null,r);}
 @PutMapping("/expenses/{id}") public OperationsService.ExpenseView expense(@PathVariable Long id,@RequestBody OperationsService.ExpenseInput r){return ops.saveExpense(id,r);}
 @DeleteMapping("/expenses/{id}") public void deleteExpense(@PathVariable Long id){ops.deleteExpense(id);}
 @GetMapping("/support") public Page<OperationsService.Ticket> support(@RequestParam(defaultValue="0")int page,@RequestParam(defaultValue="25")int size){return ops.all(page(page,size));}
 @GetMapping("/support/{id}") public OperationsService.Ticket support(@PathVariable Long id,java.security.Principal p){return ops.detail(p.getName(),id,true);}
 @PutMapping("/support/{id}") public OperationsService.Ticket support(@PathVariable Long id,@RequestBody OperationsService.TicketUpdate r){return ops.update(id,r);}
 @PostMapping("/support/{id}/reply") public OperationsService.Ticket reply(@PathVariable Long id,@RequestBody OperationsService.Reply r,java.security.Principal p){return ops.reply(p.getName(),id,r,true);}
}
