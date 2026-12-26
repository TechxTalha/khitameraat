package com.muhaimintech.boilerplate.leads.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.HashSet;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class PunjabCityCatalogTest {

    private final PunjabCityCatalog catalog = new PunjabCityCatalog(new ObjectMapper());

    @Test
    void loadsUniquePunjabCitiesAndRejectsNonPunjabOrMisspelledValues() {
        assertThat(catalog.getAllCities()).hasSizeGreaterThanOrEqualTo(230);

        Set<String> seenNames = new HashSet<>();
        Set<String> districts = new HashSet<>();
        for (PunjabCityCatalog.CityEntry entry : catalog.getAllCities()) {
            assertThat(seenNames.add(entry.name().toLowerCase())).isTrue();
            districts.add(entry.district());
        }

        assertThat(districts)
                .hasSizeGreaterThanOrEqualTo(40)
                .contains("Rawalpindi", "Lahore", "Faisalabad", "Multan", "Bahawalpur", "Sargodha", "Federal Capital");

        assertThat(catalog.resolveCanonical("rawalpindi")).contains("Rawalpindi");
        assertThat(catalog.resolveCanonical("  ISLAMABAD  ")).contains("Islamabad");
        assertThat(catalog.resolveCanonical("dg khan")).contains("Dera Ghazi Khan");
        assertThat(catalog.resolveCanonical("ry khan")).contains("Rahim Yar Khan");
        assertThat(catalog.resolveCanonical("daska")).contains("Daska");
        assertThat(catalog.resolveCanonical("samundri")).contains("Samundri");

        // Outside Punjab + typos + non-city text must be rejected
        assertThat(catalog.resolveCanonical("Karachi")).isEmpty();
        assertThat(catalog.resolveCanonical("Peshawar")).isEmpty();
        assertThat(catalog.resolveCanonical("Quetta")).isEmpty();
        assertThat(catalog.resolveCanonical("Rawlpindi")).isEmpty();
        assertThat(catalog.resolveCanonical("1 Kanal Residential House")).isEmpty();
        assertThat(catalog.resolveCanonical("   ")).isEmpty();
    }
}
