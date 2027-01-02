import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { getEntryPageTitle } from "@/components/patterns/EventsNewsSection.helpers";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import EventsNewsDetail from "@/components/patterns/EventsNewsDetail";
import { getAdjacentEntries, resolveEventOccurrence } from "@/components/patterns/EventsNewsSection.helpers";
import { eventsNewsExampleEntries, getEventsNewsExampleEntryBySlug } from "@/pages/examples/eventsNewsExampleData";
import { siteConfig } from "@/config/site";

const EVENT_DETAILS_BASE_PATH = "/examples/events-news/events";

type EventsNewsExampleEventDetailPageProps = {
  eventSlug: string;
};

const EventsNewsExampleEventDetailPage = ({ eventSlug }: EventsNewsExampleEventDetailPageProps) => {
  // Looks up both kinds (event and news) — every locally-authored entry gets a detail page per
  // the fleet's own contract (module-wiring-contracts.md), so this example page must handle both,
  // not just events.
  const rawEntry = getEventsNewsExampleEntryBySlug(eventSlug);
  const canonicalPath = `/examples/events-news/events/${eventSlug}`;

  // `resolveEventOccurrence()` is the one shared entry point every site's detail page should call
  // for this: it resolves a recurring event to the `?date=` occurrence a list card linked to (see
  // EventsNewsSection.helpers.tsx's expandEventEntry(), which stamps that param onto each occurrence's
  // href), falling back to the live next occurrence when the param is absent or invalid. Only
  // applies to `kind: "event"` entries — news entries have no `recurrence` field.
  const [searchParams] = useSearchParams();
  const { i18n } = useTranslation();
  const requestedDate = searchParams.get("date") ?? undefined;
  const event =
    rawEntry && rawEntry.kind === "event" ? resolveEventOccurrence(rawEntry, new Date(), requestedDate) : rawEntry;

  if (!event) {
    return (
      <>
        <SEOHead
          title="Event Not Found"
          canonicalPath={canonicalPath}
          description="Requested event detail page was not found."
        />
        <PageHero
          eyebrow="Examples"
          title="Event not found"
          description="This event detail route does not match a configured event entry."
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Standards", href: "/standards" },
            { label: "Events & News", href: "/standards/events-news" },
            { label: "Event detail" },
          ]}
        />
      </>
    );
  }

  // Pass the resolved event's own occurrence date so a recurring series' Previous/Next match the
  // exact occurrence being viewed, not whichever occurrence of that series sorts first — see
  // getAdjacentEntries()'s doc comment in EventsNewsSection.helpers.tsx.
  const { previous, next } = getAdjacentEntries(
    eventsNewsExampleEntries,
    eventSlug,
    EVENT_DETAILS_BASE_PATH,
    event.kind === "event" && event.recurrence ? event.startAt : undefined,
    undefined,
    i18n.resolvedLanguage,
  );

  return (
    <>
      <SEOHead
        title={`${getEntryPageTitle(event, i18n.resolvedLanguage)} | ${event.kind === "event" ? "Event" : "News"} Example`}
        canonicalPath={canonicalPath}
        description={event.summary ?? "Detail route for Events & News module examples."}
      />
      <PageHero
        eyebrow={event.kind === "event" ? "Event" : "News"}
        title={event.title}
        description={event.summary ?? "Detail page linked from the Events & News module index."}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Standards", href: "/standards" },
          { label: "Events & News", href: "/standards/events-news" },
          { label: event.title },
        ]}
      />

      <section className="container px-4 py-10">
        <EventsNewsDetail
          entry={event}
          locale={i18n.resolvedLanguage}
          backHref="/standards/events-news"
          shareUrl={`${siteConfig.siteUrl}${canonicalPath}`}
          previous={previous}
          next={next}
          labels={{ backToIndex: "Back to Events & News index" }}
        />
      </section>
    </>
  );
};

export default EventsNewsExampleEventDetailPage;
