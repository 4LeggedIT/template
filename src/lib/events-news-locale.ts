/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/lib/events-news-locale.ts
 * Change it there, then sync it to every site.
 *
 * Every word the Events & News modules write themselves, in English and Spanish, plus the
 * recurring-event sentence. A site passes `locale`; it does not build these strings itself.
 */
import { describeRecurrence, type EventRecurrence } from "@/lib/event-recurrence";

export type EventsNewsLocale = "en" | "es";

/** Accepts i18n language codes such as "es-MX". Anything that is not Spanish is English. */
export const toEventsNewsLocale = (locale?: string): EventsNewsLocale =>
  locale?.toLowerCase().startsWith("es") ? "es" : "en";

export const toIntlTag = (locale?: string) => (toEventsNewsLocale(locale) === "es" ? "es-US" : "en-US");

const en = {
  eventBadge: "Event",
  newsBadge: "News",
  detailsLabel: "Details",
  openInMaps: "Open in Maps",
  addToCalendar: "Add to Google Calendar",
  register: "Register",
  moreInfo: "More info",
  featuredLabel: "Featured update",
  recurringBadge: "Recurring",
  statusPrefix: "Status: ",
  highlightsTitle: "Highlights",
  shareOpenInMaps: "Open in Maps",
  shareAddToCalendar: "Add to Calendar",
  shareWhatsapp: "WhatsApp",
  shareFacebook: "Facebook",
  shareX: "X",
  shareEmail: "Email",
  shareCopyEvent: "Copy event",
  share: "Share",
  shareCopied: "Copied",
  shareShared: "Shared",
  shareSection: "Share this event",
  openInNewTab: "Open in new tab",
  searchPlaceholder: "Search events & news…",
  searchClearAriaLabel: "Clear search",
  searchEmptyMessage: "No events or news match your search.",
  filterAriaLabel: "Show",
  filterAll: "All",
  filterNews: "News",
  filterEvents: "Events",
};

const es: typeof en = {
  eventBadge: "Evento",
  newsBadge: "Noticia",
  detailsLabel: "Detalles",
  openInMaps: "Abrir en Maps",
  addToCalendar: "Agregar a Google Calendar",
  register: "Registrarse",
  moreInfo: "Más información",
  featuredLabel: "Actualización destacada",
  recurringBadge: "Recurrente",
  statusPrefix: "Estado: ",
  highlightsTitle: "Aspectos destacados",
  shareOpenInMaps: "Abrir en Maps",
  shareAddToCalendar: "Agregar al calendario",
  shareWhatsapp: "WhatsApp",
  shareFacebook: "Facebook",
  shareX: "X",
  shareEmail: "Correo electrónico",
  shareCopyEvent: "Copiar evento",
  share: "Compartir",
  shareCopied: "Copiado",
  shareShared: "Compartido",
  shareSection: "Comparte este evento",
  openInNewTab: "Abrir en una pestaña nueva",
  searchPlaceholder: "Buscar eventos y noticias…",
  searchClearAriaLabel: "Borrar búsqueda",
  searchEmptyMessage: "Ningún evento o noticia coincide con tu búsqueda.",
  filterAriaLabel: "Mostrar",
  filterAll: "Todo",
  filterNews: "Noticias",
  filterEvents: "Eventos",
};

export const eventsNewsSectionText = { en, es };

export const eventsNewsDetailText = {
  en: {
    backToIndex: "Back",
    relatedNews: "Read related news",
    register: "Register",
    moreInfo: "More info",
    openInMaps: "Open in Maps",
    addToCalendar: "Add to Calendar",
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    x: "X",
    email: "Email",
    copyMessage: "Copy event",
    share: "Share",
    copied: "Copied",
    shared: "Shared",
    shareSection: "Share this event",
    shareSectionNews: "Share this post",
    openInNewTab: "Open in new tab",
    highlightsTitle: "Highlights",
    detailsComingSoon: "Full details coming soon.",
    previousLabel: "Previous",
    nextLabel: "Next",
  },
  es: {
    backToIndex: "Volver",
    relatedNews: "Leer noticias relacionadas",
    register: "Registrarse",
    moreInfo: "Más información",
    openInMaps: "Abrir en Maps",
    addToCalendar: "Agregar al calendario",
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    x: "X",
    email: "Correo electrónico",
    copyMessage: "Copiar evento",
    share: "Compartir",
    copied: "Copiado",
    shared: "Compartido",
    shareSection: "Comparte este evento",
    shareSectionNews: "Comparte esta publicación",
    openInNewTab: "Abrir en una pestaña nueva",
    highlightsTitle: "Aspectos destacados",
    detailsComingSoon: "Detalles próximamente.",
    previousLabel: "Anterior",
    nextLabel: "Siguiente",
  },
};

