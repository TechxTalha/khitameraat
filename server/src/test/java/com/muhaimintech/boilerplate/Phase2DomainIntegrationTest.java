package com.muhaimintech.boilerplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.muhaimintech.boilerplate.userManagement.model.User;
import com.muhaimintech.boilerplate.userManagement.model.UserType;
import com.muhaimintech.boilerplate.userManagement.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class Phase2DomainIntegrationTest {

    private static final String TEST_SECRET = "Str0ngPass!2026";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Value("${app.media.upload-dir}")
    private String uploadDir;

    private String loginAs(UserType userType) throws Exception {
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        User user = new User();
        user.setUsername("p2_" + suffix);
        user.setEmail("p2_" + suffix + "@khitameraat.test");
        user.setName("Phase2 User");
        user.setPassword(passwordEncoder.encode(TEST_SECRET));
        user.setUserType(userType);
        user.setRoles(Set.of());
        user.setAccesses(Set.of());
        user.setDeleted(false);
        userRepository.saveAndFlush(user);

        String payload = objectMapper.writeValueAsString(Map.of(
                "username", user.getUsername(),
                "password", TEST_SECRET
        ));
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("token").asText();
    }

    private byte[] createSamplePng(int width, int height) throws Exception {
        BufferedImage img = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = img.createGraphics();
        g.setColor(new Color(31, 64, 55));
        g.fillRect(0, 0, width, height);
        g.setColor(new Color(153, 242, 200));
        g.fillRect(40, 40, width - 80, height - 80);
        g.dispose();

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(img, "png", out);
        return out.toByteArray();
    }

    @Test
    void mediaUploadConvertsToWebpResizesServesPubliclyAndDeletesFiles() throws Exception {
        String adminToken = loginAs(UserType.ADMIN);
        String regularToken = loginAs(UserType.REGULAR);

        byte[] pngBytes = createSamplePng(2000, 1200);
        MockMultipartFile imageFile = new MockMultipartFile(
                "file",
                "elevation.png",
                "image/png",
                pngBytes
        );

        // Regular user without MEDIA_UPLOAD is forbidden
        mockMvc.perform(multipart("/api/v1/admin/media")
                        .file(imageFile)
                        .header("Authorization", "Bearer " + regularToken))
                .andExpect(status().isForbidden());

        // Invalid non-image payload is rejected
        MockMultipartFile invalidFile = new MockMultipartFile(
                "file",
                "fake.png",
                "image/png",
                "not-an-image".getBytes()
        );
        mockMvc.perform(multipart("/api/v1/admin/media")
                        .file(invalidFile)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isBadRequest());

        // Admin upload resizes to 1600x960 WebP + 600x360 thumbnail WebP
        MvcResult uploadRes = mockMvc.perform(multipart("/api/v1/admin/media")
                        .file(imageFile)
                        .param("altText", "1 Kanal House Front Elevation")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.mimeType").value("image/webp"))
                .andExpect(jsonPath("$.width").value(1600))
                .andExpect(jsonPath("$.height").value(960))
                .andExpect(jsonPath("$.thumbWidth").value(600))
                .andExpect(jsonPath("$.thumbHeight").value(360))
                .andExpect(jsonPath("$.altText").value("1 Kanal House Front Elevation"))
                .andReturn();

        JsonNode mediaJson = objectMapper.readTree(uploadRes.getResponse().getContentAsString());
        long mediaId = mediaJson.get("id").asLong();
        String url = mediaJson.get("url").asText();
        String thumbUrl = mediaJson.get("thumbUrl").asText();

        assertThat(url).startsWith("/uploads/").endsWith(".webp");
        assertThat(thumbUrl).startsWith("/uploads/").endsWith("-thumb.webp");

        String relativeFull = url.replaceFirst("^/uploads/", "");
        String relativeThumb = thumbUrl.replaceFirst("^/uploads/", "");
        Path fullPath = Paths.get(uploadDir).toAbsolutePath().normalize().resolve(relativeFull);
        Path thumbPath = Paths.get(uploadDir).toAbsolutePath().normalize().resolve(relativeThumb);
        assertThat(Files.exists(fullPath)).isTrue();
        assertThat(Files.exists(thumbPath)).isTrue();

        // Uploaded WebP asset is served publicly
        mockMvc.perform(get(url))
                .andExpect(status().isOk());

        // Deleting asset removes DB row and files on disk
        mockMvc.perform(delete("/api/v1/admin/media/" + mediaId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        assertThat(Files.exists(fullPath)).isFalse();
        assertThat(Files.exists(thumbPath)).isFalse();
    }

    @Test
    void projectsGalleryReorderPublishAndSeoEndpointsWork() throws Exception {
        String adminToken = loginAs(UserType.ADMIN);

        MockMultipartFile fileA = new MockMultipartFile("file", "a.png", "image/png", createSamplePng(800, 600));
        MockMultipartFile fileB = new MockMultipartFile("file", "b.png", "image/png", createSamplePng(800, 600));

        long mediaA = objectMapper.readTree(mockMvc.perform(multipart("/api/v1/admin/media")
                        .file(fileA)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString()).get("id").asLong();

        long mediaB = objectMapper.readTree(mockMvc.perform(multipart("/api/v1/admin/media")
                        .file(fileB)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString()).get("id").asLong();

        // Create published project with 2 gallery images
        String pubPayload = objectMapper.writeValueAsString(Map.ofEntries(
                Map.entry("title", "1 Kanal House Samundri"),
                Map.entry("category", "RESIDENTIAL"),
                Map.entry("status", "COMPLETED"),
                Map.entry("location", "Samundri, Faisalabad"),
                Map.entry("areaLabel", "1 Kanal"),
                Map.entry("completionYear", 2025),
                Map.entry("summary", "Turnkey modern residential construction in Samundri, Faisalabad."),
                Map.entry("description", "Full structure and interior finishing."),
                Map.entry("featured", true),
                Map.entry("published", true),
                Map.entry("displayOrder", 1),
                Map.entry("galleryImages", List.of(
                        Map.of("mediaId", mediaA, "caption", "Front elevation"),
                        Map.of("mediaId", mediaB, "caption", "Lounge interior")
                ))
        ));
        MvcResult pubRes = mockMvc.perform(post("/api/v1/admin/projects")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(pubPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.slug").value("1-kanal-house-samundri"))
                .andExpect(jsonPath("$.coverImage.id").value(mediaA))
                .andExpect(jsonPath("$.gallery.length()").value(2))
                .andReturn();
        long projectId = objectMapper.readTree(pubRes.getResponse().getContentAsString()).get("id").asLong();

        // Create draft unpublished project
        String draftPayload = objectMapper.writeValueAsString(Map.of(
                "title", "Draft Commercial Plaza",
                "category", "COMMERCIAL",
                "status", "UPCOMING",
                "location", "Satellite Town, Rawalpindi",
                "summary", "Upcoming commercial plaza project.",
                "featured", false,
                "published", false,
                "displayOrder", 2
        ));
        mockMvc.perform(post("/api/v1/admin/projects")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(draftPayload))
                .andExpect(status().isCreated());

        // Public listing only shows published projects
        mockMvc.perform(get("/api/v1/projects"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].slug").value("1-kanal-house-samundri"));

        // Draft slug is 404 publicly
        mockMvc.perform(get("/api/v1/projects/draft-commercial-plaza"))
                .andExpect(status().isNotFound());

        // Reorder gallery B before A
        mockMvc.perform(put("/api/v1/admin/projects/" + projectId + "/images/order")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("orderedMediaIds", List.of(mediaB, mediaA)))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.gallery[0].media.id").value(mediaB))
                .andExpect(jsonPath("$.gallery[1].media.id").value(mediaA));

        // SEO endpoints reflect published project only
        mockMvc.perform(get("/robots.txt"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Sitemap: https://www.khitameraat.com/sitemap.xml")));

        mockMvc.perform(get("/sitemap.xml"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("https://www.khitameraat.com/projects/1-kanal-house-samundri")))
                .andExpect(content().string(not(containsString("draft-commercial-plaza"))));

        // Dynamic SEO HTML endpoint renders per-project metadata, CreativeWork schema & SSR hydration data, and 404s missing/draft slugs
        mockMvc.perform(get("/projects/1-kanal-house-samundri"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.TEXT_HTML))
                .andExpect(content().string(containsString("<title>1 Kanal House Samundri | KHI Tameraat</title>")))
                .andExpect(content().string(containsString("rel=\"canonical\" href=\"https://www.khitameraat.com/projects/1-kanal-house-samundri\"")))
                .andExpect(content().string(containsString("\"@type\":\"CreativeWork\"")))
                .andExpect(content().string(containsString("id=\"__KHI_SSR_DATA__\"")))
                .andExpect(content().string(containsString("\"project-detail:1-kanal-house-samundri\"")));

        mockMvc.perform(get("/projects/draft-commercial-plaza"))
                .andExpect(status().isNotFound())
                .andExpect(header().string("X-Robots-Tag", "noindex, nofollow"))
                .andExpect(content().string(containsString("content=\"noindex, nofollow\"")));

        mockMvc.perform(get("/projects/non-existent-slug"))
                .andExpect(status().isNotFound())
                .andExpect(header().string("X-Robots-Tag", "noindex, nofollow"));

        // Unpublish removes it from public and sitemap
        mockMvc.perform(patch("/api/v1/admin/projects/" + projectId + "/publish")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"published\":false}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.published").value(false));

        mockMvc.perform(get("/api/v1/projects/1-kanal-house-samundri"))
                .andExpect(status().isNotFound());

        // Cannot delete media while still referenced by project
        mockMvc.perform(delete("/api/v1/admin/media/" + mediaA)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isConflict());

        // Media listing reports referenceCount and unusedOnly=true isolates orphaned files
        MockMultipartFile orphanFile = new MockMultipartFile("file", "orphan.png", "image/png", createSamplePng(400, 300));
        long orphanMedia = objectMapper.readTree(mockMvc.perform(multipart("/api/v1/admin/media")
                        .file(orphanFile)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString()).get("id").asLong();

        MvcResult allMediaRes = mockMvc.perform(get("/api/v1/admin/media")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode allMediaContent = objectMapper.readTree(allMediaRes.getResponse().getContentAsString()).get("content");
        boolean verifiedMediaAInUse = false;
        for (JsonNode item : allMediaContent) {
            if (item.get("id").asLong() == mediaA) {
                assertThat(item.get("referenceCount").asLong()).isGreaterThanOrEqualTo(1L);
                verifiedMediaAInUse = true;
            }
        }
        assertThat(verifiedMediaAInUse).isTrue();

        MvcResult unusedMediaRes = mockMvc.perform(get("/api/v1/admin/media")
                        .param("unusedOnly", "true")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode unusedContent = objectMapper.readTree(unusedMediaRes.getResponse().getContentAsString()).get("content");
        boolean foundOrphan = false;
        for (JsonNode item : unusedContent) {
            long id = item.get("id").asLong();
            assertThat(id).isNotEqualTo(mediaA);
            assertThat(item.get("referenceCount").asLong()).isZero();
            if (id == orphanMedia) {
                foundOrphan = true;
            }
        }
        assertThat(foundOrphan).isTrue();

        mockMvc.perform(delete("/api/v1/admin/media/" + orphanMedia)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        // Delete project first, then delete uploaded media cleanly
        mockMvc.perform(delete("/api/v1/admin/projects/" + projectId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(delete("/api/v1/admin/media/" + mediaA)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());
        mockMvc.perform(delete("/api/v1/admin/media/" + mediaB)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());
    }

    @Test
    void teamTestimonialsAndLeadsWithRateLimitWork() throws Exception {
        String adminToken = loginAs(UserType.ADMIN);

        // Team CRUD & public visibility
        mockMvc.perform(post("/api/v1/admin/team")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Engr. Muhammad Nadeem",
                                "roleTitle", "Chief Executive Officer",
                                "department", "LEADERSHIP",
                                "displayOrder", 1,
                                "published", true
                        ))))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/admin/team")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Hidden Member",
                                "roleTitle", "Advisor",
                                "department", "LEADERSHIP",
                                "displayOrder", 2,
                                "published", false
                        ))))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/team"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].name").value("Engr. Muhammad Nadeem"));

        // Testimonials CRUD & public visibility
        mockMvc.perform(post("/api/v1/admin/testimonials")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "clientName", "Ahmed Raza",
                                "projectLabel", "14 Marla Residential House, Islamabad",
                                "rating", 5,
                                "quote", "Delivered on schedule with great structural quality.",
                                "featured", true,
                                "published", true,
                                "displayOrder", 1
                        ))))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/testimonials?featured=true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].rating").value(5));

        // Leads submission + admin management + IP rate limit (3 requests max in test profile)
        String leadPayload = objectMapper.writeValueAsString(Map.of(
                "name", "Bilal Khan",
                "email", "bilal@example.com",
                "phone", "+923121955286",
                "serviceType", "Construction",
                "location", "Bahria Town, Rawalpindi",
                "message", "Looking for a turnkey 1 Kanal grey structure quote."
        ));

        MvcResult leadRes = mockMvc.perform(post("/api/v1/leads")
                        .header("X-Forwarded-For", "203.0.113.42")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(leadPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andReturn();
        long leadId = objectMapper.readTree(leadRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(patch("/api/v1/admin/leads/" + leadId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CONTACTED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONTACTED"));

        // 2nd and 3rd requests succeed; 4th triggers 429 Too Many Requests
        mockMvc.perform(post("/api/v1/leads")
                        .header("X-Forwarded-For", "203.0.113.42")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(leadPayload))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/leads")
                        .header("X-Forwarded-For", "203.0.113.42")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(leadPayload))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/leads")
                        .header("X-Forwarded-For", "203.0.113.42")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(leadPayload))
                .andExpect(status().isTooManyRequests());

        // Email-only inquiry submission without phone succeeds cleanly
        String emailOnlyPayload = objectMapper.writeValueAsString(Map.of(
                "name", "Sana Tariq",
                "email", "sana@example.com",
                "serviceType", "Collaboration / Partnership",
                "location", "Islamabad",
                "message", "Interested in collaborating on architectural finishes supply."
        ));
        mockMvc.perform(post("/api/v1/leads")
                        .header("X-Forwarded-For", "203.0.113.77")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(emailOnlyPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber());

        // Callback consultation submission accepting both 0319... and 319... formats
        String callbackLocalZeroPayload = objectMapper.writeValueAsString(Map.of(
                "name", "Usman Tariq",
                "phone", "0319 1234567",
                "serviceType", "Free Consultation · Home Build",
                "location", "Rawalpindi"
        ));
        mockMvc.perform(post("/api/v1/leads")
                        .header("X-Forwarded-For", "203.0.113.88")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(callbackLocalZeroPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber());

        String callbackWithoutZeroPayload = objectMapper.writeValueAsString(Map.of(
                "name", "Hammad Raza",
                "phone", "319 1234567",
                "serviceType", "Free Consultation · Grey Structure",
                "location", "Lahore"
        ));
        mockMvc.perform(post("/api/v1/leads")
                        .header("X-Forwarded-For", "203.0.113.89")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(callbackWithoutZeroPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber());

        // Reject invalid Pakistani mobile prefixes, short numbers, or repeated placeholders
        String[] invalidPhones = {"03811234567", "31912345", "+923000000000", "1234567890"};
        for (int i = 0; i < invalidPhones.length; i++) {
            mockMvc.perform(post("/api/v1/leads")
                            .header("X-Forwarded-For", "203.0.113." + (90 + i))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(Map.of(
                                    "name", "Invalid Phone Test",
                                    "phone", invalidPhones[i],
                                    "location", "Lahore"
                            ))))
                    .andExpect(status().isBadRequest());
        }

        // Reject misspelled, non-Punjab, non-city, or empty locations on Free Consultation popup leads
        String[] invalidConsultationCities = {"Rawlpindi", "Karachi", "Peshawar", "1 Kanal Residential House", "   "};
        for (int i = 0; i < invalidConsultationCities.length; i++) {
            mockMvc.perform(post("/api/v1/leads")
                            .header("X-Forwarded-For", "203.0.113." + (100 + i))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(Map.of(
                                    "name", "Invalid City Test",
                                    "phone", "03191234567",
                                    "channel", "CONSULTATION_POPUP",
                                    "location", invalidConsultationCities[i]
                            ))))
                    .andExpect(status().isBadRequest());
        }

        // Canonicalizes case-insensitive defined Punjab city keyword on Free Consultation lead
        mockMvc.perform(post("/api/v1/leads")
                        .header("X-Forwarded-For", "203.0.113.110")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Hamza Ali",
                                "phone", "03191234567",
                                "serviceType", "Free Consultation · Commercial",
                                "channel", "CONSULTATION_POPUP",
                                "location", "  dg khan  "
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber());

        // Admin inbox strictly separates Home Free Consultation callbacks from Contact email inquiries
        String consultationListJson = mockMvc.perform(get("/api/v1/admin/leads?channel=CONSULTATION_POPUP")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        assertThat(consultationListJson)
                .contains("Usman Tariq")
                .contains("Hammad Raza")
                .contains("Hamza Ali")
                .contains("Dera Ghazi Khan")
                .doesNotContain("Sana Tariq");

        String emailListJson = mockMvc.perform(get("/api/v1/admin/leads?channel=CONTACT_EMAIL")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        assertThat(emailListJson)
                .contains("Sana Tariq")
                .contains("Bilal Khan")
                .doesNotContain("Usman Tariq");

        // Marking a consultation as VERIFIED with an admin response comment persists and exports in Verified CSV
        long usmanId = objectMapper.readTree(consultationListJson).get("content").get(0).get("id").asLong();
        mockMvc.perform(patch("/api/v1/admin/leads/" + usmanId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "status", "VERIFIED",
                                "adminComment", "Verified 10 Marla residential plot in Rawalpindi; shared grey structure rate."
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("VERIFIED"))
                .andExpect(jsonPath("$.adminComment")
                        .value("Verified 10 Marla residential plot in Rawalpindi; shared grey structure rate."));

        String csvContent = mockMvc.perform(get("/api/v1/admin/leads/export?channel=CONSULTATION_POPUP&status=VERIFIED")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        assertThat(csvContent)
                .contains("Verification Comment / Response")
                .contains("+92 319 1234567")
                .contains("Verified 10 Marla residential plot in Rawalpindi; shared grey structure rate.")
                .doesNotContain("Sana Tariq");

        // Reject inquiry if both phone and email are omitted
        mockMvc.perform(post("/api/v1/leads")
                        .header("X-Forwarded-For", "203.0.113.99")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "No Contact",
                                "location", "Lahore"
                        ))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void testimonialDisplayOrderAdjustsSiblingsAutomatically() throws Exception {
        String adminToken = loginAs(UserType.ADMIN);

        long id1 = createTestimonialForOrderTest(adminToken, "Client One", 1);
        long id2 = createTestimonialForOrderTest(adminToken, "Client Two", 2);
        long id3 = createTestimonialForOrderTest(adminToken, "Client Three", 3);

        // Moving Client Three to position 1 shifts One -> 2 and Two -> 3
        mockMvc.perform(put("/api/v1/admin/testimonials/" + id3)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "clientName", "Client Three",
                                "rating", 5,
                                "quote", "Review for Client Three",
                                "featured", true,
                                "published", true,
                                "displayOrder", 1
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.displayOrder").value(1));

        mockMvc.perform(get("/api/v1/testimonials"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(id3))
                .andExpect(jsonPath("$[0].displayOrder").value(1))
                .andExpect(jsonPath("$[1].id").value(id1))
                .andExpect(jsonPath("$[1].displayOrder").value(2))
                .andExpect(jsonPath("$[2].id").value(id2))
                .andExpect(jsonPath("$[2].displayOrder").value(3));

        // Inserting a new review at position 2 shifts Two/One accordingly
        long id4 = createTestimonialForOrderTest(adminToken, "Inserted Second", 2);

        mockMvc.perform(get("/api/v1/testimonials"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(id3))
                .andExpect(jsonPath("$[1].id").value(id4))
                .andExpect(jsonPath("$[1].displayOrder").value(2))
                .andExpect(jsonPath("$[2].id").value(id1))
                .andExpect(jsonPath("$[2].displayOrder").value(3))
                .andExpect(jsonPath("$[3].id").value(id2))
                .andExpect(jsonPath("$[3].displayOrder").value(4));

        // Deleting position 2 closes the gap cleanly back into 1..3
        mockMvc.perform(delete("/api/v1/admin/testimonials/" + id4)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/testimonials"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0].displayOrder").value(1))
                .andExpect(jsonPath("$[1].id").value(id1))
                .andExpect(jsonPath("$[1].displayOrder").value(2))
                .andExpect(jsonPath("$[2].id").value(id2))
                .andExpect(jsonPath("$[2].displayOrder").value(3));
    }

    private long createTestimonialForOrderTest(String adminToken, String name, int displayOrder) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/admin/testimonials")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "clientName", name,
                                "rating", 5,
                                "quote", "Review for " + name,
                                "featured", true,
                                "published", true,
                                "displayOrder", displayOrder
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("id").asLong();
    }

    @Test
    void teamRoleGroupsCanBeCreatedAndAssignedExceptLeadership() throws Exception {
        String adminToken = loginAs(UserType.ADMIN);

        MvcResult rolesResult = mockMvc.perform(get("/api/v1/team/roles"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].code").value("LEADERSHIP"))
                .andExpect(jsonPath("$[0].locked").value(true))
                .andExpect(jsonPath("$[0].displayOrder").value(1))
                .andReturn();

        JsonNode initialRoles = objectMapper.readTree(rolesResult.getResponse().getContentAsString());
        assertThat(initialRoles).isNotEmpty();
        long leadershipId = initialRoles.get(0).get("id").asLong();
        boolean hasMarketing = false;
        for (JsonNode role : initialRoles) {
            if ("MARKETING".equals(role.get("code").asText())) {
                hasMarketing = true;
                break;
            }
        }
        assertThat(hasMarketing).isTrue();

        // Leadership cannot be deleted
        mockMvc.perform(delete("/api/v1/admin/team/roles/" + leadershipId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isBadRequest());

        // Create a custom role group below Leadership
        MvcResult createRoleRes = mockMvc.perform(post("/api/v1/admin/team/roles")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "label", "Quality Assurance",
                                "displayOrder", 2
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value("QUALITY_ASSURANCE"))
                .andExpect(jsonPath("$.label").value("Quality Assurance"))
                .andExpect(jsonPath("$.locked").value(false))
                .andExpect(jsonPath("$.displayOrder").value(2))
                .andReturn();

        long qaRoleId = objectMapper.readTree(createRoleRes.getResponse().getContentAsString()).get("id").asLong();

        // Assign a new team member to the custom role group with optional LinkedIn URL
        MvcResult createMemberRes = mockMvc.perform(post("/api/v1/admin/team")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Engr. Tariq Mahmood",
                                "roleTitle", "QA/QC Lead",
                                "department", "QUALITY_ASSURANCE",
                                "bio", "Oversees concrete cube testing and MEP commissioning.",
                                "linkedinUrl", "www.linkedin.com/in/tariq-mahmood-eng",
                                "displayOrder", 1,
                                "published", true
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.department").value("QUALITY_ASSURANCE"))
                .andExpect(jsonPath("$.linkedinUrl").value("https://www.linkedin.com/in/tariq-mahmood-eng"))
                .andReturn();

        long memberId = objectMapper.readTree(createMemberRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(get("/api/v1/team")
                        .param("department", "QUALITY_ASSURANCE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Engr. Tariq Mahmood"))
                .andExpect(jsonPath("$[0].department").value("QUALITY_ASSURANCE"))
                .andExpect(jsonPath("$[0].linkedinUrl").value("https://www.linkedin.com/in/tariq-mahmood-eng"));

        // Invalid / non-LinkedIn URLs are rejected
        mockMvc.perform(put("/api/v1/admin/team/" + memberId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Engr. Tariq Mahmood",
                                "roleTitle", "QA/QC Lead",
                                "department", "QUALITY_ASSURANCE",
                                "linkedinUrl", "javascript:alert(1)",
                                "displayOrder", 1,
                                "published", true
                        ))))
                .andExpect(status().isBadRequest());

        // Clearing LinkedIn URL resets field to null cleanly
        mockMvc.perform(put("/api/v1/admin/team/" + memberId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Engr. Tariq Mahmood",
                                "roleTitle", "QA/QC Lead",
                                "department", "QUALITY_ASSURANCE",
                                "linkedinUrl", "",
                                "displayOrder", 1,
                                "published", true
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.linkedinUrl").isEmpty());

        // Deleting an assigned custom role fails with 409 Conflict
        mockMvc.perform(delete("/api/v1/admin/team/roles/" + qaRoleId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isConflict());

        // Once the member is removed, deleting the custom role succeeds cleanly
        mockMvc.perform(delete("/api/v1/admin/team/" + memberId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(delete("/api/v1/admin/team/roles/" + qaRoleId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());
    }

    @Test
    void partnerBrandsUploadMediaProtectionSequencingAndEmptyStateWork() throws Exception {
        String adminToken = loginAs(UserType.ADMIN);
        String regularToken = loginAs(UserType.REGULAR);

        // Initially zero brands published
        mockMvc.perform(get("/api/v1/brands"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        // Regular user cannot manage partner brands
        mockMvc.perform(get("/api/v1/admin/brands")
                        .header("Authorization", "Bearer " + regularToken))
                .andExpect(status().isForbidden());

        byte[] pngBytes = createSamplePng(320, 120);
        MvcResult uploadRes = mockMvc.perform(multipart("/api/v1/admin/media")
                        .file(new MockMultipartFile("file", "partner-logo.png", "image/png", pngBytes))
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andReturn();

        JsonNode mediaJson = objectMapper.readTree(uploadRes.getResponse().getContentAsString());
        long logoMediaId = mediaJson.get("id").asLong();

        try {
            // Invalid javascript URL rejected
            mockMvc.perform(post("/api/v1/admin/brands")
                            .header("Authorization", "Bearer " + adminToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(Map.of(
                                    "name", "Maple Leaf Cement",
                                    "websiteUrl", "javascript:alert(1)",
                                    "logoMediaId", logoMediaId,
                                    "displayOrder", 1,
                                    "published", true
                            ))))
                    .andExpect(status().isBadRequest());

            // Valid brand creation normalizes missing scheme and populates public marquee endpoint
            MvcResult createRes = mockMvc.perform(post("/api/v1/admin/brands")
                            .header("Authorization", "Bearer " + adminToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(Map.of(
                                    "name", "Maple Leaf Cement",
                                    "websiteUrl", "www.mlcf.com.pk",
                                    "logoMediaId", logoMediaId,
                                    "displayOrder", 1,
                                    "published", true
                            ))))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.name").value("Maple Leaf Cement"))
                    .andExpect(jsonPath("$.websiteUrl").value("https://www.mlcf.com.pk"))
                    .andReturn();

            long brandId = objectMapper.readTree(createRes.getResponse().getContentAsString()).get("id").asLong();

            mockMvc.perform(get("/api/v1/brands"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.length()").value(1))
                    .andExpect(jsonPath("$[0].logo.url").isNotEmpty());

            // Referenced logo media cannot be deleted while attached to partner brand
            mockMvc.perform(delete("/api/v1/admin/media/" + logoMediaId)
                            .header("Authorization", "Bearer " + adminToken))
                    .andExpect(status().isConflict());

            // Unpublishing removes brand from public marquee bar while keeping it in admin list
            mockMvc.perform(put("/api/v1/admin/brands/" + brandId)
                            .header("Authorization", "Bearer " + adminToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(Map.of(
                                    "name", "Maple Leaf Cement",
                                    "websiteUrl", "",
                                    "logoMediaId", logoMediaId,
                                    "displayOrder", 1,
                                    "published", false
                            ))))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.published").value(false))
                    .andExpect(jsonPath("$.websiteUrl").isEmpty());

            mockMvc.perform(get("/api/v1/brands"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.length()").value(0));

            mockMvc.perform(delete("/api/v1/admin/brands/" + brandId)
                            .header("Authorization", "Bearer " + adminToken))
                    .andExpect(status().isNoContent());

            mockMvc.perform(delete("/api/v1/admin/media/" + logoMediaId)
                            .header("Authorization", "Bearer " + adminToken))
                    .andExpect(status().isNoContent());
        } finally {
            String key = mediaJson.get("url").asText();
            if (key.startsWith("/uploads/")) {
                Files.deleteIfExists(Paths.get(uploadDir, key.substring("/uploads/".length())));
            }
            String thumbKey = mediaJson.get("thumbUrl").asText();
            if (thumbKey.startsWith("/uploads/")) {
                Files.deleteIfExists(Paths.get(uploadDir, thumbKey.substring("/uploads/".length())));
            }
        }
    }
}
