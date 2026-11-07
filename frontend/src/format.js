import { getLang, numberLocale, pluralWord, t } from "./i18n";

const months = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
  kk: ["қаңтар", "ақпан", "наурыз", "сәуір", "мамыр", "маусым", "шілде", "тамыз", "қыркүйек", "қазан", "қараша", "желтоқсан"]
};

const monthNames = {
  en: months.en,
  ru: ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"],
  kk: ["Қаңтар", "Ақпан", "Наурыз", "Сәуір", "Мамыр", "Маусым", "Шілде", "Тамыз", "Қыркүйек", "Қазан", "Қараша", "Желтоқсан"]
};

const weekdays = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  ru: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"],
  kk: ["Жс", "Дс", "Сс", "Ср", "Бс", "Жм", "Сб"]
};

function parseDate(dateText) {
  const [year, month, day] = dateText.split("-").map(Number);
  return { year, month, day, date: new Date(year, month - 1, day) };
}

export function formatDate(dateText) {
  if (!dateText) {
    return "";
  }
  const lang = getLang();
  const { month, day, date } = parseDate(dateText);
  return `${weekdays[lang][date.getDay()]}, ${day} ${months[lang][month - 1]}`;
}

export function formatDay(dateText) {
  if (!dateText) return { day: "", month: "", year: "" };
  const lang = getLang();
  const { year, month, day } = parseDate(dateText);
  return { day, month: months[lang][month - 1], year };
}

export function formatMonthYear(year, monthIndex) {
  return `${monthNames[getLang()][monthIndex]} ${year}`;
}

export function formatTime(timeText) {
  return timeText ? timeText.slice(0, 5) : "";
}

export function formatNumber(value) {
  return Number(value).toLocaleString(numberLocale());
}

export function formatPrice(price) {
  return `${Number(price).toLocaleString(numberLocale())} ₸`;
}

export function plural(count, forms) {
  return pluralWord(count, forms);
}

export function formatRating(rating) {
  return Number(rating).toLocaleString(numberLocale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function formatDuration(minutes) {
  if (!minutes) return "";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} ${t("min")}`;
  return rest === 0 ? `${hours} ${t("h")}` : `${hours} ${t("h")} ${rest} ${t("min")}`;
}
