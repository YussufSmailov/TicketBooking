import ru from "./locales/ru.js";
import kk from "./locales/kk.js";

const LANG_KEY = "ticket-booking-lang";
const dictionaries = { ru, kk };
let contentTranslations = new Map();

export const LANGUAGES = [
  { code: "en", short: "EN", name: "English" },
  { code: "ru", short: "RU", name: "Русский" },
  { code: "kk", short: "KZ", name: "Қазақша" }
];

function readSavedLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    return LANGUAGES.some((lang) => lang.code === saved) ? saved : "en";
  } catch {
    return "en";
  }
}

let current = readSavedLang();
document.documentElement.setAttribute("lang", current);

export function getLang() {
  return current;
}

export function setLang(code) {
  current = LANGUAGES.some((lang) => lang.code === code) ? code : "en";
  document.documentElement.setAttribute("lang", current);
  try {
    localStorage.setItem(LANG_KEY, current);
  } catch {
    return;
  }
}

function fill(text, vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name) => (vars[name] !== undefined ? vars[name] : match));
}

const patterns = [
  [/^Payment successful\. Your tickets \((\d+)\) are in your account\.$/, "Payment successful. Your tickets ({n}) are in your account."],
  [/^Wrong code\. Attempts left: (\d+)$/, "Wrong code. Attempts left: {n}"],
  [/^You can request a new code in (\d+) s\.$/, "You can request a new code in {n} s."],
  [/^You can choose at most (\d+) seats per order$/, "You can choose at most {n} seats per order"],
  [/^You can pay for at most (\d+) bookings at once$/, "You can pay for at most {n} bookings at once"],
  [/^We sent a 6-digit code to (.+)$/, "We sent a 6-digit code to {n}"]
];

export function t(text, vars) {
  if (text === null || text === undefined) return "";
  const dictionary = dictionaries[current];
  if (!dictionary) return fill(text, vars);
  if (typeof dictionary[text] === "string") return fill(dictionary[text], vars);
  for (const [regex, key] of patterns) {
    const match = String(text).match(regex);
    if (match && typeof dictionary[key] === "string") {
      return fill(dictionary[key], { n: match[1] });
    }
  }
  return fill(text, vars);
}

export function pluralWord(count, forms) {
  const n = Math.abs(count);
  const dictionary = dictionaries[current];
  if (!dictionary) {
    return n === 1 ? forms[0] : forms[forms.length - 1];
  }
  const translated = dictionary[`plural:${forms[forms.length - 1]}`];
  if (!Array.isArray(translated)) {
    return n === 1 ? forms[0] : forms[forms.length - 1];
  }
  if (current === "ru" && translated.length === 3) {
    const last = n % 10;
    const lastTwo = n % 100;
    if (last === 1 && lastTwo !== 11) return translated[0];
    if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return translated[1];
    return translated[2];
  }
  return translated[0];
}

export function numberLocale() {
  return current === "en" ? "en-US" : current === "kk" ? "kk-KZ" : "ru-RU";
}

export function setContentTranslations(data) {
  contentTranslations = new Map(Object.entries(data || {}));
}

export function translateContent(text) {
  if (text === null || text === undefined) return "";
  return contentTranslations.get(text)?.[current] || t(text);
}

export function translateTitle(text) {
  if (!text) return "";
  const translated = translateContent(text);
  if (translated !== text) return translated;
  return text.split(" — ").map(translateContent).join(" — ");
}

export function translateSubtitle(text) {
  if (!text) return "";
  const translated = translateContent(text);
  if (translated !== text) return translated;
  return text
    .split(/(, | · )/)
    .map((part) => {
      if (part === ", " || part === " · ") return part;
      const minutes = part.match(/^(\d+) min$/);
      if (minutes) return `${minutes[1]} ${t("min")}`;
      const hall = part.match(/^Hall (\d+)$/);
      if (hall) return t("Hall {n}", { n: hall[1] });
      const round = part.match(/^Round (\d+)$/);
      if (round) return t("Round {n}", { n: round[1] });
      return translateContent(part);
    })
    .join("");
}
