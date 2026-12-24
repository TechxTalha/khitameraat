package com.muhaimintech.boilerplate.seed;

import com.muhaimintech.boilerplate.content.dto.ContentDtos.TeamMemberRequestDto;
import com.muhaimintech.boilerplate.content.dto.ContentDtos.TestimonialRequestDto;
import com.muhaimintech.boilerplate.content.repository.TeamMemberRepository;
import com.muhaimintech.boilerplate.content.repository.TestimonialRepository;
import com.muhaimintech.boilerplate.content.service.ContentService;
import com.muhaimintech.boilerplate.media.dto.MediaAssetResponseDto;
import com.muhaimintech.boilerplate.media.service.MediaService;
import com.muhaimintech.boilerplate.portfolio.dto.ProjectRequestDto;
import com.muhaimintech.boilerplate.portfolio.dto.ProjectRequestDto.ProjectImageItemDto;
import com.muhaimintech.boilerplate.portfolio.repository.ProjectRepository;
import com.muhaimintech.boilerplate.portfolio.service.ProjectService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URI;
import java.net.URISyntaxException;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Component
@Profile("seed-live")
public class LiveSiteSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(LiveSiteSeeder.class);
    private static final String LIVE_HOST = "www.khitameraat.com";

    private final MediaService mediaService;
    private final ProjectService projectService;
    private final ContentService contentService;
    private final ProjectRepository projectRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final TestimonialRepository testimonialRepository;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(15))
            .followRedirects(HttpClient.Redirect.NORMAL)
            .build();

    public LiveSiteSeeder(
            MediaService mediaService,
            ProjectService projectService,
            ContentService contentService,
            ProjectRepository projectRepository,
            TeamMemberRepository teamMemberRepository,
            TestimonialRepository testimonialRepository
    ) {
        this.mediaService = mediaService;
        this.projectService = projectService;
        this.contentService = contentService;
        this.projectRepository = projectRepository;
        this.teamMemberRepository = teamMemberRepository;
        this.testimonialRepository = testimonialRepository;
    }

    @Override
    public void run(String... args) {
        log.info("=== LiveSiteSeeder starting against local storage & MySQL ===");
        seedProjectsIfEmpty();
        seedTeamIfEmpty();
        seedTestimonialsIfEmpty();
        projectService.normalizeDisplayOrders();
        contentService.normalizeDisplayOrders();
        log.info("=== LiveSiteSeeder finished cleanly ===");
    }

    private void seedProjectsIfEmpty() {
        if (projectRepository.count() > 0) {
            log.info("Skipping projects seed: {} project(s) already present.", projectRepository.count());
            return;
        }

        List<SeedProjectSpec> specs = List.of(
                new SeedProjectSpec(
                        "1 Kanal Residential House, Samundri, Faisalabad",
                        "1-kanal-residential-house-samundri-faisalabad",
                        "RESIDENTIAL",
                        "COMPLETED",
                        "Samundri, Faisalabad",
                        "1 Kanal",
                        2024,
                        "A luxurious residential project featuring modern architecture and premium finishes.",
                        "Complete architectural execution and turnkey finishing for a 1 Kanal family residence in Samundri, Faisalabad — engineered with double-height living volumes, balanced natural daylight, reinforced concrete framing, and bespoke facade cladding.",
                        true,
                        1,
                        "/projects/1 Kanal Residential House, Samundri, Faislabad",
                        List.of(
                                "IMG_1078.jpg", "IMG_1104.jpg", "IMG_1106.jpg", "IMG_1114.jpg",
                                "IMG_1120.jpg", "IMG_1122.jpg", "IMG_1126.jpg", "IMG_1131.jpg",
                                "IMG_1146.jpg", "IMG_1155.jpg", "IMG_1179.jpg", "IMG_1182.jpg",
                                "IMG_1185.jpg", "IMG_1187.jpg", "IMG_1199.jpg", "IMG_1205.jpg",
                                "IMG_1212.jpg", "IMG_1218.jpg", "IMG_1240.jpg"
                        )
                ),
                new SeedProjectSpec(
                        "10 Marla Madrissa (College of Shariah and Islamic Sciences), Samundri, Faisalabad",
                        "10-marla-madrissa-college-shariah-samundri-faisalabad",
                        "COMMERCIAL",
                        "COMPLETED",
                        "Samundri, Faisalabad",
                        "10 Marla",
                        2024,
                        "Islamic educational institution designed with traditional and modern elements.",
                        "Institutional building housing lecture halls, administrative offices, and prayer spaces crafted around durable structural masonry, acoustic clarity, and timeless Islamic geometric detailing.",
                        true,
                        2,
                        "/projects/10 Marla Madrissa (College of Shariah and Islamic Sciences), Samundri, Faislabad",
                        List.of("IMG_4668.jpg", "IMG_5165.jpg", "IMG_5167.jpg")
                ),
                new SeedProjectSpec(
                        "14 Marla Residential House, Korang Town, Islamabad",
                        "14-marla-residential-house-korang-town-islamabad",
                        "RESIDENTIAL",
                        "COMPLETED",
                        "Korang Town, Islamabad",
                        "14 Marla",
                        2024,
                        "Contemporary residential design with spacious layouts and elegant interiors.",
                        "Custom-engineered 14 Marla residence in Korang Town, Islamabad combining clean cantilevered elevations, concealed MEP rough-ins, and high-spec interior woodwork and tiling.",
                        true,
                        3,
                        "/projects/14 Marla Residential House, Korang Town, Islamabad",
                        List.of(
                                "IMG_0994.jpg", "IMG_0998.jpg", "IMG_1001.jpg", "IMG_1008.jpg",
                                "IMG_1010.jpg", "IMG_1014.jpg", "IMG_1028.jpg", "IMG_5166.jpg"
                        )
                ),
                new SeedProjectSpec(
                        "7 Marla Residential House, Samundri, Faisalabad",
                        "7-marla-residential-house-samundri-faisalabad",
                        "RESIDENTIAL",
                        "COMPLETED",
                        "Samundri, Faisalabad",
                        "7 Marla",
                        2024,
                        "Efficient space utilization in a compact yet comfortable residential design.",
                        "Smart urban family residence maximizing every square foot across sunlit bedrooms, open kitchen flow, and durable modern facade materials.",
                        true,
                        4,
                        "/projects/7 Marla Residential House, Samundri, Faislabad",
                        List.of(
                                "samundri1.png", "samundri2.png", "samundri3.png", "samundri4.png",
                                "samundri5.png", "samundri6.png", "samundri7.png", "samundri8.png",
                                "samundri9.png", "samundri10.png"
                        )
                ),
                new SeedProjectSpec(
                        "7 Marla Residential House, Zafarwal Road, Narowal",
                        "7-marla-residential-house-zafarwal-road-narowal",
                        "RESIDENTIAL",
                        "COMPLETED",
                        "Zafarwal Road, Narowal",
                        "7 Marla",
                        2024,
                        "Modern family home with optimized living spaces and contemporary aesthetics.",
                        "Turnkey residential build in Narowal delivering clean architectural lines, thermally considered roofing insulation, and disciplined site quality from foundation to handover.",
                        false,
                        5,
                        "/projects/7 Marla Residential House, Zafarwal Road, Narowal",
                        List.of("IMG_6118.jpg", "IMG_6119.png", "IMG_6170.jpg")
                )
        );

        for (SeedProjectSpec spec : specs) {
            List<ProjectImageItemDto> gallery = new ArrayList<>();
            Long coverId = null;

            for (int i = 0; i < spec.files().size(); i++) {
                String filename = spec.files().get(i);
                String remotePath = spec.remoteFolder() + "/" + filename;
                MediaAssetResponseDto uploaded = downloadAndStoreImage(
                        remotePath,
                        filename,
                        spec.title() + " — View " + (i + 1)
                );
                if (i == 0) {
                    coverId = uploaded.id();
                }
                gallery.add(new ProjectImageItemDto(uploaded.id(), spec.title() + " (" + (i + 1) + ")"));
            }

            projectService.createProject(new ProjectRequestDto(
                    spec.title(),
                    spec.slug(),
                    spec.category(),
                    spec.status(),
                    spec.location(),
                    spec.areaLabel(),
                    spec.completionYear(),
                    spec.summary(),
                    spec.description(),
                    coverId,
                    spec.featured(),
                    true,
                    spec.displayOrder(),
                    gallery
            ));
            log.info("Seeded project '{}' with {} WebP gallery image(s).", spec.title(), gallery.size());
        }
    }

    private void seedTeamIfEmpty() {
        if (teamMemberRepository.count() > 0) {
            log.info("Skipping team seed: {} member(s) already present.", teamMemberRepository.count());
            return;
        }

        List<SeedTeamSpec> members = List.of(
                new SeedTeamSpec("Engr Muhammad Kabeer", "Chief Executive Officer (CEO)", "LEADERSHIP",
                        "Leading the company with strategic vision and innovation", "/team/kabeer.png", 1),
                new SeedTeamSpec("Engr Muhammad Ilman", "Chief Operational Officer (COO)", "LEADERSHIP",
                        "Overseeing daily operations and ensuring excellence", "/team/Ilman.png", 2),
                new SeedTeamSpec("Engr Haseeb Ali Khan", "Chief Technical Officer (CTO)", "LEADERSHIP",
                        "Driving technical innovation and quality standards", "/team/haseeb.png", 3),
                new SeedTeamSpec("Engr Muhammad Junaid", "Project Manager", "MANAGEMENT",
                        "Managing projects with precision and dedication", "/team/junaid.png", 4),
                new SeedTeamSpec("Engr Razaullah Khan", "Project Manager", "MANAGEMENT",
                        "Ensuring timely and quality project delivery", "/team/razaullahgandapur.png", 5),
                new SeedTeamSpec("Engr Shahid Ullah Khan", "Project Manager", "MANAGEMENT",
                        "Expert in project coordination and execution", "/team/shahidullahkhan.png", 6),
                new SeedTeamSpec("Engr Muhammad Nadeem Malik", "Construction Manager", "ENGINEERING",
                        "Leading construction operations with expertise", "/team/engrmuhammadnadeem.png", 7),
                new SeedTeamSpec("Engr Hamza Mehboob", "Construction Manager", "ENGINEERING",
                        "Ensuring quality in construction processes", "/team/hamzamehboob.png", 8),
                new SeedTeamSpec("Engr Mahira Zulfiqar", "HR Manager", "MANAGEMENT",
                        "Building and nurturing our talented team", "/team/mahira.png", 9),
                new SeedTeamSpec("Muhammad Nabeer", "Director Marketing", "MANAGEMENT",
                        "Driving brand growth and market presence", "/team/nabeer.png", 10)
        );

        for (SeedTeamSpec m : members) {
            MediaAssetResponseDto photo = downloadAndStoreImage(m.remotePath(), m.name(), m.name() + " — " + m.roleTitle());
            contentService.createTeamMember(new TeamMemberRequestDto(
                    m.name(),
                    m.roleTitle(),
                    m.department(),
                    m.bio(),
                    photo.id(),
                    m.displayOrder(),
                    true
            ));
            log.info("Seeded team member '{}' ({})", m.name(), m.department());
        }
    }

    private void seedTestimonialsIfEmpty() {
        if (testimonialRepository.count() > 0) {
            log.info("Skipping testimonials seed: {} record(s) already present.", testimonialRepository.count());
            return;
        }

        List<TestimonialRequestDto> reviews = List.of(
                new TestimonialRequestDto("Mr M Usman", "Residential Construction", 5,
                        "Outstanding work! KHI Tameraat exceeded our expectations with their professionalism and attention to detail. Our dream home became a reality thanks to their expertise.",
                        "January 2025", true, true, 1),
                new TestimonialRequestDto("Mr M Abbas", "Commercial Building", 5,
                        "Exceptional quality and timely delivery. The team was professional, responsive, and delivered exactly what we envisioned. Highly recommended for any construction project.",
                        "December 2024", true, true, 2),
                new TestimonialRequestDto("Mr Sakhawat Ali Khan", "Home Renovation", 5,
                        "The renovation of our house was handled brilliantly. Every detail was carefully executed, and the results are stunning. Thank you KHI Tameraat for the excellent work!",
                        "November 2024", true, true, 3),
                new TestimonialRequestDto("Mr Jasim", "Residential Project", 5,
                        "Working with KHI Tameraat was a pleasure. They maintained transparency throughout the project and delivered superior quality construction within the agreed timeline.",
                        "October 2024", true, true, 4),
                new TestimonialRequestDto("Mr Khalid Mehmood", "Construction Project", 5,
                        "Highly professional team with excellent craftsmanship. They understood our requirements perfectly and brought our vision to life. Couldn't be happier with the results!",
                        "September 2024", true, true, 5),
                new TestimonialRequestDto("Mr Affak", "Residential Development", 5,
                        "KHI Tameraat provided exceptional service from start to finish. Their expertise, dedication, and quality of work is unmatched. I highly recommend them for any construction needs.",
                        "August 2024", true, true, 6)
        );

        for (TestimonialRequestDto r : reviews) {
            contentService.createTestimonial(r);
        }
        log.info("Seeded {} client testimonials.", reviews.size());
    }

    private MediaAssetResponseDto downloadAndStoreImage(String remotePath, String displayName, String altText) {
        try {
            URI uri = new URI("https", LIVE_HOST, remotePath, null);
            HttpRequest request = HttpRequest.newBuilder(uri)
                    .timeout(Duration.ofSeconds(25))
                    .header("User-Agent", "KHITameraat-Seeder/1.0")
                    .GET()
                    .build();

            HttpResponse<byte[]> response = httpClient.send(request, HttpResponse.BodyHandlers.ofByteArray());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalStateException("HTTP " + response.statusCode() + " fetching " + uri);
            }

            String filename = remotePath.substring(remotePath.lastIndexOf('/') + 1);
            String lower = filename.toLowerCase(Locale.ROOT);
            String contentType = lower.endsWith(".png") ? "image/png"
                    : lower.endsWith(".webp") ? "image/webp"
                    : "image/jpeg";

            return mediaService.uploadImageBytes(response.body(), filename, contentType, altText, null);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrupted while downloading " + remotePath, ex);
        } catch (IOException | URISyntaxException ex) {
            throw new IllegalStateException("Failed to fetch and convert image for " + displayName + " (" + remotePath + ")", ex);
        }
    }

    private record SeedProjectSpec(
            String title,
            String slug,
            String category,
            String status,
            String location,
            String areaLabel,
            int completionYear,
            String summary,
            String description,
            boolean featured,
            int displayOrder,
            String remoteFolder,
            List<String> files
    ) {
    }

    private record SeedTeamSpec(
            String name,
            String roleTitle,
            String department,
            String bio,
            String remotePath,
            int displayOrder
    ) {
    }
}
