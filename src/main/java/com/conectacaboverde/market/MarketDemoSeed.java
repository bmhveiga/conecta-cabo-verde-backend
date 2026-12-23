package com.conectacaboverde.market;
import com.conectacaboverde.user.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.util.*;
@Component @Profile("demo") @Order(50)
class MarketDemoSeed implements CommandLineRunner {
 private final ListingRepository listings;private final UserRepository users;private final ObjectMapper mapper;private final boolean enabled;
 MarketDemoSeed(ListingRepository listings,UserRepository users,ObjectMapper mapper,@Value("${conecta.mercado.mode:preview}") String mode){this.listings=listings;this.users=users;this.mapper=mapper;enabled="functional".equals(mode);}
 @Override @Transactional public void run(String... args)throws Exception{
  if(!enabled||listings.existsByExampleTrue())return;
  var owner=users.findByEmail("demo.owner@example.test").orElseThrow();List<List<Object>> rows;
  try(var in=new ClassPathResource("demo/market.json").getInputStream()){rows=mapper.readValue(in,new TypeReference<>(){});}
  int i=0;for(var r:rows){var l=new Listing();l.ownerId=owner.getId();l.example=true;l.title=(String)r.get(1);l.categoryId=(String)r.get(2);l.subcategory=(String)r.get(3);l.type=(String)r.get(4);l.country="CV";l.region=(String)r.get(5);l.city=(String)r.get(6);l.priceMode=(String)r.get(7);l.amount=r.get(8) instanceof Number n&&n.longValue()>0?n.longValue():null;l.condition=(String)r.get(9);l.description=(String)r.get(10);l.currency="CVE";l.advertiser="Anunciante fictício";l.contact="";l.contactValue="";l.status=Listing.Status.PUBLISHED;l.publishedAt=Instant.now().minusSeconds(i++*3600L);l.expiresAt=Instant.now().plusSeconds(60L*86400);
   if(r.size()>11&&r.get(11) instanceof Map<?,?> map)map.forEach((k,v)->l.attributes.put(k.toString(),v.toString()));
   String key=r.get(0).toString();l.photos.add(new Listing.Photo(key,"","",""));if(List.of("carro","apartamento").contains(key))for(int j=2;j<=3;j++)l.photos.add(new Listing.Photo(key+"-"+j,"","",""));l.searchText=MarketService.normalize(String.join(" ",l.title,l.description,l.categoryId,l.subcategory,l.type,l.region,l.city));l.consentAt=Instant.now();listings.save(l);
  }
 }
}
