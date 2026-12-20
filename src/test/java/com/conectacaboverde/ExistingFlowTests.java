package com.conectacaboverde;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:conecta-flow-test;MODE=PostgreSQL;DB_CLOSE_DELAY=-1")
@ActiveProfiles("demo")
@AutoConfigureMockMvc
class ExistingFlowTests {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    private String login(String email, String password) throws Exception {
        String body = mvc.perform(post("/api/users/login").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("email", email, "password", password))))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return "Bearer " + json.readTree(body).get("token").asText();
    }

    @Test
    void originalBusinessAndUserFlow() throws Exception {
        String email = "flow.owner@example.test";
        String password = "FlowOwner123!";
        String userBody = mvc.perform(post("/api/users").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("fullName", "Flow Owner", "email", email,
                        "password", password, "role", "BUSINESS_OWNER"))))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        long userId = json.readTree(userBody).get("id").asLong();
        String owner = login(email, password);
        String admin = login("demo.admin@example.test", "DemoAdmin123!");
        String business = json.writeValueAsString(Map.of("name", "Flow Test Listing", "description", "Test",
                "phone", "000", "email", "flow.listing@example.test", "address", "Praia"));
        String submitted = mvc.perform(post("/api/businesses").header("Authorization", owner)
                .contentType(MediaType.APPLICATION_JSON).content(business))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn().getResponse().getContentAsString();
        long id = json.readTree(submitted).get("id").asLong();
        mvc.perform(get("/api/businesses/my").header("Authorization", owner)).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(id));
        mvc.perform(get("/api/businesses")).andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + id + ")]").isEmpty());
        mvc.perform(put("/api/businesses/" + id + "/approve").header("Authorization", owner))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/businesses/pending").header("Authorization", admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$[?(@.id == " + id + ")]").isNotEmpty());
        mvc.perform(put("/api/businesses/" + id + "/approve").header("Authorization", admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("APPROVED"));
        mvc.perform(get("/api/businesses")).andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + id + ")]").isNotEmpty());
        mvc.perform(put("/api/businesses/" + id).header("Authorization", owner)
                .contentType(MediaType.APPLICATION_JSON).content(business.replace("Flow Test Listing", "Edited Listing")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Edited Listing"));
        mvc.perform(put("/api/businesses/" + id + "/reject").header("Authorization", admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("REJECTED"));
        mvc.perform(delete("/api/businesses/" + id).header("Authorization", owner)).andExpect(status().isOk());
        mvc.perform(get("/api/users/" + userId).header("Authorization", admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.password").doesNotExist());
        mvc.perform(get("/api/users").header("Authorization", owner)).andExpect(status().isForbidden());
        mvc.perform(delete("/api/users/" + userId).header("Authorization", admin)).andExpect(status().isOk());
        mvc.perform(get("/api/businesses/my").header("Authorization", owner)).andExpect(status().isUnauthorized());
    }
}
