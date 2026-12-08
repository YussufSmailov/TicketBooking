package com.ticketbooking.service;

import java.util.Locale;

public final class TextSearch {

    private TextSearch() {
    }

    public static boolean isBlank(String query) {
        return query == null || query.isBlank();
    }

    public static boolean matches(String query, String... fields) {
        if (isBlank(query)) {
            return true;
        }
        String normalizedQuery = searchText(query);
        if (normalizedQuery.isEmpty()) {
            return false;
        }
        StringBuilder text = new StringBuilder();
        for (String field : fields) {
            if (field != null) {
                text.append(searchText(field)).append(' ');
                ContentTranslations.Translation translation = ContentTranslations.find(field);
                if (translation != null) {
                    text.append(searchText(translation.ru())).append(' ');
                    text.append(searchText(translation.kk())).append(' ');
                    for (String alias : translation.aliases()) {
                        text.append(searchText(alias)).append(' ');
                    }
                }
            }
        }
        String haystack = text.toString();
        for (String word : normalizedQuery.split("\\s+")) {
            if (!word.isEmpty() && !haystack.contains(word)) {
                return false;
            }
        }
        return true;
    }

    public static boolean sameText(String filterValue, String value) {
        if (isBlank(filterValue)) {
            return true;
        }
        if (value == null) {
            return false;
        }
        String filter = normalize(filterValue);
        if (normalize(value).equals(filter)) {
            return true;
        }
        ContentTranslations.Translation translation = ContentTranslations.find(value);
        return translation != null && (normalize(translation.ru()).equals(filter)
                || normalize(translation.kk()).equals(filter));
    }

    private static String searchText(String text) {
        return normalize(text).replace("'", "").replace("’", "").replaceAll("[^\\p{L}\\p{N}]+", " ").trim();
    }

    static String normalize(String text) {
        return text.toLowerCase(Locale.ROOT).replace('ё', 'е').trim();
    }
}
