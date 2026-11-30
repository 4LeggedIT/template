import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import EventsNewsDetail from "@/components/patterns/EventsNewsDetail";
import type { EventsNewsEventEntry } from "@/components/patterns/EventsNewsSection";

const entry = (startAt: string): EventsNewsEventEntry => ({
  id: "showcase",
  kind: "event",
  title: "Adoption Showcase",
  startAt,
  startAtIso: `${startAt}T11:00:00-08:00`,
  endAtIso: `${startAt}T15:00:00-08:00`,
  locationLabel: "Riverside Park",
  registrationUrl: "https://example.org/register",
  moreInfoUrl: "https://example.org/details",
});

const renderDetail = (e: EventsNewsEventEntry) =>
  render(
    <MemoryRouter>
      <EventsNewsDetail entry={e} backHref="/news" shareUrl="https://example.org/news/showcase" />
    </MemoryRouter>,
  );

describe("EventsNewsDetail event actions", () => {
  it("upcoming: Register, More info, Maps, Calendar and share are all present", () => {
    renderDetail(entry("2099-06-06"));
    expect(screen.getByRole("link", { name: /Register/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "More info" })).toHaveAttribute("href", "https://example.org/details");
    expect(screen.getByRole("link", { name: /Open in Maps/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Add to Calendar/ })).toBeInTheDocument();
    expect(screen.getByText("Share this event")).toBeInTheDocument();
  });

  it("past: only More info remains, and it is the single More info link on the page", () => {
    renderDetail(entry("2020-06-06"));
    expect(screen.getAllByRole("link", { name: "More info" })).toHaveLength(1);
    expect(screen.queryByText(/Register/)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Open in Maps/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Add to Calendar/ })).not.toBeInTheDocument();
    expect(screen.queryByText("Share this event")).not.toBeInTheDocument();
  });

  it("past without More info: no action bar at all", () => {
    renderDetail({ ...entry("2020-06-06"), moreInfoUrl: undefined });
    expect(screen.queryByRole("link", { name: "More info" })).not.toBeInTheDocument();
    expect(screen.queryByText("Share this event")).not.toBeInTheDocument();
  });

  it("uses the event's own moreInfoLabel for the button, falling back to the default", () => {
    const { unmount } = renderDetail({ ...entry("2099-06-06"), moreInfoLabel: "Shop the fundraiser" });
    expect(screen.getByRole("link", { name: "Shop the fundraiser" })).toHaveAttribute("href", "https://example.org/details");
    expect(screen.queryByRole("link", { name: "More info" })).not.toBeInTheDocument();
    unmount();
    renderDetail({ ...entry("2020-06-06"), moreInfoLabel: "Shop the fundraiser" });
    expect(screen.getByRole("link", { name: "Shop the fundraiser" })).toBeInTheDocument();
  });

  it("uses the event's own registrationLabel for the button, falling back to Register", () => {
    const { unmount } = renderDetail({ ...entry("2099-06-06"), registrationLabel: "Get tickets" });
    expect(screen.getByRole("link", { name: /Get tickets/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Register/ })).not.toBeInTheDocument();
    unmount();
    renderDetail(entry("2099-06-06"));
    expect(screen.getByRole("link", { name: /Register/ })).toBeInTheDocument();
  });
});
