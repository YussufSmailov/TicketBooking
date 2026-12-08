package com.ticketbooking.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import java.util.Map;

public final class ContentTranslations {

    public record Translation(String ru, String kk, List<String> aliases) {
        public Translation {
            aliases = aliases == null ? List.of() : List.copyOf(aliases);
        }
    }

    private static final Map<String, Translation> CONTENT = load();

    private ContentTranslations() {
    }

    private static Map<String, Translation> load() {
        try (InputStream input = ContentTranslations.class.getResourceAsStream("/content-translations.json")) {
            if (input == null) {
                throw new IllegalStateException("Content translations are missing");
            }
            return Map.copyOf(new ObjectMapper().readValue(input, new TypeReference<Map<String, Translation>>() {}));
        } catch (IOException e) {
            throw new IllegalStateException("Could not load content translations", e);
        }
    }

    public static Map<String, Translation> all() {
        return CONTENT;
    }

    public static Translation find(String text) {
        return text == null ? null : CONTENT.get(text);
    }
}
