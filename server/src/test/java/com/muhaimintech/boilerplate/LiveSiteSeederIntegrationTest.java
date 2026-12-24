package com.muhaimintech.boilerplate;

import com.muhaimintech.boilerplate.content.model.TeamMember;
import com.muhaimintech.boilerplate.content.model.Testimonial;
import com.muhaimintech.boilerplate.content.repository.TeamMemberRepository;
import com.muhaimintech.boilerplate.content.repository.TeamRoleGroupRepository;
import com.muhaimintech.boilerplate.content.repository.TestimonialRepository;
import com.muhaimintech.boilerplate.leads.repository.LeadInquiryRepository;
import com.muhaimintech.boilerplate.media.model.MediaAsset;
import com.muhaimintech.boilerplate.media.repository.MediaAssetRepository;
import com.muhaimintech.boilerplate.portfolio.repository.ProjectRepository;
import com.muhaimintech.boilerplate.seed.LiveSiteSeeder;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.TestPropertySource;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "app.seed.enabled=true",
        "spring.datasource.url=jdbc:h2:mem:khitameraat_seed_test;MODE=MySQL;DATABASE_TO_LOWER=TRUE;NON_KEYWORDS=USER;DB_CLOSE_DELAY=-1"
})
class LiveSiteSeederIntegrationTest {

    @TempDir
    static Path tempUploadDir;

    @DynamicPropertySource
    static void registerTempMediaDir(DynamicPropertyRegistry registry) {
        registry.add("app.media.upload-dir", () -> tempUploadDir.toAbsolutePath().toString());
    }

    @Autowired
    private LiveSiteSeeder liveSiteSeeder;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private TeamMemberRepository teamMemberRepository;

    @Autowired
    private TeamRoleGroupRepository teamRoleGroupRepository;

    @Autowired
    private TestimonialRepository testimonialRepository;

    @Autowired
    private MediaAssetRepository mediaAssetRepository;

    @Autowired
    private LeadInquiryRepository leadInquiryRepository;

    @Test
    void freshBootSeedsCleanInitialSiteContentOfflineAndIsIdempotent() {
        assertThat(projectRepository.count()).isEqualTo(5);
        assertThat(teamRoleGroupRepository.count()).isEqualTo(5);
        assertThat(teamMemberRepository.count()).isEqualTo(10);
        assertThat(testimonialRepository.count()).isEqualTo(6);
        assertThat(mediaAssetRepository.count()).isEqualTo(53);
        assertThat(leadInquiryRepository.count()).isZero();

        List<TeamMember> team = teamMemberRepository.findAllByOrderByDisplayOrderAscIdAsc();
        assertThat(team)
                .anySatisfy(m -> {
                    assertThat(m.getName()).isEqualTo("Muhammad Nabeer");
                    assertThat(m.getDepartment()).isEqualTo("MARKETING");
                });
        assertThat(team).allSatisfy(m -> assertThat(m.getPhotoMedia()).isNotNull());

        List<Testimonial> reviews = testimonialRepository.findAllByOrderByDisplayOrderAscIdAsc();
        assertThat(reviews)
                .hasSize(6)
                .allSatisfy(r -> {
                    assertThat(r.isFeatured()).isTrue();
                    assertThat(r.isPublished()).isTrue();
                    assertThat(r.getClientName()).doesNotContainIgnoringCase("Test");
                });

        List<MediaAsset> assets = mediaAssetRepository.findAll();
        assertThat(assets)
                .hasSize(53)
                .allSatisfy(asset -> {
                    assertThat(Files.exists(tempUploadDir.resolve(asset.getStorageKey()))).isTrue();
                    assertThat(Files.exists(tempUploadDir.resolve(asset.getThumbStorageKey()))).isTrue();
                });

        // Re-running seeder must be a safe no-op without duplicating records or media files
        liveSiteSeeder.run();
        assertThat(projectRepository.count()).isEqualTo(5);
        assertThat(teamMemberRepository.count()).isEqualTo(10);
        assertThat(testimonialRepository.count()).isEqualTo(6);
        assertThat(mediaAssetRepository.count()).isEqualTo(53);
        assertThat(leadInquiryRepository.count()).isZero();
    }
}
