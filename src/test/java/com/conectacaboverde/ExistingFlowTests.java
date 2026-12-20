package com.conectacaboverde;

import com.fasterxml.jackson.databind.JsonNode;
import com.conectacaboverde.business.entity.Business;
import com.conectacaboverde.business.entity.BusinessStatus;
import com.conectacaboverde.business.repository.BusinessRepository;
import com.conectacaboverde.user.repository.UserRepository;
import com.conectacaboverde.catalog.service.CatalogSeed;
import com.conectacaboverde.catalog.repository.BusinessCategoryRepository;
import com.conectacaboverde.catalog.repository.BusinessSubcategoryRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;
import static org.junit.jupiter.api.Assertions.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:conecta-flow-test;MODE=PostgreSQL;DB_CLOSE_DELAY=-1")
@ActiveProfiles("demo")
@AutoConfigureMockMvc
class ExistingFlowTests {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired BusinessRepository businesses;
    @Autowired UserRepository users;
    @Autowired CatalogSeed seed;
    @Autowired BusinessCategoryRepository categories;
    @Autowired BusinessSubcategoryRepository subcategories;

    @Test
    void portugueseCatalogMigrationKeepsIdsAndCustomLabels() {
        var category = categories.findById("food-drink").orElseThrow();
        var subcategory = subcategories.findById("cafes-bakeries").orElseThrow();
        var custom = subcategories.findById("restaurants").orElseThrow();
        String original = custom.getName();
        category.setName("Food & Drink");
        subcategory.setName("Cafés & bakeries");
        custom.setName("Restaurantes personalizados");
        categories.saveAndFlush(category);
        subcategories.saveAndFlush(subcategory);
        subcategories.saveAndFlush(custom);
        try {
            seed.run();
            assertEquals("Alimentação e bebidas", categories.findById("food-drink").orElseThrow().getName());
            var translated = subcategories.findById("cafes-bakeries").orElseThrow();
            assertEquals("Cafés e padarias", translated.getName());
            assertEquals("food-drink", translated.getCategory().getId());
            assertEquals("Restaurantes personalizados", subcategories.findById("restaurants").orElseThrow().getName());
            seed.run();
            assertEquals(18, categories.count());
            assertEquals(80, subcategories.count());
            // Existing approved businesses continue pointing to the same classification.
            var cafe = businesses.findByStatus(BusinessStatus.APPROVED).stream()
                    .filter(b -> "Ilha Café".equals(b.getName())).findFirst().orElseThrow();
            assertEquals("cafes-bakeries", cafe.getSubcategory().getId());
            assertEquals("Cafés e padarias", cafe.getSubcategory().getName());
        } finally {
            custom.setName(original);
            subcategories.saveAndFlush(custom);
        }
    }

    @Test
    void catalogAndLegacyListings() throws Exception {
        JsonNode catalog = json.readTree(mvc.perform(get("/api/catalog"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertEquals(18, catalog.get("categories").size());
        assertEquals(10, catalog.get("islands").size());
        int municipalityCount = 0, inhabitableCount = 0, subcategoryCount = 0;
        for (JsonNode island : catalog.get("islands")) {
            municipalityCount += island.get("municipalities").size();
            if (island.get("inhabited").asBoolean()) inhabitableCount++;
            if ("santa-luzia".equals(island.get("id").asText())) {
                assertEquals(0, island.get("municipalities").size());
                assertFalse(island.get("inhabited").asBoolean());
            }
        }
        for (JsonNode category : catalog.get("categories")) {
            subcategoryCount += category.get("subcategories").size();
        }
        assertEquals(80, subcategoryCount);
        assertEquals(22, municipalityCount);
        assertEquals(9, inhabitableCount);
        seed.run();
        mvc.perform(get("/api/catalog")).andExpect(status().isOk())
                .andExpect(jsonPath("$.categories.length()").value(18))
                .andExpect(jsonPath("$.islands.length()").value(10));

        Business legacy = new Business();
        legacy.setName("Legacy unclassified listing");
        legacy.setAddress("Old neighborhood");
        legacy.setPhone("000");
        legacy.setOwner(users.findByEmail("demo.owner@example.test").orElseThrow());
        legacy.setStatus(BusinessStatus.APPROVED);
        legacy = businesses.save(legacy);
        long id = legacy.getId();
        try {
            String publicJson = mvc.perform(get("/api/businesses")).andExpect(status().isOk())
                    .andReturn().getResponse().getContentAsString();
            JsonNode old = null;
            for (JsonNode item : json.readTree(publicJson)) {
                if (item.get("id").asLong() == id) old = item;
            }
            assertNotNull(old);
            assertEquals("Old neighborhood", old.get("address").asText());
            assertTrue(old.get("categoryId").isNull());
            assertTrue(old.get("municipalityId").isNull());
        } finally {
            businesses.deleteById(id);
        }
    }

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
                "phone", "000", "email", "flow.listing@example.test", "address", "Plateau",
                "categoryId", "food-drink", "subcategoryId", "cafes-bakeries",
                "islandId", "santiago", "municipalityId", "praia"));
        mvc.perform(post("/api/businesses").header("Authorization", owner).contentType(MediaType.APPLICATION_JSON)
                .content(business.replace("food-drink", "retail")))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.error").exists());
        mvc.perform(post("/api/businesses").header("Authorization", owner).contentType(MediaType.APPLICATION_JSON)
                .content(business.replace("santiago", "sal")))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.error").exists());
        mvc.perform(post("/api/businesses").header("Authorization", owner).contentType(MediaType.APPLICATION_JSON)
                .content(business.replace("cafes-bakeries", "not-a-subcategory")))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/businesses").header("Authorization", owner).contentType(MediaType.APPLICATION_JSON)
                .content(business.replace("\"categoryId\":\"food-drink\"", "\"categoryId\":\"\"")))
                .andExpect(status().isBadRequest());
        String submitted = mvc.perform(post("/api/businesses").header("Authorization", owner)
                .contentType(MediaType.APPLICATION_JSON).content(business))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.categoryName").value("Alimentação e bebidas"))
                .andExpect(jsonPath("$.subcategoryName").value("Cafés e padarias"))
                .andExpect(jsonPath("$.islandName").value("Santiago"))
                .andExpect(jsonPath("$.municipalityName").value("Praia"))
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
                .contentType(MediaType.APPLICATION_JSON).content(business.replace("Flow Test Listing", "Edited Listing").replace("santiago", "sal").replace("praia", "sal").replace("food-drink", "retail").replace("cafes-bakeries", "groceries")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Edited Listing"))
                .andExpect(jsonPath("$.islandName").value("Sal")).andExpect(jsonPath("$.categoryName").value("Comércio e retalho"));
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
