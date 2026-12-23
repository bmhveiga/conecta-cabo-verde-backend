package com.conectacaboverde;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.http.MediaType;
import java.nio.file.Path;
import java.util.Map;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties={"spring.datasource.url=jdbc:h2:mem:admin-tests;MODE=PostgreSQL;DB_CLOSE_DELAY=-1","conecta.mercado.mode=functional"})
@ActiveProfiles("demo") @AutoConfigureMockMvc
class AdminTests {
 @Autowired MockMvc mvc; @Autowired ObjectMapper json;
 @TempDir static Path media;
 @DynamicPropertySource static void properties(DynamicPropertyRegistry r){r.add("conecta.media.directory",()->media.toString());}
 String login(String email,String password)throws Exception{return "Bearer "+json.readTree(mvc.perform(post("/api/users/login").contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("email",email,"password",password)))).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).get("token").asText();}
 @Test void permissionsModuleControlAndPrivateSupport()throws Exception{
  String ceo=login("demo.super@example.test","DemoSuper123!"),admin=login("demo.admin@example.test","DemoAdmin123!");
  String email="admin-test@example.test",password="TestAdmin123!";
  mvc.perform(post("/api/users").contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("fullName","Teste","email",email,"password",password)))).andExpect(status().isOk());
  String user=login(email,password);
  mvc.perform(get("/api/admin/dashboard")).andExpect(status().isUnauthorized());
  mvc.perform(get("/api/admin/dashboard").header("Authorization",user)).andExpect(status().isForbidden());
  mvc.perform(get("/api/admin/dashboard").header("Authorization",ceo)).andExpect(status().isOk()).andExpect(jsonPath("$.counts.users").isNumber());
  mvc.perform(get("/api/admin/expenses").header("Authorization",admin)).andExpect(status().isForbidden());
  mvc.perform(put("/api/admin/modules/mercado").header("Authorization",ceo).contentType(MediaType.APPLICATION_JSON).content("{\"value\":\"hidden\"}")).andExpect(status().isOk());
  mvc.perform(get("/api/platform/public")).andExpect(jsonPath("$.modules.mercado").value("hidden"));
  mvc.perform(get("/api/mercado/listings")).andExpect(status().isNotFound());
  mvc.perform(put("/api/admin/modules/mercado").header("Authorization",ceo).contentType(MediaType.APPLICATION_JSON).content("{\"value\":\"functional\"}")).andExpect(status().isOk());
  long id=json.readTree(mvc.perform(post("/api/platform/support").header("Authorization",user).contentType(MediaType.APPLICATION_JSON).content("{\"subject\":\"Ajuda\",\"category\":\"Conta\",\"description\":\"Pedido de teste\"}")).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).get("id").asLong();
  mvc.perform(post("/api/admin/support/"+id+"/reply").header("Authorization",admin).contentType(MediaType.APPLICATION_JSON).content("{\"message\":\"Nota privada\",\"internal\":true}")).andExpect(status().isOk());
  mvc.perform(get("/api/platform/support/"+id).header("Authorization",user)).andExpect(status().isOk()).andExpect(jsonPath("$.messages.length()").value(0));
  long userId=json.readTree(mvc.perform(get("/api/me").header("Authorization",user)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).get("id").asLong();
  mvc.perform(put("/api/admin/users/"+userId+"/role").header("Authorization",admin).contentType(MediaType.APPLICATION_JSON).content("{\"role\":\"MODERATOR\",\"reason\":\"Teste\"}")).andExpect(status().isForbidden());
  mvc.perform(put("/api/admin/users/"+userId+"/role").header("Authorization",ceo).contentType(MediaType.APPLICATION_JSON).content("{\"role\":\"MODERATOR\",\"reason\":\"Teste\"}")).andExpect(status().isOk());
  mvc.perform(get("/api/admin/identity").header("Authorization",user)).andExpect(status().isOk()).andExpect(jsonPath("$.role").value("MODERATOR"));
  mvc.perform(get("/api/admin/users").header("Authorization",user)).andExpect(status().isForbidden());
  mvc.perform(put("/api/admin/users/"+userId+"/status").header("Authorization",ceo).contentType(MediaType.APPLICATION_JSON).content("{\"action\":\"suspend\",\"reason\":\"Teste\"}")).andExpect(status().isOk());
  mvc.perform(get("/api/admin/identity").header("Authorization",user)).andExpect(status().isUnauthorized());
  mvc.perform(get("/api/admin/audit").header("Authorization",ceo)).andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").isNumber());
 }
}
