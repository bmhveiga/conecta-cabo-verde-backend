package com.conectacaboverde;
import com.conectacaboverde.activity.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.http.MediaType;
import java.time.*;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@SpringBootTest(properties={"spring.datasource.url=jdbc:h2:mem:activity-tests;MODE=PostgreSQL;DB_CLOSE_DELAY=-1","conecta.activities.mode=functional"})
@ActiveProfiles("demo") @AutoConfigureMockMvc
class ActivityTests {
 @Autowired MockMvc mvc; @Autowired ObjectMapper json;
 String login(String email,String password)throws Exception{return "Bearer "+json.readTree(mvc.perform(post("/api/users/login").contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("email",email,"password",password)))).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).get("token").asText();}
 String account(String email)throws Exception{mvc.perform(post("/api/users").contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("fullName","Maria","email",email,"password","Activity123!")))).andExpect(status().isOk());return login(email,"Activity123!");}
 @Test void recurrenceExceptionsAndBounds(){
  var r=new ActivityDTO.Rule("r1",1,LocalTime.of(9,0),LocalTime.of(10,0),null,null,null,false);
  var start=LocalDate.of(2027,1,4);var ex=List.of(new ActivityDTO.ExceptionDate("r1",start,true,null,null),new ActivityDTO.ExceptionDate("r1",start.plusWeeks(1),false,LocalTime.of(12,0),LocalTime.of(13,0)));
  Recurrence.validate(List.of(r),ex);var sessions=Recurrence.expand(List.of(r),ex,ZoneId.of("Atlantic/Cape_Verde"),start,start.plusWeeks(2));assertEquals(2,sessions.size());assertEquals(Instant.parse("2027-01-11T13:00:00Z"),sessions.getFirst().startsAt());
  assertThrows(RuntimeException.class,()->Recurrence.expand(List.of(r),ex,ZoneId.of("Atlantic/Cape_Verde"),start,start.plusDays(32)));
 }
 @Test void ordinaryUserPublishesWithModeration()throws Exception{
  String a=account("activity-a@example.test"),b=account("activity-b@example.test"),admin=login("demo.admin@example.test","DemoAdmin123!");
  String draft="""
  {"title":"Pilates teste verificável","description":"Sessões de teste de pilates.","categoryId":"fitness","subcategory":"Pilates","instructor":"Maria","level":"Todos","language":"Português","format":"Presencial","groupType":"Em grupo","priceMode":"gratis","currency":"CVE","country":"CV","region":"santiago","city":"praia","zone":"Atlantic/Cape_Verde","contacts":{"Telefone":"+238 900 0000"},"rules":[{"id":"r1","weekday":1,"startTime":"09:00","endTime":"10:00","paused":false}],"exceptions":[]}
  """;
  mvc.perform(get("/api/atividades/listings")).andExpect(status().isOk()).andExpect(jsonPath("$.total").value(30));
  mvc.perform(post("/api/atividades/mine").header("Authorization",a).contentType(MediaType.APPLICATION_JSON).content(draft.replace("10:00","08:00"))).andExpect(status().isBadRequest());
  long id=json.readTree(mvc.perform(post("/api/atividades/mine").header("Authorization",a).contentType(MediaType.APPLICATION_JSON).content(draft)).andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("DRAFT")).andReturn().getResponse().getContentAsString()).get("id").asLong();
  String mine="/api/atividades/mine/"+id,pub="/api/atividades/listings/"+id;
  mvc.perform(get(pub)).andExpect(status().isNotFound());
  mvc.perform(put(mine).header("Authorization",b).contentType(MediaType.APPLICATION_JSON).content(draft)).andExpect(status().isForbidden());
  mvc.perform(put(mine+"/action").header("Authorization",a).contentType(MediaType.APPLICATION_JSON).content("{\"action\":\"publish\"}")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PENDING"));
  mvc.perform(get(pub)).andExpect(status().isNotFound());
  mvc.perform(put("/api/admin/activities/"+id+"/status").header("Authorization",admin).contentType(MediaType.APPLICATION_JSON).content("{\"action\":\"approve\",\"reason\":\"Teste\"}")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PUBLISHED"));
  mvc.perform(get(pub)).andExpect(status().isOk()).andExpect(jsonPath("$.data.instructor").value("Maria"));
  mvc.perform(get("/api/atividades/listings").param("q","pilates teste verificavel").param("weekday","1")).andExpect(jsonPath("$.total").value(1));
  mvc.perform(put("/api/atividades/favorites/"+id).header("Authorization",b)).andExpect(status().isNoContent());
  mvc.perform(get("/api/atividades/favorites").header("Authorization",b)).andExpect(jsonPath("$.length()").value(1));
  mvc.perform(post(pub+"/reports").header("Authorization",b).contentType(MediaType.APPLICATION_JSON).content("{\"reason\":\"Teste de denúncia\"}")).andExpect(status().isNoContent());
  mvc.perform(get("/api/admin/activities/reports").header("Authorization",b)).andExpect(status().isForbidden());
  var flexible=(com.fasterxml.jackson.databind.node.ObjectNode)json.readTree(draft);
  flexible.put("priceMode","nao-indicado");flexible.putArray("rules");
  mvc.perform(put(mine).header("Authorization",a).contentType(MediaType.APPLICATION_JSON).content(flexible.toString())).andExpect(status().isOk()).andExpect(jsonPath("$.sessions").isEmpty()).andExpect(jsonPath("$.data.priceMode").value("nao-indicado"));
  mvc.perform(put("/api/admin/activities/"+id+"/status").header("Authorization",admin).contentType(MediaType.APPLICATION_JSON).content("{\"action\":\"approve\",\"reason\":\"Teste flexível\"}")).andExpect(status().isOk());
  mvc.perform(get("/api/atividades/listings").param("q","pilates teste verificavel")).andExpect(jsonPath("$.total").value(1));
  mvc.perform(get("/api/atividades/listings").param("q","pilates teste verificavel").param("weekday","1")).andExpect(jsonPath("$.total").value(0));
  mvc.perform(put(mine+"/action").header("Authorization",a).contentType(MediaType.APPLICATION_JSON).content("{\"action\":\"pause\"}")).andExpect(status().isOk());
  mvc.perform(get(pub)).andExpect(status().isNotFound());
  String ceo=login("demo.super@example.test","DemoSuper123!");
  mvc.perform(put("/api/admin/modules/atividades").header("Authorization",ceo).contentType(MediaType.APPLICATION_JSON).content("{\"value\":\"hidden\"}")).andExpect(status().isOk());
  mvc.perform(get("/api/atividades/listings")).andExpect(status().isNotFound());
  mvc.perform(get("/api/admin/activities").header("Authorization",admin)).andExpect(status().isOk());
 }
}
