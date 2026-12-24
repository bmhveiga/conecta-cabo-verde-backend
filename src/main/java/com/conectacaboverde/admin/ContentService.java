package com.conectacaboverde.admin;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import com.conectacaboverde.media.*;
import java.io.IOException;
import java.time.Instant;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
@Service @Transactional
public class ContentService {
 private final AdminAccess access;private final AuditService audit;private final FeaturedRepository featured;private final PlatformSettingRepository settings;private final MediaStorage storage;private final ImageProcessor processor;private final MediaCleanup cleanup;private final JdbcTemplate jdbc;
 public ContentService(AdminAccess access,AuditService audit,FeaturedRepository featured,PlatformSettingRepository settings,MediaStorage storage,ImageProcessor processor,MediaCleanup cleanup,JdbcTemplate jdbc){this.access=access;this.audit=audit;this.featured=featured;this.settings=settings;this.storage=storage;this.processor=processor;this.cleanup=cleanup;this.jdbc=jdbc;}
 public record Feature(Long id,String type,Long itemId,int position,Instant startsAt,Instant endsAt){}
 private Feature dto(FeaturedItem f){return new Feature(f.id,f.itemType,f.itemId,f.position,f.startsAt,f.endsAt);}
 @Transactional(readOnly=true) public List<Feature> all(){access.admin();return featured.findAllByOrderByPositionAscIdAsc().stream().map(this::dto).toList();}
 @Transactional(readOnly=true) public List<Feature> active(){Instant now=Instant.now();return featured.findAllByOrderByPositionAscIdAsc().stream().filter(f->(f.startsAt==null||!f.startsAt.isAfter(now))&&(f.endsAt==null||f.endsAt.isAfter(now))).map(this::dto).toList();}
 public Feature save(Feature r){access.admin();if(r.type()==null||!Set.of("business","market","activity").contains(r.type())||r.itemId()==null||r.position()<0||r.position()>10000||r.startsAt()!=null&&r.endsAt()!=null&&!r.startsAt().isBefore(r.endsAt()))throw AdminAccess.bad("Destaque inválido.");String table=r.type().equals("business")?"businesses":r.type().equals("activity")?"activities":"market_listings";if(jdbc.queryForObject("select count(*) from "+table+" where id=?",Long.class,r.itemId())==0)throw AdminAccess.missing();var f=featured.findByItemTypeAndItemId(r.type(),r.itemId()).orElseGet(FeaturedItem::new);f.itemType=r.type();f.itemId=r.itemId();f.position=r.position();f.startsAt=r.startsAt();f.endsAt=r.endsAt();featured.save(f);audit.record("FEATURE","content",f.id.toString(),r.type()+" "+r.itemId());return dto(f);}
 public void delete(Long id){access.admin();featured.delete(featured.findById(id).orElseThrow(AdminAccess::missing));audit.record("DELETE","feature",id.toString(),"Destaque removido");}
 public void banner(MultipartFile file){access.superAdmin();var p=processor.process(file);String key=UUID.randomUUID()+"-full."+p.extension();cleanup.removeOnRollback(key);try{storage.put(key,p.full());}catch(IOException e){throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.INTERNAL_SERVER_ERROR,"Não foi possível guardar a imagem.");}settings.findById("bannerImageKey").ifPresent(s->cleanup.removeAfterCommit(s.settingValue));settings.save(new PlatformSetting("bannerImageKey",key));settings.save(new PlatformSetting("bannerImage","/api/backend/platform/banner"));audit.record("BANNER","content","banner","Imagem atualizada");}
 public record Banner(byte[] bytes,String type){}
 @Transactional(readOnly=true) public Banner banner(){String key=settings.findById("bannerImageKey").map(s->s.settingValue).orElseThrow(AdminAccess::missing);try{return new Banner(storage.read(key),key.endsWith(".png")?"image/png":"image/jpeg");}catch(IOException e){throw AdminAccess.missing();}}
}
