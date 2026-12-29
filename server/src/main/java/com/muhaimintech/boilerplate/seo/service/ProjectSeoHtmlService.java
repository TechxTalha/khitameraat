package com.muhaimintech.boilerplate.seo.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.muhaimintech.boilerplate.portfolio.dto.ProjectSummaryDto.ProjectDetailDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Renders HTML responses with dynamic SEO meta tags and JSON-LD for SSR-crawled dynamic project routes.
 */
@Service
public class ProjectSeoHtmlService {

    private static final Pattern TITLE_PATTERN = Pattern.compile("(?is)<title>.*?</title>");
    private static final Pattern DESCRIPTION_PATTERN = Pattern.compile("(?i)<meta\\s+name=\"description\"\\s+content=\"[^\"]*\"\\s*/?>");
    private static final Pattern ROBOTS_PATTERN = Pattern.compile("(?i)<meta\\s+name=\"robots\"\\s+content=\"[^\"]*\"\\s*/?>");
    private static final Pattern OG_TYPE_PATTERN = Pattern.compile("(?i)<meta\\s+property=\"og:type\"\\s+content=\"[^\"]*\"\\s*/?>");
    private static final Pattern OG_URL_PATTERN = Pattern.compile("(?i)<meta\\s+property=\"og:url\"\\s+content=\"[^\"]*\"\\s*/?>");
    private static final Pattern OG_TITLE_PATTERN = Pattern.compile("(?i)<meta\\s+property=\"og:title\"\\s+content=\"[^\"]*\"\\s*/?>");
    private static final Pattern OG_DESC_PATTERN = Pattern.compile("(?i)<meta\\s+property=\"og:description\"\\s+content=\"[^\"]*\"\\s*/?>");
    private static final Pattern OG_IMAGE_PATTERN = Pattern.compile("(?i)<meta\\s+property=\"og:image\"\\s+content=\"[^\"]*\"\\s*/?>");
    private static final Pattern OG_IMAGE_ALT_PATTERN = Pattern.compile("(?i)<meta\\s+property=\"og:image:alt\"\\s+content=\"[^\"]*\"\\s*/?>");
    private static final Pattern TWITTER_TITLE_PATTERN = Pattern.compile("(?i)<meta\\s+name=\"twitter:title\"\\s+content=\"[^\"]*\"\\s*/?>");
    private static final Pattern TWITTER_DESC_PATTERN = Pattern.compile("(?i)<meta\\s+name=\"twitter:description\"\\s+content=\"[^\"]*\"\\s*/?>");
    private static final Pattern TWITTER_IMAGE_PATTERN = Pattern.compile("(?i)<meta\\s+name=\"twitter:image\"\\s+content=\"[^\"]*\"\\s*/?>");
    private static final Pattern CANONICAL_PATTERN = Pattern.compile("(?i)<link\\s+rel=\"canonical\"\\s+href=\"[^\"]*\"\\s*/?>");
    private static final Pattern EXISTING_PAGE_JSONLD_PATTERN = Pattern.compile("(?is)\\s*<script[^>]*id=\"page-jsonld\"[^>]*>.*?</script>");
    private static final Pattern EXISTING_SSR_DATA_PATTERN = Pattern.compile("(?is)\\s*<script[^>]*id=\"__KHI_SSR_DATA__\"[^>]*>.*?</script>");
    private static final Pattern ROOT_CONTAINER_PATTERN = Pattern.compile("(?is)<div\\s+id=\"root\"[^>]*>.*?</div>");

    private final ObjectMapper objectMapper;
    private final String siteBaseUrl;
    private final String configuredWebRoot;

    public ProjectSeoHtmlService(
            ObjectMapper objectMapper,
            @Value("${app.site.base-url:https://www.khitameraat.com}") String siteBaseUrl,
            @Value("${app.site.web-root:/var/www/khitameraat}") String configuredWebRoot
    ) {
        this.objectMapper = objectMapper;
        this.siteBaseUrl = siteBaseUrl.endsWith("/")
                ? siteBaseUrl.substring(0, siteBaseUrl.length() - 1)
                : siteBaseUrl;
        this.configuredWebRoot = configuredWebRoot;
    }

