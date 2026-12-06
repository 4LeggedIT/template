import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import SuccessStoriesSection, { type SuccessStoryItem } from "@/components/patterns/SuccessStoriesSection";

const story: SuccessStoryItem = {
  id: "willow",
  name: "Willow",
  imageSrc: "/w.jpg",
  ctaLinks: [{ label: "Apply to Adopt", href: "https://example.org/apply?petId=1", external: true }],
};

const renderSection = (onCtaClick?: (...args: never[]) => boolean | void) =>
  render(
    <MemoryRouter>
      <SuccessStoriesSection stories={[story]} onCtaClick={onCtaClick as never} />
    </MemoryRouter>,
  );

describe("SuccessStoriesSection onCtaClick", () => {
  it("hands a plain click to the handler and keeps the page", () => {
    const handler = vi.fn();
    renderSection(handler);
    const link = screen.getByRole("link", { name: "Apply to Adopt" });
    expect(fireEvent.click(link)).toBe(false);
    expect(handler).toHaveBeenCalledWith(story.ctaLinks![0], story);
  });

  it("follows the link when the handler returns false or the click is modified", () => {
    const handler = vi.fn(() => false);
    renderSection(handler);
    const link = screen.getByRole("link", { name: "Apply to Adopt" });
    expect(fireEvent.click(link)).toBe(true);
    expect(fireEvent.click(link, { metaKey: true })).toBe(true);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("is a plain link without a handler", () => {
    renderSection();
    expect(fireEvent.click(screen.getByRole("link", { name: "Apply to Adopt" }))).toBe(true);
  });
});
