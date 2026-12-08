package com.ticketbooking.unit;

import com.ticketbooking.service.ContentTranslations;
import com.ticketbooking.service.TextSearch;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class LocalizationSearchTest {

    @Test
    void movieTitleMatchesInAllThreeLanguages() {
        String title = "Spider-Man: Brand New Day";

        assertThat(TextSearch.matches("spider man", title)).isTrue();
        assertThat(TextSearch.matches("ЧЕЛОВЕК ПАУК", title)).isTrue();
        assertThat(TextSearch.matches("Өрмекші адам", title)).isTrue();
        assertThat(TextSearch.matches("человек паук неизвестный", title)).isFalse();
    }

    @Test
    void searchesLocalizedNamesAndDescriptions() {
        assertThat(TextSearch.matches("Димаш Құдайберген", "Dimash Qudaibergen")).isTrue();
        assertThat(TextSearch.matches("Қайрат Астана", "Kairat", "Astana")).isTrue();
        assertThat(TextSearch.matches("Күлпәш", "Kulpash")).isTrue();
        assertThat(TextSearch.matches("Дюна 3", "Dune: Part Three")).isTrue();
        String description = ContentTranslations.all().keySet().stream()
                .filter(value -> value.startsWith("Christopher Nolan adapts"))
                .findFirst().orElseThrow();
        assertThat(TextSearch.matches("Кристофер Нолан", description)).isTrue();
        assertThat(TextSearch.matches("Одиссей", description)).isTrue();
    }

    @Test
    void preservesCanonicalFilteringAndUnknownContent() {
        assertThat(TextSearch.sameText("Animation", "Animation")).isTrue();
        assertThat(TextSearch.sameText("Мультфильм", "Animation")).isTrue();
        assertThat(TextSearch.sameText("Қостанай", "Kostanay")).isTrue();
        assertThat(TextSearch.sameText("12+", "16+")).isFalse();
        assertThat(TextSearch.matches("new event", "New event")).isTrue();
        assertThat(TextSearch.matches("!!!", "New event")).isFalse();
        assertThat(TextSearch.matches(null, "New event")).isTrue();
    }
}