    public String renderProjectPageHtml(ProjectDetailDto project) {
        String title = project.title().contains("KHI Tameraat")
                ? project.title()
                : project.title() + " | KHI Tameraat";
        String description = (project.summary() != null && !project.summary().isBlank())
                ? project.summary().trim()
                : "Architectural construction dossier delivered by KHI Tameraat (PVT) LTD.";
        String canonicalUrl = siteBaseUrl + "/projects/" + project.slug();
        String imagePath = resolveProjectImagePath(project);
        String ogImageUrl = toAbsoluteUrl(imagePath);
        String ogImageAlt = project.title()
                + (project.location() != null && !project.location().isBlank() ? " in " + project.location() : "")
                + " — KHI Tameraat";

        String html = readShellTemplate().orElseGet(this::defaultShellTemplate);
        html = EXISTING_PAGE_JSONLD_PATTERN.matcher(html).replaceAll("");
        html = EXISTING_SSR_DATA_PATTERN.matcher(html).replaceAll("");

        html = replaceOrInsertInHead(html, TITLE_PATTERN, "<title>" + escapeHtml(title) + "</title>");
        html = replaceOrInsertInHead(html, DESCRIPTION_PATTERN, metaTag("name", "description", description));
        html = replaceOrInsertInHead(html, ROBOTS_PATTERN, metaTag("name", "robots", "index, follow"));
        html = replaceOrInsertInHead(html, OG_TYPE_PATTERN, metaTag("property", "og:type", "article"));
        html = replaceOrInsertInHead(html, OG_URL_PATTERN, metaTag("property", "og:url", canonicalUrl));
        html = replaceOrInsertInHead(html, OG_TITLE_PATTERN, metaTag("property", "og:title", title));
        html = replaceOrInsertInHead(html, OG_DESC_PATTERN, metaTag("property", "og:description", description));
        html = replaceOrInsertInHead(html, OG_IMAGE_PATTERN, metaTag("property", "og:image", ogImageUrl));
        html = replaceOrInsertInHead(html, OG_IMAGE_ALT_PATTERN, metaTag("property", "og:image:alt", ogImageAlt));
        html = replaceOrInsertInHead(html, TWITTER_TITLE_PATTERN, metaTag("name", "twitter:title", title));
        html = replaceOrInsertInHead(html, TWITTER_DESC_PATTERN, metaTag("name", "twitter:description", description));
        html = replaceOrInsertInHead(html, TWITTER_IMAGE_PATTERN, metaTag("name", "twitter:image", ogImageUrl));
        html = replaceOrInsertInHead(
                html,
                CANONICAL_PATTERN,
                "<link rel=\"canonical\" href=\"" + escapeAttr(canonicalUrl) + "\" />"
        );

        String jsonLd = buildProjectJsonLd(project, description, canonicalUrl, ogImageUrl);
        String ssrPayload = buildProjectSsrDataScriptJson(project);
        html = html.replace(
                "</head>",
                "    <script id=\"page-jsonld\" type=\"application/ld+json\">" + jsonLd + "</script>\n"
                        + "    <script id=\"__KHI_SSR_DATA__\" type=\"application/json\">" + ssrPayload + "</script>\n  </head>"
        );

        String semanticBody = buildSemanticProjectMarkup(project, description, ogImageUrl, ogImageAlt);
        return ROOT_CONTAINER_PATTERN.matcher(html)
                .replaceFirst(Matcher.quoteReplacement("<div id=\"root\">" + semanticBody + "</div>"));
    }

