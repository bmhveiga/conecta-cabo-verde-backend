package com.conectacaboverde.market;

import com.conectacaboverde.business.repository.BusinessRepository;
import com.conectacaboverde.business.entity.BusinessStatus;
import com.conectacaboverde.catalog.repository.MunicipalityRepository;
import com.conectacaboverde.media.*;
import com.conectacaboverde.user.entity.*;
import com.conectacaboverde.user.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import jakarta.persistence.criteria.Predicate;
import java.io.IOException;
import java.time.*;
import java.util.*;
import static com.conectacaboverde.market.MarketDTO.*;
import static com.conectacaboverde.market.Listing.Status.*;

@Service @Transactional
public class MarketService {
 private final ListingRepository listings;
 private final MarketFavoriteRepository favorites;
 private final MarketReportRepository reports;
 private final UserRepository users;
 private final BusinessRepository businesses;
 private final MunicipalityRepository municipalities;
 private final MediaStorage storage;
 private final ImageProcessor processor;
 private final MediaCleanup cleanup;
 private final Map<String,List<String>> categories;
 private final Map<String,Map<String,List<String>>> diaspora;
 private final com.conectacaboverde.admin.PlatformConfig config;
 private final com.conectacaboverde.admin.AdminAccess access;
 private final com.conectacaboverde.admin.AuditService audit;
 private final int days;
 public MarketService(ListingRepository listings,MarketFavoriteRepository favorites,MarketReportRepository reports,UserRepository users,
 BusinessRepository businesses,MunicipalityRepository municipalities,MediaStorage storage,ImageProcessor processor,MediaCleanup cleanup,ObjectMapper mapper,
 com.conectacaboverde.admin.PlatformConfig config,com.conectacaboverde.admin.AdminAccess access,com.conectacaboverde.admin.AuditService audit,@Value("${conecta.mercado.expiry-days:60}") int days) throws IOException {
  this.listings=listings;this.favorites=favorites;this.reports=reports;this.users=users;this.businesses=businesses;this.municipalities=municipalities;this.storage=storage;this.processor=processor;this.cleanup=cleanup;this.config=config;this.access=access;this.audit=audit;this.days=Math.max(1,days);
  try(var in=new ClassPathResource("market-categories.json").getInputStream()){categories=mapper.readValue(in,new TypeReference<>(){});}
  try(var in=new ClassPathResource("profile-diaspora.json").getInputStream()){diaspora=mapper.readValue(in,new TypeReference<>(){});}
 }
 public void gate(){if(!config.marketEnabled())throw missing();}
 private static ResponseStatusException missing(){return new ResponseStatusException(HttpStatus.NOT_FOUND,"Anúncio não encontrado.");}
 private static ResponseStatusException bad(String s){return new ResponseStatusException(HttpStatus.BAD_REQUEST,s);}
 private static ResponseStatusException forbidden(){return new ResponseStatusException(HttpStatus.FORBIDDEN,"Não tem permissão para esta ação.");}
 private User user(String email){gate();return users.lockByEmail(email).orElseThrow(()->forbidden());}
 private Listing owned(String email,Long id){var u=user(email);var l=listings.lock(id).orElseThrow(MarketService::missing);if(!l.ownerId.equals(u.getId()))throw forbidden();return l;}
 private void admin(String email){access.staff();}
 private static boolean visible(Listing l){return l.status==PUBLISHED&&l.expiresAt!=null&&l.expiresAt.isAfter(Instant.now());}
 static String normalize(String s){return java.text.Normalizer.normalize(s,java.text.Normalizer.Form.NFD).replaceAll("\\p{M}+","").toLowerCase(Locale.ROOT).replaceAll("[^\\p{L}\\p{N}]+"," ").trim();}
 private static String clean(String s,int max){if(s==null)return "";s=s.trim();if(s.length()>max)throw bad("Campo demasiado longo.");return s;}
 private static String required(String s,int min,int max){s=clean(s,max);if(s.length()<min)throw bad("Preencha todos os campos obrigatórios.");return s;}
 private static final Map<String,List<String>> TYPES=Map.of("produtos",List.of("Venda"),"emprego",List.of("Oferta de emprego","Procura de emprego"),"imobiliario",List.of("Venda","Arrendamento"),"veiculos",List.of("Venda"),"servicos",List.of("Oferta de serviço"),"procuro",List.of("Pedido"),"doacoes",List.of("Doação"),"trocas",List.of("Troca"),"outros",List.of("Outro"));
 private static List<String> prices(String category,String type){return switch(category){case "doacoes"->List.of("gratis");case "trocas"->List.of("troca");case "emprego"->List.of("salario","a-negociar");case "procuro"->List.of("a-negociar","consultar","fixo");default->"Arrendamento".equals(type)?List.of("mensal","consultar"):List.of("fixo","negociavel","consultar","gratis");};}
 private void apply(Listing l,Draft d,User u){
  if(d==null)throw bad("Dados do anúncio inválidos.");
  l.title=required(d.title(),5,100);l.description=required(d.description(),10,2000);
  l.categoryId=required(d.categoryId(),1,40);l.subcategory=required(d.subcategory(),1,100);l.type=required(d.type(),1,50);
  if(!categories.getOrDefault(l.categoryId,List.of()).contains(l.subcategory)||!TYPES.getOrDefault(l.categoryId,List.of()).contains(l.type))throw bad("Categoria, subcategoria ou tipo inválido.");
  l.priceMode=required(d.priceMode(),1,30);if(!prices(l.categoryId,l.type).contains(l.priceMode))throw bad("Modalidade de preço inválida.");
  boolean amount=List.of("fixo","negociavel","mensal","salario").contains(l.priceMode);
  if(amount&&(d.amount()==null||d.amount()<=0||d.amount()>1_000_000_000_000L)||!amount&&d.amount()!=null)throw bad("Valor inválido.");
  l.amount=d.amount();l.country=required(d.country(),2,2);l.region=required(d.region(),1,100);l.city=required(d.city(),1,100);
  if("CV".equals(l.country)){if(municipalities.findById(l.city).filter(m->m.getIsland().getId().equals(l.region)).isEmpty())throw bad("Selecione uma ilha e um município válidos.");}
  else if(!diaspora.getOrDefault(l.country,Map.of()).getOrDefault(l.region,List.of()).contains(l.city))throw bad("Selecione uma localidade válida.");
  l.currency=required(d.currency(),3,3);
  if("CV".equals(l.country)?!l.currency.equals("CVE"):!Set.of("CVE","EUR","USD","GBP","CAD","BRL","CHF").contains(l.currency))throw bad("Moeda inválida.");
  l.condition=clean(d.condition(),60);
  if(List.of("produtos","veiculos").contains(l.categoryId)){if(!List.of("Novo","Como novo","Usado — bom estado","Usado — necessita reparação").contains(l.condition))throw bad("Selecione o estado do artigo.");}else l.condition="";
  l.contact=required(d.contact(),1,30);l.contactValue=required(d.contactValue(),3,160);
  if("Email".equals(l.contact)){if(!l.contactValue.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+"))throw bad("E-mail de contacto inválido.");}
  else if(!Set.of("Telefone","WhatsApp").contains(l.contact)||!l.contactValue.matches("\\+?[0-9 ()-]{7,25}")||l.contactValue.replaceAll("\\D","").length()<7)throw bad("Número de contacto inválido.");
  Long linked=l.businessId;String approvedName=l.advertiser;
  l.businessId=d.businessId();l.advertiser=u.getFullName();
  if(l.businessId!=null){var b=businesses.findById(l.businessId).filter(x->x.getOwner().getId().equals(u.getId())).orElseThrow(MarketService::forbidden);
   if(b.getStatus()==BusinessStatus.APPROVED)l.advertiser=b.getName();
   // An ad linked before the business returned to review stays editable, showing the last approved name.
   else if(b.getStatus()==BusinessStatus.PENDING&&l.businessId.equals(linked))l.advertiser=approvedName;
   else throw forbidden();}
  Map<String,String> attrs=d.attributes()==null?Map.of():d.attributes();
  List<String> keys=switch(l.categoryId){case "emprego"->List.of("regime","requisitos");case "imobiliario"->List.of("Terrenos","Espaços comerciais").contains(l.subcategory)?List.of("imovel"):List.of("imovel","quartos");case "veiculos"->"Peças e acessórios".equals(l.subcategory)?List.of():List.of("marca","modelo","ano","quilometragem");case "servicos"->List.of("disponibilidade");default->List.of();};
  if(!keys.containsAll(attrs.keySet()))throw bad("Características inválidas.");
  l.attributes.clear();for(String k:keys){String v=required(attrs.get(k),1,500);if(Set.of("ano","quartos","quilometragem").contains(k)){try{if(Long.parseLong(v)<("ano".equals(k)?1900:0))throw bad("Característica numérica inválida.");}catch(NumberFormatException e){throw bad("Característica numérica inválida.");}}l.attributes.put(k,v);}
  l.searchText=normalize(String.join(" ",l.title,l.description,l.categoryId,l.subcategory,l.type,l.advertiser,l.region,l.city));
  l.updatedAt=Instant.now();
 }
 private Ad dto(Listing l){
  var base="/api/backend/mercado/listings/"+l.id+"/images/";
  var images=l.photos.stream().map(p->l.example?"/images/previews/mercado/"+p.photoId+".jpg":base+p.photoId).toList();
  var thumbs=l.photos.stream().map(p->l.example?"/images/previews/mercado/"+p.photoId+".jpg":base+p.photoId+"/thumbnail").toList();
  return new Ad(l.id,l.title,l.description,l.categoryId,l.subcategory,l.type,l.condition,l.priceMode,l.amount,l.currency,l.country,l.region,l.city,l.contact,l.contactValue,l.businessId,l.advertiser,Map.copyOf(l.attributes),images,thumbs,l.status==PUBLISHED&&!visible(l)?"EXPIRED":l.status.name(),l.createdAt,l.publishedAt,l.expiresAt,l.example);
 }
 @Transactional(readOnly=true)
 public Results search(Map<String,String> q){gate();int page=number(q.get("page"),0,0,10000),size=number(q.get("size"),24,1,200);
  Specification<Listing> spec=(r,c,b)->{List<Predicate> p=new ArrayList<>();p.add(b.equal(r.get("status"),PUBLISHED));p.add(b.greaterThan(r.get("expiresAt"),Instant.now()));
   for(String key:List.of("categoryId","subcategory","type","condition","country","region","city","currency"))if(q.containsKey(key)&&!q.get(key).isBlank())p.add(b.equal(r.get(key),clean(q.get(key),100)));
   if("diaspora".equals(q.get("context")))p.add(b.notEqual(r.get("country"),"CV"));
   String term=normalize(clean(q.get("q"),150));if(!term.isBlank())for(String token:term.split(" "))p.add(b.like(r.get("searchText"),"%"+token+"%"));
   if(q.containsKey("min")&&!q.get("min").isBlank())p.add(b.ge(r.get("amount"),price(q.get("min"))));if(q.containsKey("max")&&!q.get("max").isBlank())p.add(b.le(r.get("amount"),price(q.get("max"))));
   if(q.containsKey("since")&&!q.get("since").isBlank()){try{p.add(b.greaterThanOrEqualTo(r.get("publishedAt"),LocalDate.parse(q.get("since")).atStartOfDay(ZoneOffset.UTC).toInstant()));}catch(Exception e){throw bad("Data inválida.");}}
   return b.and(p.toArray(Predicate[]::new));};
  Sort sort="title".equals(q.get("sort"))?Sort.by("title","id"):Sort.by(Sort.Direction.DESC,"publishedAt","id");if("asc".equals(q.get("sort"))||"desc".equals(q.get("sort")))sort=Sort.by("asc".equals(q.get("sort"))?Sort.Direction.ASC:Sort.Direction.DESC,"amount").and(sort);
  var rows=listings.findAll(spec,PageRequest.of(page,size,sort));return new Results(rows.map(this::dto).getContent(),rows.getTotalElements(),rows.getTotalPages());
 }
 private static int number(String s,int fallback,int min,int max){if(s==null)return fallback;try{int n=Integer.parseInt(s);if(n>=min&&n<=max)return n;}catch(NumberFormatException ignored){}throw bad("Paginação inválida.");}
 private static long price(String s){try{long n=Long.parseLong(s);if(n>=0)return n;}catch(NumberFormatException ignored){}throw bad("Preço inválido.");}
 @Transactional(readOnly=true) public Ad get(Long id){gate();return dto(listings.findById(id).filter(MarketService::visible).orElseThrow(MarketService::missing));}
 public List<Ad> mine(String email){return listings.findByOwnerIdOrderByUpdatedAtDesc(user(email).getId()).stream().map(this::dto).toList();}
 public Ad editView(String email,Long id){return dto(owned(email,id));}
 public Ad create(String email,Draft d){var u=user(email);var l=new Listing();l.ownerId=u.getId();apply(l,d,u);return dto(listings.save(l));}
 public Ad update(String email,Long id,Draft d){var l=owned(email,id);if(l.status==REMOVED)throw forbidden();apply(l,d,user(email));return dto(l);}
 public Ad action(String email,Long id,String action,Boolean accepted){var l=owned(email,id);if(l.status==REMOVED)throw forbidden();switch(action==null?"":action){
  case "publish"->{if(Boolean.TRUE.equals(l.moderationHold))throw forbidden();if(l.consentAt==null&&!Boolean.TRUE.equals(accepted))throw bad("Confirme as regras de publicação.");if(Boolean.TRUE.equals(accepted))l.consentAt=Instant.now();if(l.status==COMPLETED)throw bad("Anúncio concluído.");l.status=PUBLISHED;l.publishedAt=Instant.now();l.expiresAt=l.publishedAt.plus(config.expiryDays(days),java.time.temporal.ChronoUnit.DAYS);}
  case "pause"->{if(!visible(l))throw bad("O anúncio não está publicado.");l.status=PAUSED;}
  case "complete"->{l.status=COMPLETED;}
  case "remove"->{l.status=REMOVED;clearPhotos(l);}
  default->throw bad("Ação inválida.");
 }l.updatedAt=Instant.now();return dto(l);}
 private void clearPhotos(Listing l){for(var p:l.photos)if(!l.example)cleanup.removeAfterCommit(p.fullKey,p.thumbKey);l.photos.clear();}
 public Ad upload(String email,Long id,MultipartFile f){var l=owned(email,id);if(l.status==REMOVED||l.example||l.photos.size()>=5)throw bad("Pode adicionar até cinco fotografias.");if(f.getSize()>5*1024*1024)throw bad("Cada imagem deve ter até 5 MB.");var p=processor.process(f);String key=UUID.randomUUID().toString(),full=key+"-full."+p.extension(),thumb=key+"-thumb."+p.extension();cleanup.removeOnRollback(full,thumb);try{storage.put(full,p.full());storage.put(thumb,p.thumb());}catch(IOException e){throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR,"Não foi possível guardar a fotografia.",e);}l.photos.add(new Listing.Photo(key,full,thumb,p.contentType()));return dto(l);}
 public Ad deletePhoto(String email,Long id,String photo){var l=owned(email,id);if(l.example||l.status==REMOVED)throw forbidden();var p=l.photos.stream().filter(x->x.photoId.equals(photo)).findFirst().orElseThrow(MarketService::missing);l.photos.remove(p);cleanup.removeAfterCommit(p.fullKey,p.thumbKey);return dto(l);}
 public Ad order(String email,Long id,List<String> ids){var l=owned(email,id);if(l.example||l.status==REMOVED)throw forbidden();var map=new HashMap<String,Listing.Photo>();l.photos.forEach(p->map.put(p.photoId,p));if(ids==null||ids.size()!=map.size()||!new HashSet<>(ids).equals(map.keySet()))throw bad("Ordem inválida.");l.photos.clear();ids.forEach(i->l.photos.add(map.get(i)));return dto(l);}
 public record Bytes(byte[] data,String contentType){}
 @Transactional(readOnly=true) public Bytes image(String email,Long id,String photo,boolean thumb){gate();var l=listings.findById(id).orElseThrow(MarketService::missing);if(!visible(l)){if(email==null||users.findByEmail(email).filter(u->u.getId().equals(l.ownerId)||u.getRole().canModerate()).isEmpty()||l.status==REMOVED)throw missing();}var p=l.photos.stream().filter(x->x.photoId.equals(photo)).findFirst().orElseThrow(MarketService::missing);if(l.example)throw missing();try{return new Bytes(storage.read(thumb?p.thumbKey:p.fullKey),p.contentType);}catch(IOException e){throw missing();}}
 public List<Ad> saved(String email){return favorites.findByUserId(user(email).getId()).stream().map(f->listings.findById(f.listingId)).flatMap(Optional::stream).filter(MarketService::visible).map(this::dto).toList();}
 public void favorite(String email,Long id,boolean add){var u=user(email);if(add){get(id);if(!favorites.existsByUserIdAndListingId(u.getId(),id))favorites.save(new MarketFavorite(u.getId(),id));}else favorites.deleteByUserIdAndListingId(u.getId(),id);}
 public void report(String email,Long id,String reason){var u=user(email);get(id);if(!reports.existsByUserIdAndListingId(u.getId(),id))reports.save(new MarketReport(u.getId(),id,required(reason,5,500)));}
 public List<Report> reports(String email){admin(email);return reports.findByResolvedFalseOrderByCreatedAtDesc().stream().map(r->new Report(r.id,r.listingId,r.reason,r.createdAt)).toList();}
 public void resolve(String email,Long id,boolean remove){admin(email);var r=reports.findById(id).orElseThrow(MarketService::missing);if(remove){var l=listings.lock(r.listingId).orElseThrow(MarketService::missing);l.status=REMOVED;clearPhotos(l);}r.resolved=true;audit.record("REPORT_RESOLVE","market-report",id.toString(),remove?"Removido":"Arquivado");}
 @org.springframework.scheduling.annotation.Scheduled(fixedDelay=60000) public void expireListings(){if(config.marketEnabled())listings.expire(PUBLISHED,EXPIRED,Instant.now());}
 public void removeUser(Long id){for(var l:listings.findByOwnerIdOrderByUpdatedAtDesc(id)){clearPhotos(l);l.status=REMOVED;l.contactValue="";l.advertiser="Utilizador removido";}favorites.deleteByUserId(id);reports.deleteByUserId(id);}

 public record AdminAd(Long ownerId,Ad ad,boolean moderationHold){}
 @Transactional(readOnly=true) public org.springframework.data.domain.Page<AdminAd> adminListings(String query,String status,String category,String region,Long owner,org.springframework.data.domain.Pageable page){
  access.staff();var spec=(org.springframework.data.jpa.domain.Specification<Listing>)(r,c,b)->{var p=new ArrayList<jakarta.persistence.criteria.Predicate>();if(query!=null&&!query.isBlank())p.add(b.like(b.lower(r.get("title")),"%"+query.toLowerCase(Locale.ROOT)+"%"));if(status!=null&&!status.isBlank()){try{p.add(b.equal(r.get("status"),Listing.Status.valueOf(status)));}catch(IllegalArgumentException e){throw bad("Estado inválido.");}}if(category!=null&&!category.isBlank())p.add(b.equal(r.get("categoryId"),category));if(region!=null&&!region.isBlank())p.add(b.equal(r.get("region"),region));if(owner!=null)p.add(b.equal(r.get("ownerId"),owner));return b.and(p.toArray(jakarta.persistence.criteria.Predicate[]::new));};return listings.findAll(spec,page).map(l->new AdminAd(l.ownerId,dto(l),Boolean.TRUE.equals(l.moderationHold)));
 }
 public void moderate(Long id,String action,String reason){access.staff();var l=listings.lock(id).orElseThrow(MarketService::missing);String before=l.status.name();switch(action){case "suspend"->{if(l.status==REMOVED)throw bad("Anúncio removido.");l.status=PAUSED;l.moderationHold=true;}case "restore"->{if(l.status!=PAUSED||!Boolean.TRUE.equals(l.moderationHold))throw bad("Anúncio não suspenso.");l.moderationHold=false;}case "remove"->{l.status=REMOVED;l.moderationHold=true;clearPhotos(l);}default->throw bad("Ação inválida.");}l.updatedAt=Instant.now();audit.record(action,"market",id.toString(),before+" → "+l.status+": "+com.conectacaboverde.admin.AdminAccess.required(reason,500));}
 public void suspendOwner(Long id){for(var l:listings.findByOwnerIdOrderByUpdatedAtDesc(id)){if(l.status==PUBLISHED)l.status=PAUSED;}}
 public long ownerCount(Long id){return listings.countByOwnerId(id);}
 public long pendingReports(){return reports.countByResolvedFalse();}
}
