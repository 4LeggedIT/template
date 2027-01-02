import { fireEvent, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import EventsNewsSection, { type EventsNewsEventEntry } from "@/components/patterns/EventsNewsSection";
import { formatRecurrenceSummary } from "@/lib/events-news-locale";
import { formatFallbackDateLabel, getAdjacentEntries, getEntryPageTitle, getMapsUrl, matchesSearchQuery } from "@/components/patterns/EventsNewsSection.helpers";

// Mirrors a past timezone bug: 6-8 PM Pacific on Oct 30, authored as UTC ISO instants.
const halloweenEvent: EventsNewsEventEntry = {
  id: "halloween-paint-and-sip",
  kind: "event",
  title: "Evening Craft Night",
  startAt: "2026-10-30",
  startAtIso: "2026-10-31T01:00:00.000Z",
  endAtIso: "2026-10-31T03:00:00.000Z",
};

describe("formatFallbackDateLabel", () => {
  it("renders a timed event in the runtime's default zone when timeZone is unset (legacy behavior)", () => {
    // No assertion on the exact string here — the whole point of the bug is that this varies by
    // runtime. Asserting only that omitting timeZone doesn't throw and produces *some* label.
    expect(formatFallbackDateLabel(halloweenEvent)).toEqual(expect.any(String));
  });

  it("renders a timed event's date in its own zone, not UTC's, when timeZone is passed", () => {
    const label = formatFallbackDateLabel(halloweenEvent, "America/Los_Angeles");
    expect(label).toContain("Friday, October 30, 2026");
    expect(label).not.toContain("October 31");
    expect(label).toContain("6:00 PM");
    expect(label).toContain("8:00 PM");
  });

  it("renders the UTC-shifted date when timeZone is explicitly UTC", () => {
    const label = formatFallbackDateLabel(halloweenEvent, "UTC");
    expect(label).toContain("October 31, 2026");
    expect(label).toContain("1:00 AM");
  });

  it("keeps an all-day event's date UTC-anchored regardless of timeZone", () => {
    const allDay: EventsNewsEventEntry = {
      id: "yard-sale",
      kind: "event",
      title: "Yard Sale",
      startAt: "2026-11-01",
      allDay: true,
    };
    expect(formatFallbackDateLabel(allDay, "America/Los_Angeles")).toBe("Sunday, November 1, 2026 (all day)");
    expect(formatFallbackDateLabel(allDay, "UTC")).toBe("Sunday, November 1, 2026 (all day)");
    expect(formatFallbackDateLabel(allDay)).toBe("Sunday, November 1, 2026 (all day)");
  });

  it("keeps a date-only (no startAtIso) event's date UTC-anchored regardless of timeZone", () => {
    const dateOnly: EventsNewsEventEntry = {
      id: "market-night",
      kind: "event",
      title: "Market Night",
      startAt: "2026-10-01",
    };
    expect(formatFallbackDateLabel(dateOnly, "America/Los_Angeles")).toBe("Thursday, October 1, 2026");
  });

  it("determines same-day vs. multi-day end labels relative to the passed zone, not UTC's", () => {
    // 11 PM–1 AM Pacific crosses local midnight (so must render as a multi-day span), but both
    // timestamps land on the *same* UTC calendar day (July 5) — a formatter that ignored the
    // passed zone for this comparison would wrongly collapse it to a same-day time-only range.
    const spansMidnightLocally: EventsNewsEventEntry = {
      id: "late-bonfire",
      kind: "event",
      title: "Late Bonfire",
      startAt: "2026-07-04",
      startAtIso: "2026-07-05T06:00:00.000Z",
      endAtIso: "2026-07-05T08:00:00.000Z",
    };
    const pacific = formatFallbackDateLabel(spansMidnightLocally, "America/Los_Angeles");
    expect(pacific).toBe("Saturday, July 4, 2026 at 11:00 PM – Sunday, July 5, 2026 at 1:00 AM");
  });
});

describe("getAdjacentEntries", () => {
  const earlier: EventsNewsEventEntry = {
    id: "earlier-event",
    kind: "event",
    title: "Earlier Event",
    startAt: "2026-10-29",
    startAtIso: "2026-10-30T01:00:00.000Z",
    endAtIso: "2026-10-30T03:00:00.000Z",
    href: "/news/earlier-event",
  };
  const entries: EventsNewsEventEntry[] = [earlier, { ...halloweenEvent, href: "/news/halloween-paint-and-sip" }];

  it("threads timeZone through to a neighbor's computed dateLabel", () => {
    const { previous } = getAdjacentEntries(entries, "halloween-paint-and-sip", undefined, undefined, "America/Los_Angeles");
    expect(previous?.dateLabel).toContain("October 29, 2026");
  });
});

describe("getMapsUrl", () => {
  const withLabel: EventsNewsEventEntry = { ...halloweenEvent, locationLabel: "Springfield, CA" };

  it("falls back to a search on the location label", () => {
    expect(getMapsUrl(withLabel)).toContain("query=Springfield%2C%20CA");
  });

  it("returns null when hideMaps is set, even with a label", () => {
    expect(getMapsUrl({ ...withLabel, hideMaps: true })).toBeNull();
  });

  it("lets an explicit mapsUrl win over hideMaps", () => {
    expect(getMapsUrl({ ...withLabel, hideMaps: true, mapsUrl: "https://maps.example.org/?q=hall" })).toBe("https://maps.example.org/?q=hall");
  });
});

describe("EventsNewsSection future-events banner", () => {
  const multiDay: EventsNewsEventEntry = {
    id: "adopt-a-thon",
    kind: "event",
    title: "Home for Thanksgiving Adopt-A-Thon",
    startAt: "2026-11-21",
    endAt: "2026-11-29",
    startAtIso: "2026-11-21T00:00:00-08:00",
    endAtIso: "2026-11-29T23:59:00-08:00",
  };

  const store = new Map<string, string>();
  const memoryStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, String(value)),
    removeItem: (key: string) => void store.delete(key),
    clear: () => store.clear(),
    key: () => null,
    length: 0,
  } as Storage;

  const renderAt = (iso: string) => {
    vi.stubGlobal("localStorage", memoryStorage);
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(iso));
    return render(
      <MemoryRouter>
        <EventsNewsSection entries={[multiDay]} showFutureEventsBanner futureEventsBannerTimeZone="America/Los_Angeles" />
      </MemoryRouter>,
    );
  };

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    store.clear();
  });

  it("keeps an in-progress multi-day event in the banner", () => {
    const { container } = renderAt("2026-11-24T12:00:00-08:00");
    expect(container.querySelector("[aria-label='Dismiss event banner']")).not.toBeNull();
  });

  it("drops the event from the banner once it has ended", () => {
    const { container } = renderAt("2026-11-30T09:00:00-08:00");
    expect(container.querySelector("[aria-label='Dismiss event banner']")).toBeNull();
  });
});

