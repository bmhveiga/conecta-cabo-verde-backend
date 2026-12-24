package com.conectacaboverde;

import com.conectacaboverde.business.repository.BusinessRepository;
import com.conectacaboverde.user.entity.Role;
import com.conectacaboverde.user.entity.User;
import com.conectacaboverde.user.repository.UserRepository;
import com.conectacaboverde.user.service.DuplicateEmailCheck;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Re-approval of edited businesses, rejection and resubmission, and e-mail matching. */
@SpringBootTest(properties = {"spring.datasource.url=jdbc:h2:mem:trust-tests;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
        "conecta.mercado.mode=functional", "conecta.demo.provider-examples=false"})
@ActiveProfiles("demo")
@AutoConfigureMockMvc
class TrustTests {
    private static final String PASSWORD = "TrustOwner123!";
    private static final AtomicInteger sequence = new AtomicInteger();
    @TempDir static Path media;
    @DynamicPropertySource static void properties(DynamicPropertyRegistry registry) {
        registry.add("conecta.media.directory", () -> media.toString());
    }
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired UserRepository users;
    @Autowired BusinessRepository businesses;
    @Autowired PasswordEncoder passwords;
    @Autowired DuplicateEmailCheck duplicateCheck;
    private String owner, admin;
    private Map<String, Object> fields;
    private long id;

