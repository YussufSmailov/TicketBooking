# Content localization

The interface already supports English, Russian and Kazakh. The event catalogue now also has translated titles, descriptions, artist names, team names, venues, cities, genres and tournament information.

## How it works

- The original English catalogue data stays in the database. IDs, booking statuses, seat numbers, user data and filter values do not change when the language changes.
- `backend/src/main/resources/content-translations.json` is the catalogue of Russian (`ru`) and Kazakh (`kk`) translations. The original English text is the key. Optional aliases are used for search, not display.
- `GET /api/translations` returns the public catalogue. The frontend loads it once per page load and uses `translateContent`, `translateTitle` and `translateSubtitle` from `i18n.js`. The existing language provider still controls language switching.
- `TextSearch` checks the original text, both translations and any aliases. This works for the global search and category search without changing their API.
- Translations are used on the home page, event lists, event details, favourites, account tickets, history and admin lists. Admin edit fields keep the original stored values.
- New or edited catalogue text falls back to the original value until its translations are added. User-written reviews, names, email addresses and brand names are not automatically translated.

## Translation references

The original demo descriptions are the source text for the translations. For names and titles, these are some of the references used:

- [Freedom Afisha: The Super Mario Galaxy Movie](https://ticketon.kz/cinema/event/tckt2-super-mario-galakticheskoe-kino-2026)
- [Freedom Afisha: Тоқылдақ](https://ticketon.kz/cinema/event/tokyldak-kz)
- [Freedom Afisha: Бажа кинода](https://ticketon.kz/cinema/event/tckt2-bazha-kinoda)
- [Kinopark: Күлпәш](https://www.kinopark.kz/ru/movies/details/6ae33aecff33a792a30302b6)
- [Chaplin Cinemas: Project Hail Mary](https://chaplin.kz/almaty/movie/2786)
- [Chaplin Cinemas: Toy Story 5](https://chaplin.kz/almaty/movie/2873)
- [Chaplin Cinemas: The Devil Wears Prada 2](https://chaplin.kz/almaty/movie/2805)
- [Air Astana KCTV November–December 2026](https://assets-eu-01.kc-usercontent.com/c0523b3c-ac07-0129-9d3c-75d11b45972d/d066fe10-1dee-4229-abbd-0a55e3137d07/KCTV_November-December-2026.pdf)
- [Foliant: Аштық ойындары](https://www.foliantbooks.com/product/ashtyk-oyyndary?lang=ru)
- [Inter Film: Дюна. Часть третья](https://interfilm.kz/projects/dyuna-chast-tretya)
- [Inter Film: Одиссея](https://interfilm.kz/projects/odisseya)
- [QFL (Kazakh)](https://qfl.kz/) and [QFL (Russian)](https://qfl.kz/ru/)
- [Freedom Afisha: Ernar Amandyq](https://ticketon.kz/concerts/event/tckt2-ernar-amandyq)

Where a published Kazakh release title was not available, the catalogue uses a natural Kazakh translation or an established spelling of the name. Original local titles and stage names are retained where appropriate.

## Checks

Run from the repository root:

```sh
node --test frontend/test/i18n.test.js
```

This checks the language switch, compound event names, subtitles, descriptions, original-text fallback and coverage of the demo data.

Run the backend unit test from the backend directory:

```sh
mvn -Dtest=LocalizationSearchTest test
```

This checks multilingual searches and filters without needing a live database.

Manual demo: search for `Spider-Man`, `Человек-паук`, `Өрмекші адам`, `Димаш Құдайберген`, and `Қайрат Астана` using any interface language. Change the language on an event detail page, then check its ticket and favourite card.
