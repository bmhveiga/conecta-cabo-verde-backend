package com.conectacaboverde;

import com.conectacaboverde.business.entity.Business;
import com.conectacaboverde.business.entity.BusinessStatus;
import com.conectacaboverde.business.repository.BusinessRepository;
import com.conectacaboverde.media.MediaCleanup;
import com.conectacaboverde.media.MediaDeletionRepository;
import com.conectacaboverde.user.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Base64;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {"spring.datasource.url=jdbc:h2:mem:media-test;MODE=PostgreSQL;DB_CLOSE_DELAY=-1", "conecta.demo.provider-examples=false"})
@ActiveProfiles("demo")
@AutoConfigureMockMvc
class BusinessImageTests {
    @TempDir static Path directory;
    @DynamicPropertySource static void properties(DynamicPropertyRegistry registry) {
        registry.add("conecta.media.directory", () -> directory.toString());
    }
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired BusinessRepository businesses;
    @Autowired UserRepository users;
    @Autowired MediaCleanup cleanup;
    @Autowired MediaDeletionRepository deletions;

    private String login(String email, String password) throws Exception {
        return "Bearer " + json.readTree(mvc.perform(post("/api/users/login")
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("email", email, "password", password))))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).get("token").asText();
    }

    private MockMultipartFile png() throws Exception {
        var image = new BufferedImage(1800, 900, BufferedImage.TYPE_INT_RGB);
        var bytes = new ByteArrayOutputStream();
        ImageIO.write(image, "png", bytes);
        return new MockMultipartFile("file", "../../photo.png", "image/png", bytes.toByteArray());
    }

    private JsonNode upload(String path, String type, String token, MockMultipartFile file) throws Exception {
        return json.readTree(mvc.perform(multipart(path + "/" + type).file(file).header("Authorization", token))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString());
    }

    @Test void uploadsVisibilityOwnershipReplacementOrderingAndCleanup() throws Exception {
        String owner = login("demo.owner@example.test", "DemoOwner123!");
        String admin = login("demo.admin@example.test", "DemoAdmin123!");
        String otherEmail = "other-media@example.test";
        mvc.perform(post("/api/users").contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of(
                "fullName", "Other Owner", "email", otherEmail, "password", "OtherOwner123!", "role", "BUSINESS_OWNER"))))
                .andExpect(status().isOk());
        String other = login(otherEmail, "OtherOwner123!");
        Business business = new Business();
        business.setName("Image test");
        business.setOwner(users.findByEmail("demo.owner@example.test").orElseThrow());
        business.setStatus(BusinessStatus.PENDING);
        business.setPhone("000");
        business = businesses.saveAndFlush(business);
        String businessPath = "/api/businesses/" + business.getId();
        String path = businessPath + "/images";
        MockMultipartFile file = png();

        mvc.perform(multipart(path + "/LOGO").file(file)).andExpect(status().isUnauthorized());
        mvc.perform(multipart(path + "/LOGO").file(file).header("Authorization", other)).andExpect(status().isForbidden());
        mvc.perform(multipart(path + "/LOGO").file(new MockMultipartFile("file", "fake.jpg", "image/jpeg", "invalid".getBytes()))
                .header("Authorization", owner)).andExpect(status().isBadRequest());
        mvc.perform(multipart(path + "/LOGO").file(new MockMultipartFile("file", "big.png", "image/png", new byte[10 * 1024 * 1024 + 1]))
                .header("Authorization", owner)).andExpect(status().isPayloadTooLarge());

        JsonNode first = upload(path, "LOGO", owner, file);
        assertEquals(1600, first.get("width").asInt());
        String oldUrl = first.get("url").asText();
        mvc.perform(get(oldUrl)).andExpect(status().isNotFound());
        mvc.perform(get(oldUrl).header("Authorization", other)).andExpect(status().isNotFound());
        byte[] thumbnail = mvc.perform(get(first.get("thumbnailUrl").asText()).header("Authorization", owner))
                .andExpect(status().isOk()).andExpect(content().contentType("image/jpeg"))
                .andReturn().getResponse().getContentAsByteArray();
        assertEquals(480, ImageIO.read(new ByteArrayInputStream(thumbnail)).getWidth());
        JsonNode replaced = upload(path, "LOGO", admin, file);
        assertNotEquals(first.get("id"), replaced.get("id"));
        mvc.perform(get(oldUrl).header("Authorization", owner)).andExpect(status().isNotFound());
        cleanup.drain();
        try (var files = Files.list(directory)) { assertEquals(2, files.count()); }

        byte[] webp = Base64.getDecoder().decode("UklGRjoAAABXRUJQVlA4IC4AAADQAQCdASoIAAUAAUAmJaACdLoB+AADsAD+82mX/mwIGaH0wf+mkeNI8aR8poAA");
        JsonNode cover = upload(path, "COVER", owner, new MockMultipartFile("file", "cover.webp", "image/webp", webp));
        assertEquals(8, cover.get("width").asInt());
        byte[] jpeg;
        try (var bytes = new ByteArrayOutputStream()) {
            ImageIO.write(new BufferedImage(10, 10, BufferedImage.TYPE_INT_RGB), "jpeg", bytes);
            jpeg = bytes.toByteArray();
        }
        var small = new MockMultipartFile("file", "photo.jpg", "image/jpeg", jpeg);
        JsonNode a = upload(path, "GALLERY", owner, small);
        JsonNode b = upload(path, "GALLERY", owner, small);
        String aId = a.get("id").asText(), bId = b.get("id").asText();
        mvc.perform(put(path + "/order").header("Authorization", owner).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("ids", List.of(bId, aId))))).andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == '" + bId + "')].position").value(org.hamcrest.Matchers.contains(0)));
        mvc.perform(put(path + "/order").header("Authorization", owner).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("ids", List.of(aId, aId))))).andExpect(status().isBadRequest());
        for (int index = 2; index < 15; index++) upload(path, "GALLERY", owner, small);
        mvc.perform(multipart(path + "/GALLERY").file(small).header("Authorization", owner)).andExpect(status().isConflict());

        mvc.perform(put(businessPath + "/approve").header("Authorization", admin)).andExpect(status().isOk());
        mvc.perform(get(path)).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(17));
        mvc.perform(get(cover.get("url").asText())).andExpect(status().isOk()).andExpect(header().string("Cache-Control", "no-store"));
        mvc.perform(delete(path + "/" + aId).header("Authorization", other)).andExpect(status().isForbidden());
        mvc.perform(delete(path + "/" + aId).header("Authorization", admin)).andExpect(status().isNoContent());
        mvc.perform(get(a.get("url").asText())).andExpect(status().isNotFound());
        mvc.perform(put(businessPath + "/reject").header("Authorization", admin)).andExpect(status().isOk());
        mvc.perform(get(cover.get("url").asText())).andExpect(status().isNotFound());
        mvc.perform(delete(businessPath).header("Authorization", owner)).andExpect(status().isOk());
        cleanup.drain();
        assertEquals(0, deletions.count());
        try (var files = Files.list(directory)) { assertEquals(0, files.count()); }
    }
}
