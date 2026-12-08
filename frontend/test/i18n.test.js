import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

globalThis.document = { documentElement: { setAttribute() {} } };
globalThis.localStorage = { getItem: () => null, setItem() {} };

const { setLang, setContentTranslations, translateContent, translateTitle, translateSubtitle } = await import("../src/i18n.js");
const catalogue = JSON.parse(readFileSync(new URL("../../backend/src/main/resources/content-translations.json", import.meta.url), "utf8"));
setContentTranslations(catalogue);

test("movie titles use the selected language and preserve the original English", () => {
  const title = "Spider-Man: Brand New Day";
  setLang("ru");
  assert.equal(translateTitle(title), "Человек-паук: Новый день");
  setLang("kk");
  assert.equal(translateTitle(title), "Өрмекші адам: Жаңа күн");
  setLang("en");
  assert.equal(translateTitle(title), title);
});

test("compound ticket titles and card subtitles translate each field", () => {
  setLang("kk");
  assert.equal(translateTitle("Kairat — Astana"), "Қайрат — Астана");
  assert.equal(translateTitle("Dimash Qudaibergen — Grand Solo Concert"), "Димаш Құдайберген — Үлкен жеке концерт");
  assert.equal(translateSubtitle("Kazakhstan Premier League, Round 1, Central Stadium Almaty"),
    "Қазақстан Премьер-лигасы, 1-тур, Алматының орталық стадионы");
  setLang("ru");
  assert.equal(translateSubtitle("Round 30, last season"), "Тур 30, прошлый сезон");
});

test("descriptions are translated as complete sentences and unknown content is preserved", () => {
  const description = "A new Kazakh drama, now in cinemas across the country.";
  setLang("ru");
  assert.equal(translateContent(description), catalogue[description].ru);
  setLang("kk");
  assert.equal(translateContent(description), catalogue[description].kk);
  assert.equal(translateTitle("New event that does not have a translation"), "New event that does not have a translation");
  assert.equal(translateContent(null), "");
});

test("all seeded catalogue fields have RU and KK translations", () => {
  const sql = readFileSync(new URL("../../backend/src/main/resources/data.sql", import.meta.url), "utf8");
  const fields = {
    movies: [0],
    movie_details: [0, 2],
    concerts: [0, 1, 2, 3, 5, 6],
    teams: [0, 1, 2],
    matches: [0, 1, 3]
  };
  for (const [table, positions] of Object.entries(fields)) {
    const block = sql.match(new RegExp(`INSERT INTO ${table} \\([^;]+?\\) VALUES\\n([\\s\\S]*?);`))[1];
    for (const line of block.split("\n").filter(line => line.startsWith("("))) {
      const values = [...line.matchAll(/'((?:''|[^'])*)'/g)].map(match => match[1].replaceAll("''", "'"));
      for (const index of positions) {
        const value = values[index];
        assert.ok(catalogue[value]?.ru && catalogue[value]?.kk, `Missing translation: ${table} / ${value}`);
      }
    }
  }
});