describe("socialEmbed", () => {
  const article = {
    id: "post-1",
    kind: "news" as const,
    publishedAt: "2026-11-01",
    title: "Spotted on Instagram",
    imageSrc: "/img/fallback.jpg",
    socialEmbed: { url: "https://www.instagram.com/p/ABC123/" },
  };

  it("keeps the plain original-post link in the card when cardMode is full", () => {
    const { container } = render(
      <MemoryRouter>
        <EventsNewsSection entries={[article]} cardMode="full" />
      </MemoryRouter>,
    );
    const link = container.querySelector('a[href="https://www.instagram.com/p/ABC123/"]');
    expect(link).not.toBeNull();
  });
});

describe("matchesSearchQuery", () => {
  const entry = {
    id: "clinic",
    kind: "article",
    title: "Jornada de adopción",
    summary: "Meet the dogs at the feed store on Saturday.",
    publishedAt: "2026-10-01",
  } as unknown as Parameters<typeof matchesSearchQuery>[0];

  it("ignores accents and capitals", () => {
    expect(matchesSearchQuery(entry, "ADOPCION")).toBe(true);
  });

  it("finds the words in any order, across fields", () => {
    expect(matchesSearchQuery(entry, "dogs jornada")).toBe(true);
    expect(matchesSearchQuery(entry, "dogs raffle")).toBe(false);
  });

  it("does not match the middle of a word", () => {
    expect(matchesSearchQuery(entry, "option")).toBe(false);
    expect(matchesSearchQuery(entry, "tore")).toBe(false);
  });
});