    private ResultActions send(MockHttpServletRequestBuilder request, String token, Object body) throws Exception {
        if (token != null) request.header("Authorization", token);
        if (body != null) request.contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(body));
        return mvc.perform(request);
    }
    private JsonNode read(ResultActions result) throws Exception {
        return json.readTree(result.andReturn().getResponse().getContentAsString());
    }
    private ResultActions register(String email) throws Exception {
        return send(post("/api/users"), null, Map.of("fullName", "Trust Owner", "email", email, "password", PASSWORD));
    }
    private ResultActions tryLogin(String email, String password) throws Exception {
        return send(post("/api/users/login"), null, Map.of("email", email, "password", password));
    }
    private String login(String email, String password) throws Exception {
        return "Bearer " + read(tryLogin(email, password).andExpect(status().isOk())).get("token").asText();
    }
    private String path() { return "/api/businesses/" + id; }
    private void approve() throws Exception {
        send(put(path() + "/approve"), admin, null).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("APPROVED"));
    }
    private void edit(String expectedStatus, Map<String, ?> changes) throws Exception {
        var body = new HashMap<>(fields);
        body.putAll(changes);
        send(put(path()), owner, body).andExpect(status().isOk()).andExpect(jsonPath("$.status").value(expectedStatus));
        send(get("/api/businesses/public/" + id), null, null)
                .andExpect("APPROVED".equals(expectedStatus) ? status().isOk() : status().isNotFound());
    }

    @BeforeEach void approvedBusiness() throws Exception {
        String email = "trust-" + sequence.incrementAndGet() + "@example.test";
        register(email).andExpect(status().isOk());
        owner = login(email, PASSWORD);
        admin = login("demo.admin@example.test", "DemoAdmin123!");
        fields = new HashMap<>(Map.of("name", "Trust listing", "description", "Primeira linha\nSegunda linha",
                "tagline", "Perto de si", "services", "Pão\nBolos", "phone", "000", "address", "Plateau",
                "website", "https://example.com"));
        fields.putAll(Map.of("categoryId", "food-drink", "subcategoryId", "cafes-bakeries",
                "islandId", "santiago", "municipalityId", "praia", "openingHours", "09:00-17:00",
                "facebook", "https://facebook.com/a", "instagram", "https://instagram.com/a", "linkedin", "https://linkedin.com/a"));
        id = read(send(post("/api/businesses"), owner, fields).andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDING"))).get("id").asLong();
        approve();
    }

    @Test void contentChangesReturnToReview() throws Exception {
        List<Map<String, ?>> changes = List.of(Map.of("name", "Outro nome"), Map.of("description", "Outra"),
                Map.of("tagline", "Outra frase"), Map.of("services", "Pão"), Map.of("services", ""),
                Map.of("website", "https://example.org"), Map.of("facebook", "https://facebook.com/b"),
                Map.of("instagram", "https://instagram.com/b"), Map.of("linkedin", ""),
                Map.of("subcategoryId", "restaurants"),
                Map.of("categoryId", "retail", "subcategoryId", "groceries"));
        for (var change : changes) {
            edit("PENDING", change);
            send(get("/api/businesses/pending"), admin, null).andExpect(jsonPath("$[?(@.id == " + id + ")]").isNotEmpty());
            // Editing again, even back to the approved text, does not skip the review.
            edit("PENDING", Map.of());
            approve();
        }
    }

    @Test void hoursContactsAndLocationStayLive() throws Exception {
        edit("APPROVED", Map.of());
        edit("APPROVED", Map.of("openingHours", "08:00-12:00"));
        edit("APPROVED", Map.of("phone", "+238 900 00 00", "whatsapp", "+238 900 00 00", "email", "nova@example.test"));
        edit("APPROVED", Map.of("address", "Palmarejo", "islandId", "sal", "municipalityId", "sal"));
        edit("APPROVED", Map.of("mapVisibility", "PUBLIC", "mapLatitude", 14.93, "mapLongitude", -23.51));
        // The same text sent with Windows line endings or outer spaces is not a change.
        edit("APPROVED", Map.of("description", " Primeira linha\r\nSegunda linha ", "services", "Pão\r\nBolos"));
        send(get("/api/businesses/public/" + id), null, null).andExpect(jsonPath("$.openingHours").value("09:00-17:00"));
    }

    @Test void ownerPhotosReturnToReviewButStaffPhotosAndOrderDoNot() throws Exception {
        var bytes = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(10, 10, BufferedImage.TYPE_INT_RGB), "png", bytes);
        var file = new MockMultipartFile("file", "a.png", "image/png", bytes.toByteArray());
        String images = path() + "/images";
        var ids = new java.util.ArrayList<String>();
        for (int i = 0; i < 2; i++) ids.add(read(mvc.perform(multipart(images + "/GALLERY").file(file).header("Authorization", admin))
                .andExpect(status().isCreated())).get("id").asText());
        edit("APPROVED", Map.of());
        send(put(images + "/order"), owner, Map.of("ids", ids.reversed())).andExpect(status().isOk());
        edit("APPROVED", Map.of());
        mvc.perform(multipart(images + "/LOGO").file(new MockMultipartFile("file", "a.png", "image/png", new byte[]{1}))
                .header("Authorization", owner)).andExpect(status().isBadRequest());
        edit("APPROVED", Map.of()); // A refused upload changes nothing.
        mvc.perform(multipart(images + "/LOGO").file(file).header("Authorization", owner)).andExpect(status().isCreated());
        edit("PENDING", Map.of());
        approve();
        send(delete(images + "/" + ids.getFirst()), owner, null).andExpect(status().isNoContent());
        edit("PENDING", Map.of());
    }

    @Test void ownerSeesReasonFixesAndResubmits() throws Exception {
        String reason = "O nome não corresponde ao negócio.";
        send(put(path() + "/resubmit"), owner, null).andExpect(status().isConflict());
        send(put("/api/admin/businesses/" + id + "/status"), admin, Map.of("action", "reject", "reason", reason)).andExpect(status().isOk());
        send(get("/api/businesses/my"), owner, null).andExpect(jsonPath("$[0].status").value("REJECTED"))
                .andExpect(jsonPath("$[0].rejectionReason").value(reason));
        edit("REJECTED", Map.of("name", "Nome correto"));
        send(get("/api/businesses/my"), owner, null).andExpect(jsonPath("$[0].rejectionReason").value(reason));

        register("trust-other@example.test");
        String other = login("trust-other@example.test", PASSWORD);
        send(put(path() + "/resubmit"), null, null).andExpect(status().isUnauthorized());
        send(put(path() + "/resubmit"), other, null).andExpect(status().isForbidden());
        send(put(path() + "/resubmit"), owner, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDING")).andExpect(jsonPath("$.rejectionReason").isEmpty());
        send(get("/api/businesses/public/" + id), null, null).andExpect(status().isNotFound());
        approve();
        send(get("/api/businesses/public/" + id), null, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Nome correto")).andExpect(jsonPath("$.rejectionReason").isEmpty());

        // The original endpoint still works without a body, and accepts a reason.
        send(put(path() + "/reject"), admin, null).andExpect(status().isOk()).andExpect(jsonPath("$.rejectionReason").isEmpty());
        send(put(path() + "/reject"), admin, Map.of("reason", reason)).andExpect(jsonPath("$.rejectionReason").value(reason));
        send(put(path() + "/reject"), admin, Map.of("reason", "x".repeat(501))).andExpect(status().isBadRequest());
    }

    @Test void linkedAdStaysPublicAndEditableDuringReview() throws Exception {
        var draft = new HashMap<String, Object>(Map.of("title", "Bolo de teste", "description", "Bolo caseiro para festas.",
                "categoryId", "produtos", "subcategory", "Desporto", "type", "Venda", "condition", "Novo",
                "priceMode", "fixo", "amount", 1000, "currency", "CVE"));
        draft.putAll(Map.of("country", "CV", "region", "santiago", "city", "praia", "contact", "Telefone",
                "contactValue", "+238 900 0000", "attributes", Map.of(), "businessId", id));
        long ad = read(send(post("/api/mercado/mine"), owner, draft).andExpect(status().isCreated())).get("id").asLong();
        // Ads still go public immediately, without approval.
        send(put("/api/mercado/mine/" + ad + "/action"), owner, Map.of("action", "publish", "accepted", true))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PUBLISHED"));
        edit("PENDING", Map.of("name", "Nome por aprovar"));
        draft.put("amount", 900);
        send(put("/api/mercado/mine/" + ad), owner, draft).andExpect(status().isOk());
        send(get("/api/mercado/listings/" + ad), null, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.amount").value(900)).andExpect(jsonPath("$.advertiser").value("Trust listing"));
        // A new link still needs an approved business.
        send(post("/api/mercado/mine"), owner, draft).andExpect(status().isForbidden());
    }

    @Test void emailsIgnoreCapitals() throws Exception {
        register("Mixed.Case@Example.TEST").andExpect(status().isOk()).andExpect(jsonPath("$.email").value("mixed.case@example.test"));
        register("mixed.CASE@example.test").andExpect(status().isConflict());
        String token = login("MIXED.case@example.test", PASSWORD);
        send(get("/api/me"), token, null).andExpect(status().isOk());
        tryLogin("mixed.case@example.test", "wrong-password").andExpect(status().isUnauthorized());
    }

    private User legacy(String email, String password) {
        var user = new User();
        user.setFullName("Legacy");
        user.setEmail(email);
        user.setPassword(passwords.encode(password));
        user.setRole(Role.USER);
        return users.saveAndFlush(user);
    }

    @Test void olderAccountsAndDuplicatesArePreservedAndReported() throws Exception {
        var single = legacy("Legacy.Single@Example.test", "Single123!");
        send(get("/api/me"), login("legacy.single@example.test", "Single123!"), null).andExpect(status().isOk());
        register("legacy.single@example.test").andExpect(status().isConflict());
        assertTrue(duplicateCheck.duplicates().isEmpty());

        var first = legacy("Double@Example.test", "First123!");
        var second = legacy("double@example.test", "Second123!");
        long before = users.count();
        duplicateCheck.run();
        assertEquals(List.of(List.of(first.getId(), second.getId())), List.copyOf(duplicateCheck.duplicates()));
        assertEquals(before, users.count());
        assertEquals("Double@Example.test", users.findById(first.getId()).orElseThrow().getEmail());
        assertEquals("Legacy.Single@Example.test", users.findById(single.getId()).orElseThrow().getEmail());
        // Each password opens its own account, whatever capitals are typed.
        for (String typed : List.of("Double@Example.test", "double@example.test", "DOUBLE@example.test")) {
            send(get("/api/me"), login(typed, "First123!"), null).andExpect(jsonPath("$.email").value("Double@Example.test"));
            send(get("/api/me"), login(typed, "Second123!"), null).andExpect(jsonPath("$.email").value("double@example.test"));
        }
        users.delete(second); // Test data only.
    }

    @Test void additiveMigrationPreservesRows() throws Exception {
        String sql = Files.readString(Path.of("docs/migrations/013-trust-fixes.sql"));
        try (var conn = java.sql.DriverManager.getConnection("jdbc:h2:mem:trust-migration-test;MODE=PostgreSQL", "sa", "");
             var statement = conn.createStatement()) {
            statement.execute("CREATE TABLE businesses(id BIGINT PRIMARY KEY, name VARCHAR(255), status VARCHAR(20))");
            statement.execute("INSERT INTO businesses VALUES(7,'Legacy','REJECTED')");
            for (int i = 0; i < 2; i++) org.h2.tools.RunScript.execute(conn, new java.io.StringReader(sql));
            try (var rs = statement.executeQuery("SELECT * FROM businesses WHERE id=7")) {
                assertTrue(rs.next());
                assertEquals("Legacy", rs.getString("name"));
                assertEquals("REJECTED", rs.getString("status"));
                assertNull(rs.getString("rejection_reason"));
            }
        }
    }
}
