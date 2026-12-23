package com.conectacaboverde.admin;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
@Service
public class PlatformConfig {
 public static final List<String> MODULES=List.of("negocios","mercado","atividades","experiencias","escola-digital","comunidade","eventos","diaspora","mapa","pesquisa");
 private static final Set<String> FUTURE=Set.of("experiencias","escola-digital","comunidade","eventos");
 private static final List<String> SETTINGS=List.of("platformName","supportEmail","expiryDays","registration","bannerTitle","bannerText","bannerImage","bannerLink","announcement");
 private final PlatformSettingRepository repo;private final AdminAccess access;private final AuditService audit;
 private final String mercadoDefault,activitiesDefault;private final Set<String> locked;
 public PlatformConfig(PlatformSettingRepository repo,AdminAccess access,AuditService audit,@Value("${conecta.mercado.mode:preview}") String mercadoDefault,@Value("${conecta.activities.mode:hidden}") String activitiesDefault,@Value("${conecta.modules.emergency-hidden:}") String locks){this.repo=repo;this.access=access;this.audit=audit;this.mercadoDefault=mercadoDefault;this.activitiesDefault=activitiesDefault;this.locked=Set.copyOf(Arrays.asList(locks.split(",")));}
 public String value(String key,String fallback){return repo.findById(key).map(s->s.settingValue).orElse(fallback);}
 private void save(String key,String value){repo.save(new PlatformSetting(key,value));}
 public String mode(String id,String fallback){if(locked.contains(id))return "hidden";return value("module."+id,fallback);}
 public boolean marketEnabled(){return "functional".equals(mode("mercado",mercadoDefault));}
 public boolean activitiesEnabled(){return "functional".equals(mode("atividades",activitiesDefault));}
 public boolean businessEnabled(){return !"hidden".equals(mode("negocios","functional"));}
 public int expiryDays(int fallback){return Integer.parseInt(value("expiryDays",String.valueOf(fallback)));}
 public record PublicConfig(Map<String,String> modules,Map<String,String> content){}
 @Transactional(readOnly=true) public PublicConfig publicConfig(){var modules=new LinkedHashMap<String,String>();for(String id:MODULES){String mode=mode(id,id.equals("atividades")?activitiesDefault:"");if(!mode.isBlank())modules.put(id,mode);}var content=new TreeMap<String,String>();for(String key:SETTINGS){if(key.equals("supportEmail")||key.equals("expiryDays"))continue;String v=value(key,"");if(!v.isBlank())content.put(key,v);}return new PublicConfig(modules,content);}
 public record Module(String id,String mode,boolean implemented,boolean locked){}
 @Transactional(readOnly=true) public List<Module> modules(){access.superAdmin();return MODULES.stream().map(id->new Module(id,mode(id,id.equals("mercado")?mercadoDefault:id.equals("atividades")?activitiesDefault:FUTURE.contains(id)?"hidden":"functional"),!FUTURE.contains(id),locked.contains(id))).toList();}
 @Transactional public void setMode(String id,String mode){access.superAdmin();if(!MODULES.contains(id)||mode==null||!Set.of("hidden","preview","functional").contains(mode)||FUTURE.contains(id)&&mode.equals("functional")||!FUTURE.contains(id)&&!id.equals("mercado")&&mode.equals("preview")||locked.contains(id))throw AdminAccess.bad("Estado de módulo inválido ou bloqueado.");String old=value("module."+id,"predefinição");save("module."+id,mode);audit.record("MODULE","module",id,old+" → "+mode);}
 @Transactional(readOnly=true) public Map<String,String> settings(){access.superAdmin();var m=new LinkedHashMap<String,String>();for(String k:SETTINGS)m.put(k,value(k,switch(k){case "platformName"->"Conecta Cabo Verde";case "expiryDays"->"60";case "registration"->"true";default->"";}));return m;}
 @Transactional public void update(String key,String raw){access.superAdmin();if(!SETTINGS.contains(key)||key.equals("bannerImage"))throw AdminAccess.bad("Configuração inválida.");String v=AdminAccess.optional(raw, key.equals("bannerText")||key.equals("announcement")?1000:200);
  switch(key){case "expiryDays"->{try{int n=Integer.parseInt(v);if(n<1||n>365)throw new NumberFormatException();}catch(NumberFormatException e){throw AdminAccess.bad("Validade entre 1 e 365 dias.");}}
   case "registration"->{if(!Set.of("true","false").contains(v))throw AdminAccess.bad("Estado inválido.");}
   case "supportEmail"->{if(!v.isBlank()&&!v.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+"))throw AdminAccess.bad("E-mail inválido.");}
   case "platformName"->{AdminAccess.required(v,100);}
   case "bannerLink"->{if(!v.isBlank()&&!Set.of("/negocios","/mercado","/pesquisa","/register","/mapa").contains(v))throw AdminAccess.bad("Escolha uma ligação interna válida.");}}
  save(key,v);audit.record("SETTING","setting",key,"Configuração atualizada");
 }
}