describe("EventsNewsSection kind filter", () => {
  const entries = [
    { id: "craft-night", kind: "event" as const, title: "Craft Night", startAt: "2099-01-01" },
    { id: "grant", kind: "news" as const, title: "Grant Awarded", publishedAt: "2026-01-01" },
  ];
  const renderSection = (items: typeof entries) =>
    render(
      <MemoryRouter>
        <EventsNewsSection entries={items} enableKindFilter />
      </MemoryRouter>,
    );

  it("narrows the list to one kind and back", () => {
    const view = renderSection(entries);
    fireEvent.click(view.getByRole("button", { name: "News" }));
    expect(view.queryByText("Craft Night")).toBeNull();
    expect(view.getByText("Grant Awarded")).toBeTruthy();
    fireEvent.click(view.getByRole("button", { name: "Events" }));
    expect(view.getByText("Craft Night")).toBeTruthy();
    expect(view.queryByText("Grant Awarded")).toBeNull();
    fireEvent.click(view.getByRole("button", { name: "All" }));
    expect(view.getByText("Grant Awarded")).toBeTruthy();
    view.unmount();
  });

  it("shows no filter buttons when there is only one kind", () => {
    const view = renderSection([entries[1]]);
    expect(view.queryByRole("button", { name: "Events" })).toBeNull();
    view.unmount();
  });
});

describe("Events & News language", () => {
  const weekly: EventsNewsEventEntry = {
    id: "meet",
    kind: "event",
    title: "Meet",
    startAt: "2099-01-03",
    startAtIso: "2099-01-03T18:00:00.000Z",
    recurrence: { frequency: "weekly", weekdays: ["sat"] },
  };

  it("writes the recurrence sentence in English and Spanish", () => {
    expect(formatRecurrenceSummary(weekly.recurrence!, weekly.startAtIso!)).toBe("Repeats every week on Saturday");
    expect(formatRecurrenceSummary(weekly.recurrence!, weekly.startAtIso!, "es")).toBe("Se repite cada semana los sábados");
    expect(formatRecurrenceSummary({ frequency: "monthly", nthWeek: 1, weekdays: ["sat"] }, weekly.startAtIso!, "es-MX")).toBe(
      "Se repite cada mes el primer sábado",
    );
  });

  it("marks an all-day event in the page language", () => {
    const allDay: EventsNewsEventEntry = { id: "d", kind: "event", title: "D", startAt: "2026-11-01", allDay: true };
    expect(formatFallbackDateLabel(allDay, undefined, "es")).toBe("domingo, 1 de noviembre de 2026 (todo el día)");
  });

  it("puts the sentence in the page title", () => {
    expect(getEntryPageTitle(weekly, "es")).toBe("Meet - Se repite cada semana los sábados");
  });

  it("renders dates, status and filter buttons in Spanish", () => {
    const view = render(
      <MemoryRouter>
        <EventsNewsSection
          locale="es"
          enableKindFilter
          groupByMonth
          entries={[{ ...weekly, recurrence: undefined }, { id: "n", kind: "news", title: "N", publishedAt: "2026-01-01" }]}
        />
      </MemoryRouter>,
    );
    expect(view.getByRole("button", { name: "Noticias" })).toBeTruthy();
    expect(view.container.textContent).toContain("enero de 2099");
    expect(view.container.textContent).toContain("Estado: próximo");
    expect(view.container.textContent).toContain("artículo externo");
    view.unmount();
  });
});
