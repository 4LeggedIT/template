import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ApplicationFormButton from "@/components/patterns/ApplicationFormButton";
import { APPLICATION_CLOSE_MESSAGE } from "@/lib/application-messages";

const form = {
  url: "https://example.org/apply",
  embedUrl: "https://example.org/embed/apply",
  title: "Example Application",
  buttonLabel: "Apply now",
};

describe("ApplicationFormButton", () => {
  it("labels the button from the form and links to the full page for new-tab opens", () => {
    render(<ApplicationFormButton form={form} />);
    expect(screen.getByRole("link", { name: "Apply now" })).toHaveAttribute("href", "https://example.org/apply");
    expect(screen.getByRole("link", { name: "Having trouble? Open the application in a new tab" })).toHaveAttribute(
      "href",
      "https://example.org/apply",
    );
  });

  it("frames the embed URL in the modal and keeps the new-tab link on the full page", () => {
    render(<ApplicationFormButton form={form} />);
    fireEvent.click(screen.getByRole("link", { name: "Apply now" }));
    expect(screen.getByTitle("Example Application")).toHaveAttribute("src", "https://example.org/embed/apply");
    expect(screen.getByRole("link", { name: "Open in new tab" })).toHaveAttribute("href", "https://example.org/apply");
  });

  it("closes the modal when the confirmation page asks, and ignores other origins", () => {
    render(<ApplicationFormButton form={form} />);
    fireEvent.click(screen.getByRole("link", { name: "Apply now" }));
    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", { data: { type: APPLICATION_CLOSE_MESSAGE }, origin: "https://evil.example" }),
      );
    });
    expect(screen.getByTitle("Example Application")).toBeInTheDocument();
    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", { data: { type: APPLICATION_CLOSE_MESSAGE }, origin: window.location.origin }),
      );
    });
    expect(screen.queryByTitle("Example Application")).not.toBeInTheDocument();
  });

  it("opens a form that needs a Google account in a new tab instead of the pop-up", () => {
    render(<ApplicationFormButton form={{ ...form, requiresGoogleAccount: true }} />);
    fireEvent.click(screen.getByRole("link", { name: "Apply now" }));
    expect(screen.queryByTitle("Example Application")).not.toBeInTheDocument();
    expect(screen.queryByText(/Having trouble/)).not.toBeInTheDocument();
    expect(screen.getByText(/requires a Google account/)).toBeInTheDocument();
  });

  it("writes the fallback link in the visitor's language", () => {
    render(<ApplicationFormButton form={form} locale="es" />);
    expect(screen.getByRole("link", { name: "¿Tiene problemas? Abra la solicitud en una pestaña nueva" })).toBeInTheDocument();
  });

  it("leaves the fallback link off when the form or the button asks", () => {
    const { rerender } = render(<ApplicationFormButton form={{ ...form, hideFallbackLink: true }} />);
    expect(screen.queryByText(/Having trouble/)).not.toBeInTheDocument();
    rerender(<ApplicationFormButton form={form} hideFallbackLink />);
    expect(screen.queryByText(/Having trouble/)).not.toBeInTheDocument();
  });

  it("opens a form marked newTabOnly in a new tab instead of the pop-up", () => {
    render(<ApplicationFormButton form={{ ...form, newTabOnly: true }} />);
    const link = screen.getByRole("link", { name: "Apply now" });
    expect(link).toHaveAttribute("href", "https://example.org/apply");
    expect(link).toHaveAttribute("target", "_blank");
    fireEvent.click(link);
    expect(screen.queryByTitle("Example Application")).not.toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("keeps the page's wrapper layout when the fallback link is not shown", () => {
    render(<ApplicationFormButton form={{ ...form, newTabOnly: true }} wrapperClassName="flex justify-center" />);
    expect(screen.getByRole("link", { name: "Apply now" }).parentElement).toHaveClass("justify-center");
  });
});