/** Words the modules print that no site overrides. */
export const eventsNewsFixedText = {
  en: {
    status: { upcoming: "upcoming", ongoing: "ongoing", past: "past" },
    article: { local: "local article", external: "external article" },
    allDay: "(all day)",
    archiveTitle: "Archive",
    emptyMessage: "No events or news entries yet.",
    registrationTitle: (title: string) => `${title} Registration`,
  },
  es: {
    status: { upcoming: "próximo", ongoing: "en curso", past: "finalizado" },
    article: { local: "artículo local", external: "artículo externo" },
    allDay: "(todo el día)",
    archiveTitle: "Archivo",
    emptyMessage: "Todavía no hay eventos ni noticias.",
    registrationTitle: (title: string) => `Inscripción: ${title}`,
  },
};

const recurrenceText = {
  en: {
    every: { daily: ["day", "days"], weekly: ["week", "weeks"], monthly: ["month", "months"] },
    repeats: (count: number, [one, many]: string[]) => (count > 1 ? `Repeats every ${count} ${many}` : `Repeats every ${one}`),
    weekday: { sun: "Sunday", mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday" },
    weekdayPlural: { sun: "Sunday", mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday" },
    nth: { "1": "1st", "2": "2nd", "3": "3rd", "4": "4th", "5": "5th", "-1": "last" } as Record<string, string>,
    and: " and ",
    onWeekdays: (days: string) => `on ${days}`,
    onNth: (nth: string, day: string) => `on the ${nth} ${day}`,
    onMonthDay: (day: number) => `on day ${day}`,
    until: (date: string) => `until ${date}`,
  },
  es: {
    every: { daily: ["día", "días"], weekly: ["semana", "semanas"], monthly: ["mes", "meses"] },
    repeats: (count: number, [one, many]: string[]) =>
      count > 1 ? `Se repite cada ${count} ${many}` : one === "día" ? "Se repite todos los días" : `Se repite cada ${one}`,
    weekday: { sun: "domingo", mon: "lunes", tue: "martes", wed: "miércoles", thu: "jueves", fri: "viernes", sat: "sábado" },
    weekdayPlural: { sun: "domingos", mon: "lunes", tue: "martes", wed: "miércoles", thu: "jueves", fri: "viernes", sat: "sábados" },
    nth: { "1": "primer", "2": "segundo", "3": "tercer", "4": "cuarto", "5": "quinto", "-1": "último" } as Record<string, string>,
    and: " y ",
    onWeekdays: (days: string) => `los ${days}`,
    onNth: (nth: string, day: string) => `el ${nth} ${day}`,
    onMonthDay: (day: number) => `el día ${day}`,
    until: (date: string) => `hasta el ${date}`,
  },
};

/** For example "Repeats every week on Saturday" or "Se repite cada mes el primer sábado". */
export const formatRecurrenceSummary = (recurrence: EventRecurrence, seedStartIso: string, locale?: string) => {
  const text = recurrenceText[toEventsNewsLocale(locale)];
  const rule = describeRecurrence(recurrence, seedStartIso);
  const join = (items: string[]) =>
    items.length > 1 ? `${items.slice(0, -1).join(", ")}${text.and}${items[items.length - 1]}` : (items[0] ?? "");
  const parts = [text.repeats(rule.interval, text.every[rule.frequency])];

  if (rule.frequency === "weekly") {
    parts.push(text.onWeekdays(join(rule.weekdays.map((day) => text.weekdayPlural[day]))));
  } else if (rule.frequency === "monthly") {
    parts.push(
      rule.nthWeek
        ? text.onNth(text.nth[String(rule.nthWeek)], join(rule.weekdays.map((day) => text.weekday[day])))
        : text.onMonthDay(rule.monthDay as number),
    );
  }

  if (rule.until) {
    const until = new Intl.DateTimeFormat(toIntlTag(locale), { dateStyle: "full", timeZone: "UTC" });
    parts.push(text.until(until.format(new Date(`${rule.until}T00:00:00Z`))));
  }

  return parts.join(" ");
};
