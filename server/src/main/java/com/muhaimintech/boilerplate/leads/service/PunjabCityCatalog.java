package com.muhaimintech.boilerplate.leads.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

/**
 * Canonical registry of Punjab cities & towns (plus twin-city Islamabad) loaded from classpath JSON.
 * Used to validate Free Consultation city selections and prevent spelling fragmentation in analytics.
 */
@Component
public class PunjabCityCatalog {

    public record CityEntry(
            String name,
            String district,
            Boolean priority,
            List<String> aliases
    ) {
    }

    private static final String AMBIGUOUS_SENTINEL = "__AMBIGUOUS__";

    private final List<CityEntry> allCities;
    private final Map<String, String> exactLowerLookup;
    private final Map<String, String> collapsedLookup;
    private final Map<String, String> uniqueAliasLookup;

    public PunjabCityCatalog(ObjectMapper objectMapper) {
        List<CityEntry> loaded = loadCatalog(objectMapper);
        this.allCities = Collections.unmodifiableList(loaded);

        Map<String, String> exact = new LinkedHashMap<>();
        Map<String, String> collapsed = new LinkedHashMap<>();
        Map<String, String> aliases = new HashMap<>();

        for (CityEntry entry : loaded) {
            if (entry.name() == null || entry.name().isBlank()) continue;
            String canonical = entry.name().trim();
            exact.put(normalizeSpace(canonical), canonical);
            collapsed.put(collapse(canonical), canonical);

            if (entry.aliases() != null) {
                for (String alias : entry.aliases()) {
                    if (alias == null || alias.isBlank()) continue;
                    String aliasKey = normalizeSpace(alias);
                    String collapsedAliasKey = collapse(alias);
                    registerAlias(aliases, aliasKey, canonical);
                    registerAlias(aliases, collapsedAliasKey, canonical);
                }
            }
        }

        this.exactLowerLookup = Collections.unmodifiableMap(exact);
        this.collapsedLookup = Collections.unmodifiableMap(collapsed);
        this.uniqueAliasLookup = Collections.unmodifiableMap(aliases);
    }

    public List<CityEntry> getAllCities() {
        return allCities;
    }

    /**
     * Resolves user-supplied city input to its canonical Punjab city name if and only if
     * it matches a defined entry (or unambiguous alias) in the catalog.
     */
    public Optional<String> resolveCanonical(String rawCity) {
        if (rawCity == null || rawCity.isBlank()) {
            return Optional.empty();
        }
        String normalized = normalizeSpace(rawCity);
        String exactMatch = exactLowerLookup.get(normalized);
        if (exactMatch != null) {
            return Optional.of(exactMatch);
        }

        String collapsedKey = collapse(rawCity);
        String collapsedMatch = collapsedLookup.get(collapsedKey);
        if (collapsedMatch != null) {
            return Optional.of(collapsedMatch);
        }

        String aliasMatch = uniqueAliasLookup.get(normalized);
        if (aliasMatch == null || AMBIGUOUS_SENTINEL.equals(aliasMatch)) {
            aliasMatch = uniqueAliasLookup.get(collapsedKey);
        }
        if (aliasMatch != null && !AMBIGUOUS_SENTINEL.equals(aliasMatch)) {
            return Optional.of(aliasMatch);
        }

        return Optional.empty();
    }

    private static void registerAlias(Map<String, String> aliasMap, String key, String canonical) {
        if (key.isEmpty()) return;
        String existing = aliasMap.get(key);
        if (existing == null) {
            aliasMap.put(key, canonical);
        } else if (!existing.equals(canonical)) {
            aliasMap.put(key, AMBIGUOUS_SENTINEL);
        }
    }

    private static List<CityEntry> loadCatalog(ObjectMapper objectMapper) {
        ClassPathResource resource = new ClassPathResource("data/punjab-cities.json");
        try (InputStream stream = resource.getInputStream()) {
            return objectMapper.readValue(stream, new TypeReference<>() {});
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to load Punjab cities catalog from classpath.", ex);
        }
    }

    private static String normalizeSpace(String value) {
        return value.trim().toLowerCase(Locale.ROOT).replaceAll("\\s+", " ");
    }

    private static String collapse(String value) {
        return value.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]", "");
    }
}