    public String renderNotFoundHtml() {
        Optional<String> built404 = readWebRootFile("404.html");
        if (built404.isPresent()) {
            return replaceOrInsertInHead(built404.get(), ROBOTS_PATTERN, metaTag("name", "robots", "noindex, nofollow"));
        }

        String title = "Page Not Found | KHI Tameraat";
        String description = "The requested project page could not be found on khitameraat.com.";
        String html = readShellTemplate().orElseGet(this::defaultShellTemplate);
        html = EXISTING_PAGE_JSONLD_PATTERN.matcher(html).replaceAll("");
        html = EXISTING_SSR_DATA_PATTERN.matcher(html).replaceAll("");

        html = replaceOrInsertInHead(html, TITLE_PATTERN, "<title>" + escapeHtml(title) + "</title>");
        html = replaceOrInsertInHead(html, DESCRIPTION_PATTERN, metaTag("name", "description", description));
        html = replaceOrInsertInHead(html, ROBOTS_PATTERN, metaTag("name", "robots", "noindex, nofollow"));
        html = replaceOrInsertInHead(html, OG_TITLE_PATTERN, metaTag("property", "og:title", title));
        html = replaceOrInsertInHead(html, OG_DESC_PATTERN, metaTag("property", "og:description", description));
        html = replaceOrInsertInHead(
                html,
                CANONICAL_PATTERN,
                "<link rel=\"canonical\" href=\"" + escapeAttr(siteBaseUrl + "/404") + "\" />"
        );

        String fallbackMarkup = """
                <main style="max-width:48rem;margin:4rem auto;padding:2rem;text-align:center;font-family:sans-serif">
                  <h1>Page Not Found</h1>
                  <p>The architectural dossier you are looking for does not exist or may have been moved.</p>
                  <p><a href="/projects">Browse All Projects</a></p>
                </main>
                """;
        return ROOT_CONTAINER_PATTERN.matcher(html)
                .replaceFirst(Matcher.quoteReplacement("<div id=\"root\">" + fallbackMarkup + "</div>"));
    }

    private Optional<String> readShellTemplate() {
        Optional<String> shell = readWebRootFile("_shell.html");
        if (shell.isPresent()) {
            return shell;
        }
        return readWebRootFile("index.html");
    }

    private Optional<String> readWebRootFile(String filename) {
        List<Path> candidates = List.of(
                Path.of(configuredWebRoot, filename),
                Path.of("client", "dist", filename),
                Path.of("..", "client", "dist", filename)
        );
        for (Path candidate : candidates) {
            if (Files.isRegularFile(candidate)) {
                try {
                    return Optional.of(Files.readString(candidate, StandardCharsets.UTF_8));
                } catch (IOException ignored) {
                    // Fall through to next candidate or built-in template
                }
            }
        }
        return Optional.empty();
    }

    private String resolveProjectImagePath(ProjectDetailDto project) {
        if (project.coverImage() != null && project.coverImage().url() != null && !project.coverImage().url().isBlank()) {
            return project.coverImage().url();
        }
        if (project.gallery() != null && !project.gallery().isEmpty() && project.gallery().get(0).media() != null) {
            String firstGalleryUrl = project.gallery().get(0).media().url();
            if (firstGalleryUrl != null && !firstGalleryUrl.isBlank()) {
                return firstGalleryUrl;
            }
        }
        return "/images/hero-residence.webp";
    }

    private String buildProjectJsonLd(
            ProjectDetailDto project,
            String description,
            String canonicalUrl,
            String imageUrl
    ) {
        Map<String, Object> breadcrumbs = new LinkedHashMap<>();
        breadcrumbs.put("@context", "https://schema.org");
        breadcrumbs.put("@type", "BreadcrumbList");
        breadcrumbs.put("itemListElement", List.of(
                breadcrumbItem(1, "Home", siteBaseUrl + "/"),
                breadcrumbItem(2, "Projects", siteBaseUrl + "/projects"),
                breadcrumbItem(3, project.title(), canonicalUrl)
        ));

        Map<String, Object> creativeWork = new LinkedHashMap<>();
        creativeWork.put("@context", "https://schema.org");
        creativeWork.put("@type", "CreativeWork");
        creativeWork.put("name", project.title());
        creativeWork.put("description", description);
        creativeWork.put("url", canonicalUrl);
        creativeWork.put("image", imageUrl);
        if (project.location() != null && !project.location().isBlank()) {
            creativeWork.put("contentLocation", Map.of("@type", "Place", "name", project.location()));
        }
        if (project.completionYear() != null) {
            creativeWork.put("dateCreated", String.valueOf(project.completionYear()));
        }
        creativeWork.put("creator", Map.of("@id", siteBaseUrl + "/#organization"));

        try {
            return objectMapper.writeValueAsString(List.of(breadcrumbs, creativeWork)).replace("<", "\\u003c");
        } catch (JsonProcessingException ex) {
            return "[]";
        }
    }

    private String buildProjectSsrDataScriptJson(ProjectDetailDto project) {
        try {
            return objectMapper
                    .writeValueAsString(Map.of("project-detail:" + project.slug(), project))
                    .replace("<", "\\u003c");
        } catch (JsonProcessingException ex) {
            return "{}";
        }
    }

