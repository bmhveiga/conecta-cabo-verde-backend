package com.conectacaboverde;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.http.MediaType;
import java.nio.file.Path;
import java.util.Map;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties={"spring.datasource.url=jdbc:h2:mem:market-tests;MODE=PostgreSQL;DB_CLOSE_DELAY=-1","conecta.mercado.mode=functional"})
@ActiveProfiles("demo") @AutoConfigureMockMvc
class MarketTests {
 @Autowired MockMvc mvc; @Autowired ObjectMapper json;
 @TempDir static Path media;
 @DynamicPropertySource static void properties(DynamicPropertyRegistry r){r.add("conecta.media.directory",()->media.toString());}
 String login(String email,String password)throws Exception{return "Bearer "+json.readTree(mvc.perform(post("/api/users/login").contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("email",email,"password",password)))).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).get("token").asText();}
 String account(String email)throws Exception{mvc.perform(post("/api/users").contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("fullName","Maria","email",email,"password","Market123!")))).andExpect(status().isOk());return login(email,"Market123!");}
 String draft="""
 {"title":"Bicicleta azul de teste","description":"Uma bicicleta para passeios pela cidade.","categoryId":"produtos","subcategory":"Desporto","type":"Venda","condition":"Como novo","priceMode":"fixo","amount":12000,"currency":"CVE","country":"CV","region":"santiago","city":"praia","contact":"Telefone","contactValue":"+238 900 0000","attributes":{}}
 """;
 @Test void userLifecycleImagesFavoritesAndModeration()throws Exception{
  String a=account("market-a@example.test"),b=account("market-b@example.test"),admin=login("demo.admin@example.test","DemoAdmin123!");
  mvc.perform(get("/api/mercado/listings")).andExpect(status().isOk()).andExpect(jsonPath("$.total").value(30));
  mvc.perform(post("/api/mercado/mine").contentType(MediaType.APPLICATION_JSON).content(draft)).andExpect(status().isUnauthorized());
  mvc.perform(post("/api/mercado/mine").header("Authorization",a).contentType(MediaType.APPLICATION_JSON).content(draft.replace("\"city\":\"praia\"","\"city\":\"sal\""))).andExpect(status().isBadRequest());
  long id=json.readTree(mvc.perform(post("/api/mercado/mine").header("Authorization",a).contentType(MediaType.APPLICATION_JSON).content(draft)).andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("DRAFT")).andReturn().getResponse().getContentAsString()).get("id").asLong();
  String mine="/api/mercado/mine/"+id, pub="/api/mercado/listings/"+id;
  mvc.perform(get(pub)).andExpect(status().isNotFound());
  mvc.perform(put(mine).header("Authorization",b).contentType(MediaType.APPLICATION_JSON).content(draft)).andExpect(status().isForbidden());
  mvc.perform(multipart(mine+"/images").file(new MockMultipartFile("file","fake.jpg","image/jpeg",new byte[]{1,2,3})).header("Authorization",a)).andExpect(status().isBadRequest());
  byte[] photo;try(var in=getClass().getResourceAsStream("/demo/providers/bolos.jpg")){photo=in.readAllBytes();}
  String image=json.readTree(mvc.perform(multipart(mine+"/images").file(new MockMultipartFile("file","photo.jpg","image/jpeg",photo)).header("Authorization",a)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).get("images").get(0).asText().replace("/api/backend","/api");
  mvc.perform(get(image)).andExpect(status().isNotFound());
  mvc.perform(get(image).header("Authorization",a)).andExpect(status().isOk());
  mvc.perform(put(mine+"/action").header("Authorization",a).contentType(MediaType.APPLICATION_JSON).content("{\"action\":\"publish\",\"accepted\":true}")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PUBLISHED"));
  mvc.perform(get(pub)).andExpect(status().isOk()).andExpect(jsonPath("$.contactValue").value("+238 900 0000"));
  mvc.perform(get(image+"/thumbnail")).andExpect(status().isOk());
  mvc.perform(get("/api/mercado/listings").param("q","Bicicleta azul de teste").param("country","CV").param("region","santiago")).andExpect(status().isOk()).andExpect(jsonPath("$.total").value(1));
  for(int i=0;i<2;i++)mvc.perform(put("/api/mercado/favorites/"+id).header("Authorization",b)).andExpect(status().isNoContent());
  mvc.perform(get("/api/mercado/favorites").header("Authorization",b)).andExpect(jsonPath("$.length()").value(1));
  mvc.perform(put(mine+"/action").header("Authorization",a).contentType(MediaType.APPLICATION_JSON).content("{\"action\":\"pause\"}")).andExpect(status().isOk());
  mvc.perform(get(pub)).andExpect(status().isNotFound());mvc.perform(get("/api/mercado/favorites").header("Authorization",b)).andExpect(jsonPath("$.length()").value(0));
  mvc.perform(put(mine+"/action").header("Authorization",a).contentType(MediaType.APPLICATION_JSON).content("{\"action\":\"publish\",\"accepted\":true}")).andExpect(status().isOk());
  mvc.perform(delete(mine+"/images/"+image.substring(image.lastIndexOf('/')+1)).header("Authorization",a)).andExpect(status().isOk()).andExpect(jsonPath("$.images.length()").value(0));
  mvc.perform(get(image)).andExpect(status().isNotFound());
  mvc.perform(post(pub+"/reports").header("Authorization",b).contentType(MediaType.APPLICATION_JSON).content("{\"reason\":\"Anúncio de teste\"}")).andExpect(status().isNoContent());
  mvc.perform(get("/api/mercado/admin/reports").header("Authorization",b)).andExpect(status().isForbidden());
  long report=json.readTree(mvc.perform(get("/api/mercado/admin/reports").header("Authorization",admin)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).get(0).get("id").asLong();
  mvc.perform(put("/api/mercado/admin/reports/"+report).header("Authorization",admin).contentType(MediaType.APPLICATION_JSON).content("{\"action\":\"remove\"}")).andExpect(status().isNoContent());
  mvc.perform(get(pub)).andExpect(status().isNotFound());
  mvc.perform(put(mine+"/action").header("Authorization",a).contentType(MediaType.APPLICATION_JSON).content("{\"action\":\"publish\",\"accepted\":true}")).andExpect(status().isForbidden());
 }
}
