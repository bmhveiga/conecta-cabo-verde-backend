package com.conectacaboverde.admin;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.Set;
@Service
public class DiscoveryAnalytics {
 private final DiscoveryRepository repo;
 public DiscoveryAnalytics(DiscoveryRepository repo){this.repo=repo;}
 public record Event(String type,String key){}
 @Transactional public synchronized void record(Event e){if(e==null||e.type()==null||!Set.of("SEARCH","EMPTY","BUSINESS","MARKET","ACTIVITY").contains(e.type()))return;String key=e.key()==null?"":e.key().trim().toLowerCase(java.util.Locale.ROOT);if(key.length()>80||key.isBlank()||key.contains("@")||key.matches(".*[0-9]{5,}.*")||!key.matches("[\\p{L}\\p{N} .'-]+"))return;
  // For searches retain only approved category terms, avoiding arbitrary personal search text.
  if(Set.of("SEARCH","EMPTY").contains(e.type())&&!Set.of("negocios","mercado","produtos","servicos","emprego","imobiliario","veiculos","outros","eletricista","canalizador","bolos","artesanato","costura","limpeza","explicacoes","bicicleta","moveis","telefones").contains(key))key="outros";
  if (Set.of("BUSINESS","MARKET","ACTIVITY").contains(e.type())) key="visualizacao";
  var day=LocalDate.now();var existing=repo.findByMetricDayAndMetricTypeAndMetricKey(day,e.type(),key);if(existing.isPresent()){var r=existing.get();r.metricCount++;return;}if(repo.countByMetricDay(day)>=1000)return;var r=new DiscoveryMetric();r.metricDay=day;r.metricType=e.type();r.metricKey=key;repo.save(r);}
 @org.springframework.scheduling.annotation.Scheduled(cron="0 0 3 * * *") @Transactional public void cleanup(){repo.deleteByMetricDayBefore(LocalDate.now().minusDays(90));}
}
