package com.conectacaboverde;

import com.fasterxml.jackson.databind.JsonNode;
import com.conectacaboverde.business.entity.Business;
import com.conectacaboverde.business.entity.BusinessStatus;
import com.conectacaboverde.business.repository.BusinessRepository;
import com.conectacaboverde.user.repository.UserRepository;
import com.conectacaboverde.catalog.service.CatalogSeed;
import com.conectacaboverde.demo.DemoProviderSeed;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import java.nio.file.Path;
import java.util.ArrayList;
import javax.imageio.ImageIO;
import java.io.ByteArrayInputStream;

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
    @Autowired DemoProviderSeed providerSeed;
    @TempDir static Path mediaDirectory;
    @DynamicPropertySource static void mediaProperties(DynamicPropertyRegistry registry) {
        registry.add("conecta.media.directory", () -> mediaDirectory.toString());
    }

    @Test
    void demoProvidersHaveRealImagesAndAreSeededOnlyOnce() throws Exception {
        var initial = json.readTree(mvc.perform(get("/api/businesses")).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());
        var sampleIds = new ArrayList<Long>();
        for (JsonNode entry : initial) {
            if (!entry.path("email").asText().endsWith("@demo.example.test")) continue;
            sampleIds.add(entry.get("id").asLong());
            assertEquals(1, entry.get("images").size());
            var cover = entry.get("images").get(0);
            assertEquals("COVER", cover.get("type").asText());
            var raw = mvc.perform(get(cover.get("thumbnailUrl").asText()))
                    .andExpect(status().isOk()).andExpect(content().contentType("image/jpeg"))
                    .andReturn().getResponse().getContentAsByteArray();
            assertNotNull(ImageIO.read(new ByteArrayInputStream(raw)));
        }
        assertEquals(12, sampleIds.size());
        // Re-running the actual seed should not duplicate examples or overwrite an edited record.
        var edited = businesses.findById(sampleIds.getFirst()).orElseThrow();
        String original = edited.getDescription();
        edited.setDescription("Texto editado pelo proprietário");
        businesses.saveAndFlush(edited);
        try {
            providerSeed.run();
            assertEquals("Texto editado pelo proprietário", businesses.findById(edited.getId()).orElseThrow().getDescription());
            var current = json.readTree(mvc.perform(get("/api/businesses")).andExpect(status().isOk())
                    .andReturn().getResponse().getContentAsString());
            assertEquals(initial.size(), current.size());
        } finally {
            edited.setDescription(original);
            businesses.saveAndFlush(edited);
        }
    }

    @Test
    void catalogAndLegacyListings() throws Exception {
        JsonNode catalog = json.readTree(mvc.perform(get("/api/catalog"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        assertEquals(20, catalog.get("categories").size());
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
        assertEquals(108, subcategoryCount);
        assertEquals(22, municipalityCount);
        assertEquals(9, inhabitableCount);
        // Independent professionals and home-based producers are selectable in the real API.
        assertTrue(catalog.get("categories").toString().contains("homemade-ice-cream"));
        assertTrue(catalog.get("categories").toString().contains("handmade-decor"));
        assertTrue(catalog.get("categories").toString().contains("electricians"));
        assertTrue(catalog.get("categories").toString().contains("dance-lessons"));
        seed.run();
        mvc.perform(get("/api/catalog")).andExpect(status().isOk())
                .andExpect(jsonPath("$.categories.length()").value(20))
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
        mvc.perform(get("/api/businesses/public/"+id)).andExpect(status().isNotFound());
        mvc.perform(put("/api/businesses/" + id + "/approve").header("Authorization", owner))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/businesses/pending").header("Authorization", admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$[?(@.id == " + id + ")]").isNotEmpty());
        mvc.perform(put("/api/businesses/" + id + "/approve").header("Authorization", admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("APPROVED"));
        mvc.perform(get("/api/businesses/public/"+id)).andExpect(status().isOk()).andExpect(jsonPath("$.id").value(id));
        mvc.perform(get("/api/businesses/public/"+id+"/related")).andExpect(status().isOk());
        mvc.perform(get("/api/businesses")).andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + id + ")]").isNotEmpty());
        mvc.perform(put("/api/businesses/" + id).header("Authorization", owner)
                .contentType(MediaType.APPLICATION_JSON).content(business.replace("Flow Test Listing", "Edited Listing").replace("santiago", "sal").replace("praia", "sal").replace("food-drink", "retail").replace("cafes-bakeries", "groceries")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Edited Listing"))
                .andExpect(jsonPath("$.islandName").value("Sal")).andExpect(jsonPath("$.categoryName").value("Comércio e compras"));
        // Validate and save the new classification without changing other business data.
        mvc.perform(put("/api/businesses/" + id).header("Authorization", owner)
                .contentType(MediaType.APPLICATION_JSON).content(business.replace("food-drink", "homemade-food").replace("cafes-bakeries", "homemade-cakes")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.categoryName").value("Produção alimentar caseira"))
                .andExpect(jsonPath("$.subcategoryName").value("Bolos e pastelaria caseira"));
        mvc.perform(put("/api/businesses/" + id + "/reject").header("Authorization", admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("REJECTED"));
        mvc.perform(get("/api/businesses/public/"+id)).andExpect(status().isNotFound());
        mvc.perform(delete("/api/businesses/" + id).header("Authorization", owner)).andExpect(status().isOk());
        mvc.perform(get("/api/users/" + userId).header("Authorization", admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.password").doesNotExist());
        mvc.perform(get("/api/users").header("Authorization", owner)).andExpect(status().isForbidden());
        mvc.perform(delete("/api/users/" + userId).header("Authorization", admin)).andExpect(status().isOk());
        mvc.perform(get("/api/businesses/my").header("Authorization", owner)).andExpect(status().isUnauthorized());
    }
    @Test
    void publicMapConsentAndPrivacy() throws Exception {
        String email = "map.owner@example.test", password = "MapOwner123!";
        mvc.perform(post("/api/users").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("fullName", "Map Owner", "email", email,
                        "password", password, "role", "BUSINESS_OWNER")))).andExpect(status().isOk());
        String owner = login(email,password), other = login("demo.owner@example.test","DemoOwner123!"),
                admin = login("demo.admin@example.test","DemoAdmin123!");
        var payload = new java.util.HashMap<String,Object>(Map.of("name","Map Listing","description","Test",
                "phone","000","address","Private address example","categoryId","food-drink",
                "subcategoryId","cafes-bakeries","islandId","santiago","municipalityId","praia"));
        payload.put("mapVisibility","PUBLIC");payload.put("mapLatitude",42.0);payload.put("mapLongitude",-71.0);
        mvc.perform(post("/api/businesses").header("Authorization",owner).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(payload))).andExpect(status().isBadRequest());
        payload.put("mapLatitude",14.93);payload.put("mapLongitude",-23.51);
        var created = json.readTree(mvc.perform(post("/api/businesses").header("Authorization",owner)
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(payload)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.mapVisibility").value("PUBLIC"))
                .andReturn().getResponse().getContentAsString());
        long id=created.get("id").asLong();String path="/api/businesses/"+id;
        try {
            mvc.perform(get("/api/businesses")).andExpect(status().isOk()).andExpect(jsonPath("$[?(@.id == "+id+")]").isEmpty());
            mvc.perform(get("/api/search").param("q","map listing")).andExpect(status().isOk()).andExpect(jsonPath("$.total").value(0));
            mvc.perform(put(path+"/approve").header("Authorization",admin)).andExpect(status().isOk());
            mvc.perform(get("/api/search").param("q","MÁP listing").param("region","santiago").param("city","praia"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.items[0].id").value("business:"+id)).andExpect(jsonPath("$.items[0].mapEligible").value(true))
                .andExpect(jsonPath("$.items[0].address").doesNotExist()).andExpect(jsonPath("$.items[0].email").doesNotExist())
                .andExpect(jsonPath("$.items[0].mapLatitude").doesNotExist());
            // Names stored in English are shown in Portuguese, and both can be searched and filtered.
            for (String name : new String[]{"Alimentação e bebidas","Food & Drink"})
                mvc.perform(get("/api/search").param("q","map listing").param("category",name)).andExpect(status().isOk())
                    .andExpect(jsonPath("$.total").value(1)).andExpect(jsonPath("$.items[0].category").value("Alimentação e bebidas"))
                    .andExpect(jsonPath("$.items[0].subcategory").value("Cafés e padarias"))
                    .andExpect(jsonPath("$.categories['Alimentação e bebidas']").value(1)).andExpect(jsonPath("$.categories['Food & Drink']").doesNotExist());
            for (String words : new String[]{"map listing padarias","map listing bakeries"})
                mvc.perform(get("/api/search").param("q",words)).andExpect(status().isOk()).andExpect(jsonPath("$.total").value(1));
            mvc.perform(get("/api/search").param("q","Private address example")).andExpect(status().isOk()).andExpect(jsonPath("$.total").value(0));
            mvc.perform(get("/api/search").param("q","map listing").param("region","sal")).andExpect(status().isOk()).andExpect(jsonPath("$.total").value(0));
            mvc.perform(get("/api/search").param("q","map listing").param("category","Outros")).andExpect(status().isOk()).andExpect(jsonPath("$.total").value(0));
            mvc.perform(get("/api/search").param("limit","241")).andExpect(status().isBadRequest());
            mvc.perform(get("/api/search").param("q","x".repeat(151))).andExpect(status().isBadRequest());
            mvc.perform(get("/api/search").param("q","' OR 1=1 --")).andExpect(status().isOk()).andExpect(jsonPath("$.total").value(0));
            var publicExact=json.readTree(mvc.perform(get("/api/businesses")).andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
            boolean found=false;for(JsonNode entry:publicExact)if(entry.path("id").asLong()==id){found=true;assertEquals(14.93,entry.path("mapLatitude").asDouble());}assertTrue(found);
            payload.put("mapVisibility","AREA");payload.remove("mapLatitude");payload.remove("mapLongitude");
            mvc.perform(put(path).header("Authorization",other).contentType(MediaType.APPLICATION_JSON)
                    .content(json.writeValueAsString(payload))).andExpect(status().isForbidden());
            mvc.perform(put(path).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(payload)))
                    .andExpect(status().isUnauthorized());
            mvc.perform(put(path).header("Authorization",owner).contentType(MediaType.APPLICATION_JSON)
                    .content(json.writeValueAsString(payload))).andExpect(status().isOk()).andExpect(jsonPath("$.mapVisibility").value("AREA"));
            var stored=businesses.findById(id).orElseThrow();
            assertNull(stored.getMapLatitude());assertNull(stored.getMapLongitude());
            assertEquals("Private address example",stored.getAddress());
            JsonNode published=json.readTree(mvc.perform(get("/api/businesses")).andExpect(status().isOk())
                    .andReturn().getResponse().getContentAsString());
            for(JsonNode entry:published)if(entry.path("id").asLong()==id){
                assertTrue(entry.path("address").isNull());assertTrue(entry.path("mapLatitude").isNull());assertTrue(entry.path("mapLongitude").isNull());
            }
            // Legacy PUT omitting the location fields preserves privacy.
            payload.remove("mapVisibility");
            mvc.perform(put(path).header("Authorization",owner).contentType(MediaType.APPLICATION_JSON)
                    .content(json.writeValueAsString(payload))).andExpect(status().isOk()).andExpect(jsonPath("$.mapVisibility").value("AREA"));
            payload.put("mapVisibility","PUBLIC");payload.put("mapLatitude",14.93);payload.put("mapLongitude",-23.51);
            mvc.perform(put(path).header("Authorization",owner).contentType(MediaType.APPLICATION_JSON)
                    .content(json.writeValueAsString(payload))).andExpect(status().isOk());
            payload.remove("mapVisibility");payload.remove("mapLatitude");payload.remove("mapLongitude");
            payload.put("islandId","sal");payload.put("municipalityId","sal");
            mvc.perform(put(path).header("Authorization",owner).contentType(MediaType.APPLICATION_JSON)
                    .content(json.writeValueAsString(payload))).andExpect(status().isOk()).andExpect(jsonPath("$.mapVisibility").value("NONE"));
            assertNull(businesses.findById(id).orElseThrow().getMapLatitude());
            mvc.perform(get("/api/search").param("q","map listing")).andExpect(status().isOk()).andExpect(jsonPath("$.items[0].mapEligible").value(false));
            payload.put("mapVisibility","NONE");payload.put("mapLatitude",15.0);
            mvc.perform(put(path).header("Authorization",owner).contentType(MediaType.APPLICATION_JSON)
                    .content(json.writeValueAsString(payload))).andExpect(status().isBadRequest());
            mvc.perform(put(path+"/reject").header("Authorization",admin)).andExpect(status().isOk());
            mvc.perform(get("/api/search").param("q","map listing")).andExpect(status().isOk()).andExpect(jsonPath("$.total").value(0));
        } finally { mvc.perform(delete(path).header("Authorization",owner)).andExpect(status().isOk()); }
    }

    @Test
    void additiveMapMigrationPreservesPopulatedRows() throws Exception {
        String sql=java.nio.file.Files.readString(java.nio.file.Path.of("docs/migrations/006-business-map-location.sql"));
        try(var conn=java.sql.DriverManager.getConnection("jdbc:h2:mem:map-migration-test;MODE=PostgreSQL","sa","");
            var statement=conn.createStatement()){
            statement.execute("CREATE TABLE businesses(id BIGINT PRIMARY KEY, name VARCHAR(255), address VARCHAR(255))");
            statement.execute("INSERT INTO businesses VALUES(7,'Legacy','Old address')");
            // Exercise the checked-in migration twice; no rows or prior columns are removed.
            for(int i=0;i<2;i++)org.h2.tools.RunScript.execute(conn,new java.io.StringReader(sql));
            try(var rs=statement.executeQuery("SELECT * FROM businesses WHERE id=7")){
                assertTrue(rs.next());assertEquals("Legacy",rs.getString("name"));assertEquals("Old address",rs.getString("address"));
                assertNull(rs.getString("map_visibility"));assertNull(rs.getObject("map_latitude"));assertNull(rs.getObject("map_longitude"));
            }
        }
    }

}

