import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import ApplicationConfirmation from "@/components/patterns/ApplicationConfirmation";
import { APPLICATION_CLOSE_MESSAGE } from "@/lib/application-messages";
import type { Journey } from "@/lib/application-process";

const journey: Journey = {
  tone: "celebratory",
  form: { url: "https://example.org/apply", title: "Apply", buttonLabel: "Apply" },
  confirmation: {
    seoTitle: "Received",
    heading: "Application received",
    intro: "We will be in touch.",
    primary: { label: "Meet the dogs", to: "/adoptable-dogs" },
  },
  steps: [
    { id: "apply", phase: "apply", title: "Apply", description: "Fill in the form." },
    { id: "call", phase: "after", title: "Phone call", description: "We call you." },
  ],
};

const renderPage = (props: Partial<React.ComponentProps<typeof ApplicationConfirmation>> = {}) =>
  render(
    <MemoryRouter>
      <ApplicationConfirmation journey={journey} {...props} />
    </MemoryRouter>,
  );

afterEach(() => vi.restoreAllMocks());

describe("ApplicationConfirmation", () => {
  it("shows the heading and only the steps after the application", () => {
    renderPage({ framed: false });
    expect(screen.getByRole("heading", { level: 1, name: "Application received" })).toBeInTheDocument();
    expect(screen.getByText("Phone call")).toBeInTheDocument();
    expect(screen.queryByText("Fill in the form.")).not.toBeInTheDocument();
  });

  it("is the full page when top-level, with the close-tab note and no Close button", () => {
    renderPage({ framed: false });
    expect(screen.getByRole("link", { name: "Meet the dogs" })).toHaveAttribute("href", "/adoptable-dogs");
    expect(screen.getByText("You can close this tab when you're done.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
  });

  it("is compact in the modal and asks the parent to close", () => {
    const post = vi.spyOn(window.parent, "postMessage").mockImplementation(() => {});
    renderPage({ framed: true });
    expect(screen.queryByRole("link", { name: "Meet the dogs" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(post).toHaveBeenCalledWith({ type: APPLICATION_CLOSE_MESSAGE }, window.location.origin);
  });

  it("leads with the contact for a supportive journey and drops the celebratory buttons it does not set", () => {
    renderPage({
      framed: false,
      journey: {
        ...journey,
        tone: "supportive",
        confirmation: {
          seoTitle: "Received",
          heading: "We received your request",
          intro: "A person will reply soon.",
          contact: { text: "Questions? Write to us at", href: "mailto:help@example.org", label: "help@example.org" },
        },
      },
    });
    expect(screen.getByRole("link", { name: "help@example.org" })).toHaveAttribute("href", "mailto:help@example.org");
    expect(screen.queryByRole("link", { name: "Meet the dogs" })).not.toBeInTheDocument();
  });

  it("uses the labels and locale it is given", () => {
    renderPage({
      framed: false,
      locale: "es",
      labels: { whatHappensNext: "Qué sigue", closeTab: "Puede cerrar esta pestaña." },
      journey: {
        ...journey,
        confirmation: { ...journey.confirmation, heading: { en: "Received", es: "Recibida" } },
      },
    });
    expect(screen.getByRole("heading", { level: 1, name: "Recibida" })).toBeInTheDocument();
    expect(screen.getByText("Qué sigue")).toBeInTheDocument();
    expect(screen.getByText("Puede cerrar esta pestaña.")).toBeInTheDocument();
  });
});
