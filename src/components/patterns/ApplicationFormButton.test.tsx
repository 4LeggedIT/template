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
  });

  it("opens a form marked newTabOnly in a new tab instead of the pop-up", () => {
    render(<ApplicationFormButton form={{ ...form, newTabOnly: true }} />);
    const link = screen.getByRole("link", { name: "Apply now" });
    expect(link).toHaveAttribute("href", "https://example.org/apply");
    expect(link).toHaveAttribute("target", "_blank");
    fireEvent.click(link);
    expect(screen.queryByTitle("Example Application")).not.toBeInTheDocument();
  });
});
