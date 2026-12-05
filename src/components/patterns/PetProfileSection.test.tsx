import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import PetProfileSection from "@/components/patterns/PetProfileSection";
import { findPetBySlug, petParagraphs } from "@/lib/pet-profile";

const pet = {
  id: "1",
  slug: "nora-abc123",
  name: "Nora",
  imageSrc: "https://example.org/nora.jpg",
  images: ["https://example.org/nora.jpg", "https://example.org/nora2.jpg"],
  breed: "Great Dane",
  gender: "Female",
  size: "Large",
  ageLabel: "3 years",
  weightLabel: "120 lbs",
  statusLabel: "Available",
  description: "First paragraph.\n\nSecond paragraph.",
  goodWithKids: true,
  isSpayedNeutered: true,
  applyUrl: "https://example.org/apply",
};

const renderProfile = (extra = {}) =>
  render(
    <MemoryRouter>
      <PetProfileSection pet={{ ...pet, ...extra }} backHref="/adopt" />
    </MemoryRouter>,
  );

describe("PetProfileSection", () => {
  it("shows the name, stats, bio paragraphs and apply link", () => {
    renderProfile();
    expect(screen.getByRole("heading", { level: 1, name: "Nora" })).toBeInTheDocument();
    expect(screen.getByText("3 years")).toBeInTheDocument();
    expect(screen.getByText("120 lbs")).toBeInTheDocument();
    expect(screen.getByText("First paragraph.")).toBeInTheDocument();
    expect(screen.getByText("Second paragraph.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Apply to adopt" })).toHaveAttribute("href", "https://example.org/apply");
    expect(screen.getByRole("link", { name: "Back to all pets" })).toHaveAttribute("href", "/adopt");
  });

  it("leaves out stats the pet does not have", () => {
    renderProfile({ weightLabel: undefined, applyUrl: undefined });
    expect(screen.queryByText("Weight")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Apply to adopt" })).not.toBeInTheDocument();
  });

  it("switches the main photo from the thumbnail strip", () => {
    renderProfile();
    fireEvent.click(screen.getByRole("button", { name: "Photo 2 of 2" }));
    expect(screen.getByAltText("Meet Nora")).toHaveAttribute("src", "https://example.org/nora2.jpg");
  });

  it("marks the thumbnail images decorative (the button carries the label)", () => {
    renderProfile();
    const thumb = screen.getByRole("button", { name: "Photo 2 of 2" }).querySelector("img");
    expect(thumb).toHaveAttribute("alt", "");
    expect(thumb).toHaveAttribute("aria-hidden", "true");
  });

  it("addresses the email button to the organization when emailTo is given", () => {
    const { rerender } = render(
      <MemoryRouter>
        <PetProfileSection pet={pet} backHref="/adopt" emailTo="info@example.org" />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "Email" }).getAttribute("href")).toMatch(/^mailto:info@example\.org\?subject=Meet%20Nora/);

    rerender(
      <MemoryRouter>
        <PetProfileSection pet={pet} backHref="/adopt" />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "Email" }).getAttribute("href")).toMatch(/^mailto:\?subject=/);
  });

  it("finds a pet by slug and splits paragraphs", () => {
    expect(findPetBySlug([pet], "nora-abc123")?.name).toBe("Nora");
    expect(findPetBySlug([pet], "nope")).toBeUndefined();
    expect(petParagraphs("a\n\n\nb\n")).toEqual(["a", "b"]);
  });
});
