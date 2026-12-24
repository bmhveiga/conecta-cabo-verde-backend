package com.conectacaboverde.activity;

import com.conectacaboverde.admin.*;
import com.conectacaboverde.business.repository.BusinessRepository;
import com.conectacaboverde.business.entity.BusinessStatus;
import com.conectacaboverde.catalog.repository.MunicipalityRepository;
import com.conectacaboverde.media.*;
import com.conectacaboverde.user.entity.User;
import com.conectacaboverde.user.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.time.*;
import java.util.*;
import java.util.stream.Collectors;
import static com.conectacaboverde.admin.AdminAccess.*;
import static com.conectacaboverde.activity.ActivityDTO.*;
import static com.conectacaboverde.activity.Activity.Status.*;

@Service @Transactional
public class ActivityService {
 private final ActivityRepository repo;private final ActivityCategoryRepository categories;private final ActivityFavoriteRepository favorites;private final ActivityReportRepository reports;private final UserRepository users;private final BusinessRepository businesses;private final MunicipalityRepository municipalities;
 private final PlatformConfig config;private final AdminAccess access;private final AuditService audit;private final MediaStorage storage;private final ImageProcessor processor;private final MediaCleanup cleanup;
 private final Map<String,Map<String,List<String>>> diaspora;
 ActivityService(ActivityRepository repo,ActivityCategoryRepository categories,ActivityFavoriteRepository favorites,ActivityReportRepository reports,UserRepository users,BusinessRepository businesses,MunicipalityRepository municipalities,PlatformConfig config,AdminAccess access,AuditService audit,MediaStorage storage,ImageProcessor processor,MediaCleanup cleanup,ObjectMapper mapper)throws IOException{
  this.repo=repo;this.categories=categories;this.favorites=favorites;this.reports=reports;this.users=users;this.businesses=businesses;this.municipalities=municipalities;this.config=config;this.access=access;this.audit=audit;this.storage=storage;this.processor=processor;this.cleanup=cleanup;
  try(var in=new ClassPathResource("profile-diaspora.json").getInputStream()){diaspora=mapper.readValue(in,new TypeReference<>(){});}
 }
 private void gate(){if(!config.activitiesEnabled())throw missing();}
 private User user(String email){gate();return users.lockByEmail(email).filter(u->!u.isSuspended()).orElseThrow(AdminAccess::forbidden);}
 private Activity owned(String email,Long id){var u=user(email);var a=repo.lock(id).orElseThrow(AdminAccess::missing);if(!a.ownerId.equals(u.getId())||a.example||a.status==ARCHIVED)throw forbidden();return a;}
 private boolean visible(Activity a){return a.status==PUBLISHED&&users.findById(a.ownerId).filter(u->!u.isSuspended()).isPresent()&&(a.businessId==null||businesses.findById(a.businessId).filter(b->b.getStatus()==BusinessStatus.APPROVED&&b.getOwner().getId().equals(a.ownerId)).isPresent());}
 private static String choice(String v,String... choices){if(v==null||!Set.of(choices).contains(v))throw bad("Opção inválida.");return v;}
 private static String normalize(String v){return java.text.Normalizer.normalize(v,java.text.Normalizer.Form.NFD).replaceAll("\\p{M}+","").toLowerCase(Locale.ROOT).replaceAll("[^\\p{L}\\p{N}]+"," ").trim();}
 private void apply(Activity a,Draft d,User u){
  if(d==null)throw bad("Dados inválidos.");
  a.title=required(d.title(),120);a.summary=optional(d.summary(),240);a.description=required(d.description(),4000);a.instructor=required(d.instructor(),120);
  a.categoryId=required(d.categoryId(),60);var cat=categories.findById(a.categoryId).filter(c->!c.archived).orElseThrow(()->bad("Categoria inválida."));a.subcategory=required(d.subcategory(),120);if(!cat.subcategories.contains(a.subcategory))throw bad("Subcategoria inválida.");
  Long linked=a.businessId;a.businessId=d.businessId();if(a.businessId!=null&&businesses.findById(a.businessId).filter(b->b.getOwner().getId().equals(u.getId())&&(b.getStatus()==BusinessStatus.APPROVED||b.getStatus()==BusinessStatus.PENDING&&b.getId().equals(linked))).isEmpty())throw forbidden();
  a.level=choice(d.level()==null||d.level().isBlank()?"Todos":d.level(),"Todos","Iniciação","Intermédio","Avançado");a.audience=optional(d.audience(),120);a.language=required(d.language(),80);a.materials=optional(d.materials(),600);a.instructions=optional(d.instructions(),600);a.minimumAge=d.minimumAge();if(a.minimumAge!=null&&(a.minimumAge<0||a.minimumAge>100))throw bad("Idade inválida.");
  a.format=choice(d.format(),"Presencial","Online","Híbrido");a.groupType=choice(d.groupType(),"Individual","Em grupo");a.priceMode=choice(d.priceMode()==null||d.priceMode().isBlank()?"nao-indicado":d.priceMode(),"gratis","sessao","semanal","mensal","conjunto","consultar","nao-indicado");a.amount=d.amount();
  boolean paid=!Set.of("gratis","consultar","nao-indicado").contains(a.priceMode);if(paid&&(a.amount==null||a.amount<=0||a.amount>1000000000L)||!paid&&a.amount!=null)throw bad("Preço inválido.");
  a.country=optional(d.country(),2);a.region=optional(d.region(),100);a.city=optional(d.city(),100);a.locality=optional(d.locality(),150);
  if(!a.format.equals("Online")||!a.country.isBlank()){if("CV".equals(a.country)){if(municipalities.findById(a.city).filter(m->m.getIsland().getId().equals(a.region)).isEmpty())throw bad("Ilha e município inválidos.");}else if(!diaspora.getOrDefault(a.country,Map.of()).getOrDefault(a.region,List.of()).contains(a.city))throw bad("Localidade inválida.");}else{a.region="";a.city="";a.locality="";}
  a.currency=choice(d.currency(),"CVE","EUR","USD","GBP","CAD","BRL","CHF");if("CV".equals(a.country)&&!a.currency.equals("CVE"))throw bad("Use CVE em Cabo Verde.");
  a.zone=required(d.zone(),80);if(!ZoneId.getAvailableZoneIds().contains(a.zone)||"CV".equals(a.country)&&!a.zone.equals("Atlantic/Cape_Verde"))throw bad("Fuso horário inválido.");
  a.contacts.clear();if(d.contacts()!=null)for(var e:d.contacts().entrySet()){String k=choice(e.getKey(),"Telefone","WhatsApp","Email","Website","Redes sociais","Inscrição"),v=required(e.getValue(),500);
   if(k.equals("Email")&&!v.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+")||Set.of("Telefone","WhatsApp").contains(k)&&(!v.matches("\\+?[0-9 ()-]{7,25}")||v.replaceAll("\\D","").length()<7))throw bad("Contacto inválido.");
   if(Set.of("Website","Redes sociais","Inscrição").contains(k)){try{var uri=java.net.URI.create(v);if(!Set.of("http","https").contains(uri.getScheme())||uri.getHost()==null||uri.getUserInfo()!=null)throw new IllegalArgumentException();}catch(Exception ex){throw bad("Ligação web inválida.");}}
   a.contacts.put(k,v);
  }
  var exceptions=d.exceptions()==null?List.<ExceptionDate>of():d.exceptions();var schedules=d.rules()==null?List.<Rule>of():d.rules();Recurrence.validate(schedules,exceptions);
  a.rules.clear();schedules.forEach(r->a.rules.add(new Activity.Rule(r)));a.exceptions.clear();exceptions.forEach(e->a.exceptions.add(new Activity.ExceptionDate(e)));
  a.searchText=normalize(String.join(" ",a.title,a.summary,a.description,a.instructor,cat.name,a.subcategory,a.region,a.city,a.locality));if(a.searchText.length()>5000)a.searchText=a.searchText.substring(0,5000);a.updatedAt=Instant.now();
 }
 private List<Rule> rules(Activity a){return a.rules.stream().map(r->new Rule(r.ruleId,r.weekday,r.startTime,r.endTime,r.startDate,r.endDate,r.capacity,r.paused)).toList();}
 private List<ExceptionDate> exceptions(Activity a){return a.exceptions.stream().map(e->new ExceptionDate(e.ruleId,e.sessionDate,e.cancelled,e.newStart,e.newEnd)).toList();}
 private List<Session> sessions(Activity a,LocalDate from,LocalDate to){ZoneId zone=ZoneId.of(a.zone);if(from==null)from=LocalDate.now(zone);if(to==null)to=from.plusDays(13);return Recurrence.expand(rules(a),exceptions(a),zone,from,to);}
 private View dto(Activity a,LocalDate from,LocalDate to,boolean privateView){
  var d=new Draft(a.title,a.summary,a.description,a.categoryId,a.subcategory,a.instructor,a.businessId,a.level,a.audience,a.minimumAge,a.language,a.materials,a.instructions,a.format,a.groupType,a.priceMode,a.amount,a.currency,a.country,a.region,a.city,a.locality,a.zone,Map.copyOf(a.contacts),rules(a),exceptions(a));
  String base="/api/backend/atividades/listings/"+a.id+"/images/";var images=a.example&&a.sampleImage!=null?List.of(a.sampleImage):a.photos.stream().map(p->base+p.photoId).toList();var thumbs=a.example?images:a.photos.stream().map(p->base+p.photoId+"/thumbnail").toList();
  return new View(a.id,d,categories.findById(a.categoryId).map(c->c.name).orElse(a.categoryId),a.status.name(),a.example,privateView&&a.moderationHold,privateView?a.moderationReason:null,a.createdAt,a.publishedAt,images,thumbs,sessions(a,from,to));
 }
 private static int number(String v,int fallback,int min,int max){if(v==null||v.isBlank())return fallback;try{int n=Integer.parseInt(v);if(n>=min&&n<=max)return n;}catch(Exception ignored){}throw bad("Valor numérico inválido.");}
 private static LocalDate date(String v){try{return v==null||v.isBlank()?null:LocalDate.parse(v);}catch(Exception e){throw bad("Data inválida.");}}
 @Transactional(readOnly=true) public Results search(Map<String,String> q,boolean staff){
  if(staff)access.staff();else gate();
  int page=number(q.get("page"),0,0,10000),size=number(q.get("size"),24,1,200),day=number(q.get("weekday"),0,0,7);
  LocalDate from=date(q.get("from")),to=date(q.get("to"));if(from!=null&&to==null)to=from.plusDays(6);if(from==null&&to!=null||from!=null&&(to.isBefore(from)||java.time.temporal.ChronoUnit.DAYS.between(from,to)>31))throw bad("Intervalo inválido.");
  Specification<Activity> spec=(r,c,b)->{var p=new ArrayList<jakarta.persistence.criteria.Predicate>();if(!staff)p.add(b.equal(r.get("status"),PUBLISHED));else if(q.containsKey("status")&&!q.get("status").isBlank()){try{p.add(b.equal(r.get("status"),Activity.Status.valueOf(q.get("status"))));}catch(Exception e){throw bad("Estado inválido.");}}
   for(String k:List.of("categoryId","subcategory","country","region","city","format","groupType","level","priceMode"))if(q.containsKey(k)&&!q.get(k).isBlank())p.add(b.equal(r.get(k),optional(q.get(k),120)));
   if(q.containsKey("locality")&&!q.get("locality").isBlank())p.add(b.like(b.lower(r.get("locality")),"%"+optional(q.get("locality"),150).toLowerCase(Locale.ROOT)+"%"));
   if("diaspora".equals(q.get("context")))p.add(b.and(b.notEqual(r.get("country"),"CV"),b.notEqual(r.get("country"),"")));if("domestic".equals(q.get("context")))p.add(b.equal(r.get("country"),"CV"));if("1".equals(q.get("online")))p.add(r.get("format").in("Online","Híbrido"));
   if(q.containsKey("businessId")&&!q.get("businessId").isBlank())try{p.add(b.equal(r.get("businessId"),Long.parseLong(q.get("businessId"))));}catch(Exception e){throw bad("Negócio inválido.");}
   if(q.containsKey("max")&&!q.get("max").isBlank())p.add(b.or(b.equal(r.get("priceMode"),"gratis"),b.le(r.get("amount"),number(q.get("max"),0,0,1000000000))));
   String term=normalize(optional(q.get("q"),150));if(!term.isBlank())for(String t:term.split(" "))p.add(b.like(r.get("searchText"),"%"+t+"%"));
   return b.and(p.toArray(jakarta.persistence.criteria.Predicate[]::new));};
  // Bounded scan for session-dependent filters; report truncation explicitly.
  var candidates=repo.findAll(spec,PageRequest.of(0,2000,Sort.by(Sort.Direction.DESC,"createdAt","id")));
  var result=new ArrayList<View>();String period=q.getOrDefault("time","");
  for(var a:candidates){if(!staff&&!visible(a))continue;var v=dto(a,from,to,staff);if(day>0||from!=null||!period.isBlank()){
    boolean match=v.sessions().stream().anyMatch(s->(day==0||s.date().getDayOfWeek().getValue()==day)&&switch(period){case "manha"->s.startTime().getHour()<12;case "tarde"->s.startTime().getHour()>=12&&s.startTime().getHour()<18;case "noite"->s.startTime().getHour()>=18;default->true;});if(!match)continue;
   }result.add(v);}
  int total=result.size(),start=Math.min(total,page*size),end=Math.min(total,start+size);return new Results(result.subList(start,end),total,(total+size-1)/size,candidates.getTotalElements()>2000);
 }
 @Transactional(readOnly=true) public View get(Long id){gate();return dto(repo.findById(id).filter(this::visible).orElseThrow(AdminAccess::missing),null,null,false);}
 public View create(String email,Draft d){var u=user(email);if(repo.countByOwnerId(u.getId())>=200)throw bad("Limite de atividades atingido.");var a=new Activity();a.ownerId=u.getId();apply(a,d,u);return dto(repo.save(a),null,null,true);}
 public View edit(String email,Long id,Draft d){var u=user(email);var a=owned(email,id);apply(a,d,u);if(a.status==PUBLISHED||a.status==REJECTED)a.status=PENDING;return dto(a,null,null,true);}
 public View mine(String email,Long id){return dto(owned(email,id),null,null,true);}
 public List<View> mine(String email){var u=user(email);return repo.findByOwnerIdOrderByUpdatedAtDesc(u.getId()).stream().filter(a->a.status!=ARCHIVED).map(a->dto(a,null,null,true)).toList();}
 public View action(String email,Long id,String action){var a=owned(email,id);switch(action){case "publish"->{if(a.moderationHold)throw forbidden();if(a.contacts.isEmpty())throw bad("Adicione um contacto público.");a.status=PENDING;}case "pause"->{if(a.status!=PUBLISHED&&a.status!=PENDING)throw bad("Estado inválido.");a.status=PAUSED;}case "archive"->{a.status=ARCHIVED;clearPhotos(a);}default->throw bad("Ação inválida.");}a.updatedAt=Instant.now();return dto(a,null,null,true);}
 public View moderate(Long id,Action action){access.staff();var a=repo.lock(id).orElseThrow(AdminAccess::missing);if(a.status==ARCHIVED)throw bad("Atividade arquivada.");String reason=required(action.reason(),500);switch(action.action()){case "approve"->{if(!users.findById(a.ownerId).filter(u->!u.isSuspended()).isPresent())throw forbidden();if(a.contacts.isEmpty()&&!a.example)throw bad("Contacto obrigatório.");a.status=PUBLISHED;a.moderationHold=false;a.publishedAt=Instant.now();}case "reject"->{a.status=REJECTED;a.moderationHold=false;}case "suspend"->{a.status=PAUSED;a.moderationHold=true;}case "archive"->{a.status=ARCHIVED;clearPhotos(a);}default->throw bad("Ação inválida.");}a.moderationReason=reason;a.updatedAt=Instant.now();audit.record("ACTIVITY_"+action.action(),"activity",id.toString(),reason);return dto(a,null,null,true);}
 public List<Category> catalog(boolean staff){if(staff)access.admin();else gate();return categories.findAll(Sort.by("name")).stream().filter(c->staff||!c.archived).map(c->new Category(c.id,c.name,List.copyOf(c.subcategories),c.archived)).toList();}
 public Category category(Category d){access.admin();String id=required(d.id(),60);if(!id.matches("[a-z0-9-]+")||d.subcategories()==null||d.subcategories().isEmpty()||d.subcategories().size()>50)throw bad("Categoria inválida.");var c=categories.findById(id).orElseGet(()->new ActivityCategory(id,"",List.of()));c.name=required(d.name(),100);var subs=d.subcategories().stream().map(s->required(s,120)).distinct().toList();c.subcategories.clear();c.subcategories.addAll(subs);c.archived=d.archived();categories.save(c);audit.record("ACTIVITY_CATEGORY","category",id,"Categoria atualizada");return new Category(id,c.name,subs,c.archived);}
 public List<View> saved(String email){var u=user(email);return favorites.findByUserId(u.getId()).stream().map(f->repo.findById(f.activityId)).flatMap(Optional::stream).filter(this::visible).map(a->dto(a,null,null,false)).toList();}
 public void favorite(String email,Long id,boolean add){var u=user(email);if(add){get(id);if(!favorites.existsByUserIdAndActivityId(u.getId(),id))favorites.save(new ActivityFavorite(u.getId(),id));}else favorites.deleteByUserIdAndActivityId(u.getId(),id);}
 public void report(String email,Long id,String reason){var u=user(email);get(id);if(!reports.existsByUserIdAndActivityId(u.getId(),id))reports.save(new ActivityReport(u.getId(),id,required(reason,500)));}
 public List<ReportView> reports(){access.staff();return reports.findByResolvedFalseOrderByCreatedAtDesc().stream().map(r->new ReportView(r.id,r.activityId,r.reason,r.createdAt)).toList();}
 public void resolve(Long id){access.staff();var r=reports.findById(id).orElseThrow(AdminAccess::missing);r.resolved=true;audit.record("ACTIVITY_REPORT","activity-report",id.toString(),"Denúncia resolvida");}
 public View upload(String email,Long id,MultipartFile file){var a=owned(email,id);if(a.photos.size()>=10)throw bad("Máximo de 10 fotografias.");var p=processor.process(file);String key=UUID.randomUUID().toString(),full=key+"-full."+p.extension(),thumb=key+"-thumb."+p.extension();cleanup.removeOnRollback(full,thumb);try{storage.put(full,p.full());storage.put(thumb,p.thumb());}catch(IOException e){throw bad("Não foi possível guardar a fotografia.");}a.photos.add(new Activity.Photo(key,full,thumb,p.contentType()));if(a.status==PUBLISHED)a.status=PENDING;return dto(a,null,null,true);}
 public View deletePhoto(String email,Long id,String photo){var a=owned(email,id);var p=a.photos.stream().filter(x->x.photoId.equals(photo)).findFirst().orElseThrow(AdminAccess::missing);a.photos.remove(p);cleanup.removeAfterCommit(p.fullKey,p.thumbKey);return dto(a,null,null,true);}
 public View order(String email,Long id,List<String> ids){var a=owned(email,id);var m=new HashMap<String,Activity.Photo>();a.photos.forEach(p->m.put(p.photoId,p));if(ids==null||ids.size()!=m.size()||!new HashSet<>(ids).equals(m.keySet()))throw bad("Ordem inválida.");a.photos.clear();ids.forEach(k->a.photos.add(m.get(k)));return dto(a,null,null,true);}
 private void clearPhotos(Activity a){for(var p:a.photos)cleanup.removeAfterCommit(p.fullKey,p.thumbKey);a.photos.clear();}
 public record Bytes(byte[] content,String type){}
 @Transactional(readOnly=true) public Bytes image(String email,Long id,String photo,boolean thumb){gate();var a=repo.findById(id).orElseThrow(AdminAccess::missing);if(!visible(a)&&(email==null||users.findByEmail(email).filter(u->u.getId().equals(a.ownerId)||u.getRole().canModerate()).isEmpty()||a.status==ARCHIVED))throw missing();var p=a.photos.stream().filter(x->x.photoId.equals(photo)).findFirst().orElseThrow(AdminAccess::missing);try{return new Bytes(storage.read(thumb?p.thumbKey:p.fullKey),p.contentType);}catch(IOException e){throw missing();}}
 public void suspendOwner(Long id){for(var a:repo.findByOwnerIdOrderByUpdatedAtDesc(id))if(a.status==PUBLISHED||a.status==PENDING)a.status=PAUSED;}
 public void deleteOwner(Long id){for(var a:repo.findByOwnerIdOrderByUpdatedAtDesc(id)){clearPhotos(a);a.status=ARCHIVED;a.contacts.clear();a.instructor="Utilizador removido";}favorites.deleteByUserId(id);reports.deleteByUserId(id);}
 public Map<String,Object> stats(){access.staff();var rows=repo.findAll();var published=rows.stream().filter(this::visible).toList();var result=new LinkedHashMap<String,Object>();result.put("total",rows.size());result.put("published",published.size());result.put("instructors",published.stream().map(a->a.ownerId).distinct().count());result.put("upcoming",published.stream().mapToLong(a->sessions(a,null,null).stream().filter(s->s.startsAt().isAfter(Instant.now())).count()).sum());result.put("categories",published.stream().collect(Collectors.groupingBy(a->a.categoryId,Collectors.counting())));result.put("regions",published.stream().collect(Collectors.groupingBy(a->a.region,Collectors.counting())));result.put("municipalities",published.stream().collect(Collectors.groupingBy(a->a.city,Collectors.counting())));result.put("formats",published.stream().collect(Collectors.groupingBy(a->a.format,Collectors.counting())));result.put("prices",published.stream().collect(Collectors.groupingBy(a->a.priceMode,Collectors.counting())));return result;}
}
