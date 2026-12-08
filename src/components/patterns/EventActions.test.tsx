import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import EventActions from "@/components/patterns/EventActions";

const base = {
  url: "https://example.org/events/paint-night",
  title: "Paint Night",
  mapsUrl: "https://maps.example.org/?q=hall",
  calendarUrl: "https://calendar.example.org/render",
  channels: ["maps", "calendar", "whatsapp", "facebook", "copy-url"] as const,
};

describe("EventActions", () => {
  it("renders registration as the first, filled button with the per-event label", () => {
    render(
      <EventActions
        {...base}
        channels={[...base.channels]}
        registration={{ url: "https://www.zeffy.com/embed/ticketing/paint-night", label: "Get tickets" }}
      />,
    );
    const tickets = screen.getByRole("link", { name: "Get tickets" });
    expect(tickets).toHaveAttribute("href", "https://www.zeffy.com/embed/ticketing/paint-night");
    const links = screen.getAllByRole("link");
    expect(links[0]).toBe(tickets);
    expect(tickets.className).not.toMatch(/border-input/);
  });

  it("falls back to labels.register when the event has no label of its own", () => {
    render(
      <EventActions
        {...base}
        channels={[...base.channels]}
        registration={{ url: "https://example.org/register" }}
        labels={{ register: "Inscribirse" }}
      />,
    );
    expect(screen.getByRole("link", { name: "Inscribirse" })).toBeInTheDocument();
  });

  it("puts share buttons on their own row under a heading, which an empty label hides", () => {
    const { container, rerender } = render(<EventActions {...base} channels={[...base.channels]} />);
    const rows = container.firstElementChild!.children;
    expect(rows).toHaveLength(2);
    expect(within(rows[0] as HTMLElement).getByRole("link", { name: /Open in Maps/ })).toBeInTheDocument();
    expect(within(rows[1] as HTMLElement).getByText("Share this event")).toBeInTheDocument();
    expect(within(rows[1] as HTMLElement).getByRole("link", { name: /WhatsApp/ })).toBeInTheDocument();

    rerender(<EventActions {...base} channels={[...base.channels]} labels={{ shareSection: "" }} />);
    expect(screen.queryByText("Share this event")).not.toBeInTheDocument();
  });

  it("opens registration in a new tab instead of the pop-up when registration.newTabOnly is set", () => {
    render(
      <EventActions
        {...base}
        channels={[...base.channels]}
        registration={{ url: "https://form.example.org/register", label: "Register", newTabOnly: true }}
      />,
    );
    const link = screen.getByRole("link", { name: "Register" });
    expect(link).toHaveAttribute("target", "_blank");
    fireEvent.click(link);
    expect(screen.queryByTitle("Paint Night")).not.toBeInTheDocument();
  });

  it("renders no registration button without a registration prop", () => {
    render(<EventActions {...base} channels={[...base.channels]} />);
    expect(screen.queryByRole("link", { name: /Register/ })).not.toBeInTheDocument();
  });

  it("renders More info as an outline button right after registration, with its own label or the default", () => {
    const { rerender } = render(
      <EventActions
        {...base}
        channels={[...base.channels]}
        registration={{ url: "https://example.org/register", label: "Get tickets" }}
        moreInfo={{ url: "https://example.org/details" }}
      />,
    );
    const links = screen.getAllByRole("link");
    const info = screen.getByRole("link", { name: "More info" });
    expect(info).toHaveAttribute("href", "https://example.org/details");
    expect(info).toHaveAttribute("target", "_blank");
    // Outline, not the filled primary style (class names differ per site theme, so compare rather than match).
    expect(info.className).not.toBe(screen.getByRole("link", { name: "Get tickets" }).className);
    expect(links.indexOf(info)).toBe(links.indexOf(screen.getByRole("link", { name: "Get tickets" })) + 1);

    rerender(<EventActions {...base} channels={[...base.channels]} moreInfo={{ url: "https://example.org/details", label: "Shop now" }} />);
    expect(screen.getByRole("link", { name: "Shop now" })).toBeInTheDocument();
    rerender(<EventActions {...base} channels={[...base.channels]} moreInfo={{ url: "https://example.org/details" }} labels={{ moreInfo: "Más información" }} />);
    expect(screen.getByRole("link", { name: "Más información" })).toBeInTheDocument();
  });

  it("keeps More info as the only control when no other channel applies (past event)", () => {
    render(<EventActions {...base} channels={[]} moreInfo={{ url: "https://example.org/details" }} />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "More info" })).toBeInTheDocument();
    expect(screen.queryByText("Share this event")).not.toBeInTheDocument();
  });

  it("renders nothing for an unsafe More info URL", () => {
    const { container } = render(<EventActions {...base} channels={[]} moreInfo={{ url: "javascript:alert(1)" }} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(container.querySelector("a")).toBeNull();
  });
});
