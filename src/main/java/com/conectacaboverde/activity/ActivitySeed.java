package com.conectacaboverde.activity;
import com.conectacaboverde.user.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.core.env.Environment;
import java.time.*;
import java.util.*;

@Component @Order(110)
class ActivitySeed implements CommandLineRunner {
 private final ActivityCategoryRepository categories;private final ActivityRepository repo;private final UserRepository users;private final Environment env;
 ActivitySeed(ActivityCategoryRepository categories,ActivityRepository repo,UserRepository users,Environment env){this.categories=categories;this.repo=repo;this.users=users;this.env=env;}
 @Override @Transactional public void run(String... args){
  String[][] taxonomy={{"danca","Dança","Kizomba","Salsa","Funaná","Dança contemporânea"},{"fitness","Desporto e fitness","Pilates","Yoga","Treino funcional","Natação","Futebol"},{"artes-marciais","Artes marciais","Capoeira","Boxe","Karaté","Judo"},{"educacao","Educação","Matemática","Inglês","Português","Explicações"},{"musica","Música","Guitarra","Canto","Percussão","Piano"},{"arte","Arte e criatividade","Pintura","Costura","Cerâmica","Fotografia"},{"natureza","Natureza e atividades ao ar livre","Surf","Caminhada","Ciclismo","Mergulho"},{"culinaria","Culinária","Cozinha","Pastelaria","Confeitaria"},{"bem-estar","Bem-estar","Meditação","Relaxamento"},{"tecnologia","Tecnologia","Informática","Programação"},{"formacao","Formação profissional","Empreendedorismo","Ofícios"},{"desenvolvimento","Desenvolvimento pessoal","Comunicação"},{"infantil","Atividades infantis","Arte infantil"},{"seniores","Atividades para seniores","Atividade física"},{"outros","Outras atividades","Outras"}};
  for(var c:taxonomy)if(!categories.existsById(c[0]))categories.save(new ActivityCategory(c[0],c[1],Arrays.asList(c).subList(2,c.length)));
  if(!env.matchesProfiles("demo")||repo.existsByExampleTrue())return;
  var owner=users.findByEmail("demo.owner@example.test").orElseThrow();
  String[][] examples={
   {"Pilates ao fim do dia","fitness","Pilates","santiago","praia","eventos/praia"},
   {"Capoeira para iniciantes","artes-marciais","Capoeira","sao-vicente","sao-vicente","experiencias/capoeira"},
   {"Surf para principiantes","natureza","Surf","sal","sal","eventos/praia"},
   {"Explicações de matemática","educacao","Matemática","santiago","santa-catarina","escola-digital/informatica"},
   {"Guitarra tradicional","musica","Guitarra","fogo","sao-filipe","experiencias/musica"},
   {"Kizomba em grupo","danca","Kizomba","santiago","praia","eventos/festival"},
   {"Pintura criativa","arte","Pintura","boa-vista","boa-vista","experiencias/pintura"},
   {"Inglês para adultos","educacao","Inglês","santiago","praia","escola-digital/ingles"},
   {"Yoga ao nascer do sol","fitness","Yoga","santo-antao","porto-novo","eventos/praia"},
   {"Treino funcional","fitness","Treino funcional","sal","sal","eventos/futebol"},
   {"Culinária cabo-verdiana","culinaria","Cozinha","sao-vicente","sao-vicente","experiencias/cachupa"},
   {"Introdução à fotografia","arte","Fotografia","US-MA","US-MA:boston","escola-digital/fotografia"},
   {"Salsa social","danca","Salsa","sao-vicente","sao-vicente","eventos/festival"},
   {"Funaná para todos","danca","Funaná","santiago","praia","eventos/morna"},
   {"Boxe técnico","artes-marciais","Boxe","santiago","praia","experiencias/capoeira"},
   {"Canto e morna","musica","Canto","sao-vicente","sao-vicente","eventos/morna"},
   {"Percussão cabo-verdiana","musica","Percussão","santiago","praia","experiencias/musica"},
   {"Costura criativa","arte","Costura","fogo","sao-filipe","escola-digital/costura"},
   {"Informática básica","tecnologia","Informática","santiago","praia","escola-digital/informatica"},
   {"Programação para jovens","tecnologia","Programação","sao-vicente","sao-vicente","eventos/tecnologia"},
   {"Conversação em português","educacao","Português","sal","sal","escola-digital/ingles"},
   {"Pastelaria caseira","culinaria","Pastelaria","santiago","praia","escola-digital/culinaria"},
   {"Caminhada em grupo","natureza","Caminhada","santo-antao","porto-novo","experiencias/fogo"},
   {"Ciclismo ao sábado","natureza","Ciclismo","santiago","praia","mercado/bicicleta"},
   {"Natação em grupo","fitness","Natação","boa-vista","boa-vista","eventos/praia"},
   {"Futebol juvenil","fitness","Futebol","santiago","praia","eventos/futebol"},
   {"Arte para crianças","infantil","Arte infantil","santiago","praia","experiencias/pintura"},
   {"Oficina de empreendedorismo","formacao","Empreendedorismo","sao-vicente","sao-vicente","escola-digital/negocio"},
   {"Comunicação em público","desenvolvimento","Comunicação","santiago","praia","eventos/networking"},
   {"Guitarra em Boston","musica","Guitarra","US-MA","US-MA:boston","experiencias/musica"}
  };
  int i=0;for(var e:examples){var a=new Activity();a.ownerId=owner.getId();a.example=true;a.title=e[0];a.categoryId=e[1];a.subcategory=e[2];a.instructor="Instrutor de demonstração "+(i+1);a.summary="Aulas regulares para aprender e praticar em grupo.";a.description="Atividade fictícia criada para demonstrar a descoberta de horários. Não representa uma oferta real.";a.country=e[3].startsWith("US-")?"US":"CV";a.region=e[3];a.city=e[4];a.zone=a.country.equals("CV")?"Atlantic/Cape_Verde":"America/New_York";a.currency=a.country.equals("CV")?"CVE":"USD";a.locality="";a.format=i%9==0?"Híbrido":"Presencial";a.groupType="Em grupo";a.level="Todos";a.audience="";a.language="Português";a.materials="";a.instructions="";a.priceMode=i%5==0?"gratis":"mensal";a.amount=a.priceMode.equals("gratis")?null:a.country.equals("CV")?2500L:45L;a.status=Activity.Status.PUBLISHED;a.publishedAt=Instant.now();a.sampleImage="/images/previews/"+e[5]+".jpg";a.searchText=java.text.Normalizer.normalize(String.join(" ",a.title,a.subcategory,a.region,a.city),java.text.Normalizer.Form.NFD).replaceAll("\\p{M}+","").toLowerCase(Locale.ROOT);
   int day=i%7+1;int hour=7+i%13;a.rules.add(new Activity.Rule(new ActivityDTO.Rule("r1",day,LocalTime.of(hour,0),LocalTime.of(hour+1,0),null,null,15,false)));if(i%2==0)a.rules.add(new Activity.Rule(new ActivityDTO.Rule("r2",(day+1)%7+1,LocalTime.of(hour,0),LocalTime.of(hour+1,0),null,null,15,false)));repo.save(a);i++;}
 }
}