    private Map<String, Object> breadcrumbItem(int position, String name, String itemUrl) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("@type", "ListItem");
        item.put("position", position);
        item.put("name", name);
        item.put("item", itemUrl);
        return item;
    }

    private String buildSemanticProjectMarkup(
            ProjectDetailDto project,
            String description,
            String imageUrl,
            String imageAlt
    ) {
        List<String> metaParts = new ArrayList<>();
        if (project.category() != null) {
            metaParts.add(project.category().name());
        }
        if (project.status() != null) {
            metaParts.add(project.status().name());
        }
        if (project.location() != null && !project.location().isBlank()) {
            metaParts.add(project.location());
        }
        if (project.areaLabel() != null && !project.areaLabel().isBlank()) {
            metaParts.add(project.areaLabel());
        }

        StringBuilder sb = new StringBuilder();
        sb.append("<main style=\"max-width:64rem;margin:0 auto;padding:2rem 1rem\">");
        sb.append("<nav aria-label=\"Breadcrumb\"><a href=\"/projects\">Back to Built Portfolio</a></nav>");
        if (!metaParts.isEmpty()) {
            sb.append("<p>").append(escapeHtml(String.join(" · ", metaParts))).append("</p>");
        }
        sb.append("<h1>").append(escapeHtml(project.title())).append("</h1>");
        sb.append("<p>").append(escapeHtml(description)).append("</p>");
        sb.append("<img src=\"").append(escapeAttr(imageUrl)).append("\" alt=\"")
                .append(escapeAttr(imageAlt)).append("\" />");
        if (project.description() != null && !project.description().isBlank()) {
            sb.append("<article><p>").append(escapeHtml(project.description())).append("</p></article>");
        }
        sb.append("</main>");
        return sb.toString();
    }

    private String toAbsoluteUrl(String urlOrPath) {
        if (urlOrPath.startsWith("http://") || urlOrPath.startsWith("https://")) {
            return urlOrPath;
        }
        String normalized = urlOrPath.startsWith("/") ? urlOrPath : "/" + urlOrPath;
        return siteBaseUrl + normalized;
    }

    private String metaTag(String attrName, String attrValue, String content) {
        return "<meta " + attrName + "=\"" + escapeAttr(attrValue) + "\" content=\"" + escapeAttr(content) + "\" />";
    }

    private String replaceOrInsertInHead(String html, Pattern pattern, String replacement) {
        Matcher matcher = pattern.matcher(html);
        if (matcher.find()) {
            return matcher.replaceFirst(Matcher.quoteReplacement(replacement));
        }
        return html.replace("</head>", "    " + replacement + "\n  </head>");
    }

    private String defaultShellTemplate() {
        return """
                <!doctype html>
                <html lang="en">
                  <head>
                    <meta charset="UTF-8" />
                    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                    <title>KHI Tameraat</title>
                    <meta name="description" content="KHI Tameraat architectural portfolio." />
                    <meta name="robots" content="index, follow" />
                    <meta property="og:type" content="website" />
                    <meta property="og:site_name" content="KHI Tameraat (PVT) LTD" />
                    <meta property="og:url" content="https://www.khitameraat.com/" />
                    <meta property="og:title" content="KHI Tameraat" />
                    <meta property="og:description" content="KHI Tameraat architectural portfolio." />
                    <meta property="og:image" content="https://www.khitameraat.com/images/homepageimage.webp" />
                    <meta property="og:image:alt" content="KHI Tameraat architectural portfolio" />
                    <meta name="twitter:card" content="summary_large_image" />
                    <meta name="twitter:title" content="KHI Tameraat" />
                    <meta name="twitter:description" content="KHI Tameraat architectural portfolio." />
                    <meta name="twitter:image" content="https://www.khitameraat.com/images/homepageimage.webp" />
                    <link rel="canonical" href="https://www.khitameraat.com/" />
                  </head>
                  <body>
                    <div id="root"></div>
                  </body>
                </html>
                """;
    }

    private String escapeHtml(String value) {
        return value
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;");
    }

    private String escapeAttr(String value) {
        return escapeHtml(value).replace("\"", "&quot;");
    }
}
