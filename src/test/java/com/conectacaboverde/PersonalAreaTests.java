package com.conectacaboverde;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;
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
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties="spring.datasource.url=jdbc:h2:mem:personal-tests;MODE=PostgreSQL;DB_CLOSE_DELAY=-1")
@ActiveProfiles("demo")
@AutoConfigureMockMvc
class PersonalAreaTests {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @TempDir static Path media;
    @DynamicPropertySource static void properties(DynamicPropertyRegistry registry) {
        registry.add("conecta.media.directory", () -> media.toString());
    }
    private String account(String email) throws Exception {
        mvc.perform(post("/api/users").contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(
            Map.of("fullName","Maria", "email",email,"password","Personal123!"))))
            .andExpect(status().isOk()).andExpect(jsonPath("$.role").value("USER"));
        return login(email,"Personal123!");
    }
    private String login(String email,String password) throws Exception {
        return "Bearer "+json.readTree(mvc.perform(post("/api/users/login").contentType(MediaType.APPLICATION_JSON)
            .content(json.writeValueAsString(Map.of("email",email,"password",password))))
            .andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).get("token").asText();
    }
    private JsonNode me(String token) throws Exception {
        return json.readTree(mvc.perform(get("/api/me").header("Authorization",token)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
    }
    @Test void personalIdentityAndPrivateProfile() throws Exception {
        mvc.perform(get("/api/me")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/me/avatar")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/users").contentType(MediaType.APPLICATION_JSON).content(
            """
            {"fullName":"Administrator","email":"fake-admin@example.test","password":"Personal123!","role":"ADMIN"}
            """)).andExpect(status().isBadRequest());
        String alice=account("profile-a@example.test"), bob=account("profile-b@example.test");
        assertEquals(0,me(alice).get("businessCount").asInt());
        mvc.perform(get("/api/users/"+me(alice).get("id").asLong()).header("Authorization",bob)).andExpect(status().isForbidden());
        mvc.perform(put("/api/me").header("Authorization",alice).contentType(MediaType.APPLICATION_JSON).content(
            """
            {"fullName":"Maria Silva","biography":"Privado","country":"US","region":"US-MA","city":"US-MA:quincy","phone":"+238 900 00 00","role":"ADMIN"}
            """)).andExpect(status().isOk()).andExpect(jsonPath("$.role").value("USER"));
        assertEquals("Privado",me(alice).get("biography").asText());
        assertTrue(me(bob).get("biography").isNull());
        mvc.perform(put("/api/me").header("Authorization",alice).contentType(MediaType.APPLICATION_JSON).content(
            """
            {"fullName":"Maria","country":"CV","region":"sal","city":"praia"}
            """)).andExpect(status().isBadRequest());
        mvc.perform(put("/api/me").header("Authorization",alice).contentType(MediaType.APPLICATION_JSON).content(
            """
            {"fullName":"Maria","country":"US","region":"PT-aml"}
            """)).andExpect(status().isBadRequest());
        assertEquals("Maria Silva",me(alice).get("fullName").asText());
        mvc.perform(multipart("/api/me/avatar").file(new MockMultipartFile("file","fake.png","image/png",new byte[]{1,2,3})).header("Authorization",alice))
            .andExpect(status().isBadRequest());
        byte[] photo;
        try(var in=getClass().getResourceAsStream("/demo/providers/bolos.jpg")) { photo=in.readAllBytes(); }
        for(int i=0;i<2;i++)mvc.perform(multipart("/api/me/avatar").file(new MockMultipartFile("file","avatar.jpg","image/jpeg",photo)).header("Authorization",alice))
            .andExpect(status().isOk()).andExpect(jsonPath("$.hasAvatar").value(true));
        mvc.perform(get("/api/me/avatar").header("Authorization",alice)).andExpect(status().isOk()).andExpect(header().string("Cache-Control","no-store"));
        mvc.perform(get("/api/me/avatar").header("Authorization",bob)).andExpect(status().isNotFound());
        mvc.perform(delete("/api/me/avatar").header("Authorization",alice)).andExpect(status().isOk()).andExpect(jsonPath("$.hasAvatar").value(false));
        mvc.perform(get("/api/me/avatar").header("Authorization",alice)).andExpect(status().isNotFound());
    }

    @Test void favoritesFollowPublicationAndOwnership() throws Exception {
        String owner=account("fav-owner@example.test"), viewer=account("fav-viewer@example.test");
        String admin=login("demo.admin@example.test","DemoAdmin123!");
        var request=Map.of("name","Negócio pessoal","description","Teste","phone","000",
            "categoryId","food-drink","subcategoryId","cafes-bakeries","islandId","santiago","municipalityId","praia");
        long id=json.readTree(mvc.perform(post("/api/businesses").header("Authorization",owner).contentType(MediaType.APPLICATION_JSON)
            .content(json.writeValueAsString(request))).andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).get("id").asLong();
        assertEquals(1,me(owner).get("businessCount").asInt());
        String favorite="/api/me/favorites/businesses/"+id;
        mvc.perform(put(favorite).header("Authorization",viewer)).andExpect(status().isNotFound());
        mvc.perform(put("/api/businesses/"+id+"/approve").header("Authorization",viewer)).andExpect(status().isForbidden());
        mvc.perform(put("/api/businesses/"+id+"/approve").header("Authorization",admin)).andExpect(status().isOk());
        for(int i=0;i<2;i++)mvc.perform(put(favorite).header("Authorization",viewer)).andExpect(status().isNoContent());
        mvc.perform(get("/api/me/favorites").header("Authorization",viewer)).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
        mvc.perform(get("/api/me/favorites").header("Authorization",owner)).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(delete("/api/businesses/"+id).header("Authorization",viewer)).andExpect(status().isForbidden());
        mvc.perform(delete(favorite).header("Authorization",viewer)).andExpect(status().isNoContent());
        mvc.perform(put(favorite).header("Authorization",viewer)).andExpect(status().isNoContent());
        mvc.perform(put("/api/businesses/"+id+"/reject").header("Authorization",admin)).andExpect(status().isOk());
        mvc.perform(get("/api/me/favorites").header("Authorization",viewer)).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(delete("/api/businesses/"+id).header("Authorization",owner)).andExpect(status().isOk());
        assertEquals(0,me(owner).get("businessCount").asInt());
        mvc.perform(delete(favorite).header("Authorization",viewer)).andExpect(status().isNoContent());
    }
}
