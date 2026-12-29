package com.muhaimintech.boilerplate.seo.controller;

import com.muhaimintech.boilerplate.portfolio.model.Project;
import com.muhaimintech.boilerplate.portfolio.service.ProjectService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
public class SeoController {

    private static final List<String> STATIC_ROUTES = List.of(
            "/",
            "/about",
            "/services",
            "/projects",
            "/testimonials",
            "/consultation",
            "/contact"
    );

    private final ProjectService projectService;
    private final String siteBaseUrl;

    public SeoController(
            ProjectService projectService,
            @Value("${app.site.base-url:https://www.khitameraat.com}") String siteBaseUrl
    ) {
        this.projectService = projectService;
        this.siteBaseUrl = siteBaseUrl.endsWith("/")
                ? siteBaseUrl.substring(0, siteBaseUrl.length() - 1)
                : siteBaseUrl;
    }

    @GetMapping(value = "/robots.txt", produces = MediaType.TEXT_PLAIN_VALUE)
    public ResponseEntity<String> robotsTxt() {
        String body = """
                User-agent: *
                Allow: /
                Disallow: /admin
                Disallow: /api/

                Sitemap: %s/sitemap.xml
                """.formatted(siteBaseUrl);
        return ResponseEntity.ok(body);
    }

    @GetMapping(value = "/sitemap.xml", produces = MediaType.APPLICATION_XML_VALUE)
    public ResponseEntity<String> sitemapXml() {
        StringBuilder xml = new StringBuilder();
        xml.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
        xml.append("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n");

        for (String route : STATIC_ROUTES) {
            xml.append("  <url><loc>")
                    .append(escapeXml(siteBaseUrl + route))
                    .append("</loc></url>\n");
        }

        DateTimeFormatter dateFmt = DateTimeFormatter.ISO_LOCAL_DATE.withZone(ZoneOffset.UTC);
        for (Project project : projectService.listPublishedForSitemap()) {
            xml.append("  <url><loc>")
                    .append(escapeXml(siteBaseUrl + "/projects/" + project.getSlug()))
                    .append("</loc>");
            if (project.getUpdatedAt() != null) {
                xml.append("<lastmod>").append(dateFmt.format(project.getUpdatedAt())).append("</lastmod>");
            }
            xml.append("</url>\n");
        }

        xml.append("</urlset>\n");
        return ResponseEntity.ok(xml.toString());
    }

    private String escapeXml(String input) {
        return input
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&apos;");
    }
}
