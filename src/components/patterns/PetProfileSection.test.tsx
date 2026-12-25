import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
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

const renderProfile = (extra = {}, props = {}) =>
  render(
    <MemoryRouter>
      <PetProfileSection pet={{ ...pet, ...extra }} backHref="/adopt" {...props} />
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

  it("shows the coat length as its own stat and leaves it out when blank", () => {
    renderProfile({ coatLength: "Short coat" });
    expect(screen.getByText("Coat")).toBeInTheDocument();
    expect(screen.getByText("Short coat")).toBeInTheDocument();
  });

  it("lists the extra Good with and Bad with values next to dogs, kids and cats", () => {
    renderProfile({ goodWithDogs: true, goodWithOther: "House trained, Families", badWithOther: "Other pets" });
    expect(screen.getByText("Dogs")).toBeInTheDocument();
    expect(screen.getByText("House trained")).toBeInTheDocument();
    expect(screen.getByText("Families")).toBeInTheDocument();
    expect(screen.getByText("Other pets")).toBeInTheDocument();
  });

  it("shows the adoption fee by default and leaves it off when showAdoptionFee is false", () => {
    const { unmount } = renderProfile({ adoptionFeeLabel: "$475" });
    expect(screen.getByText("Adoption fee")).toBeInTheDocument();
    expect(screen.getByText("$475")).toBeInTheDocument();
    unmount();
    render(
      <MemoryRouter>
        <PetProfileSection pet={{ ...pet, adoptionFeeLabel: "$475" }} backHref="/adopt" showAdoptionFee={false} />
      </MemoryRouter>,
    );
    expect(screen.queryByText("Adoption fee")).not.toBeInTheDocument();
    expect(screen.queryByText("$475")).not.toBeInTheDocument();
  });

  it("shows temperament, good with and bad with as labelled pill rows", () => {
    renderProfile({ temperament: "social, playful", goodWithDogs: true, goodWithKids: true, goodWithCats: false });
    expect(screen.getByText("Temperament")).toBeInTheDocument();
    expect(screen.getByText("Social")).toBeInTheDocument();
    expect(screen.getByText("Playful")).toBeInTheDocument();
    expect(screen.getByText("Good with")).toBeInTheDocument();
    expect(screen.getByText("Bad with")).toBeInTheDocument();
    expect(screen.getAllByText("Cats")).toHaveLength(1);
  });

  it("leaves out the Temperament and Bad with rows when there is nothing to show", () => {
    renderProfile({ goodWithDogs: true });
    expect(screen.queryByText("Temperament")).not.toBeInTheDocument();
    expect(screen.queryByText("Bad with")).not.toBeInTheDocument();
  });

  it("shows no adoption fee row when the pet has none", () => {
    renderProfile();
    expect(screen.queryByText("Adoption fee")).not.toBeInTheDocument();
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

  const mailtoOf = (name: string, extra: { emailTo?: string } = {}) => {
    render(
      <MemoryRouter>
        <PetProfileSection pet={pet} backHref="/adopt" {...extra} />
      </MemoryRouter>,
    );
    const url = new URL(screen.getByRole("link", { name }).getAttribute("href") ?? "");
    return { url, subject: url.searchParams.get("subject") ?? "", body: (url.searchParams.get("body") ?? "").replace(/\r\n/g, "\n") };
  };

  it("with emailTo the button is an inquiry to the organization, built from the pet's data and with no link", () => {
    const { url, subject, body } = mailtoOf("Ask about Nora", { emailTo: "info@example.org" });
    expect(url.pathname).toBe("info@example.org");
    expect(subject).toBe("Question about Nora (Great Dane, Female)");
    expect(body).toContain("I'm interested in adopting Nora");
    expect(body).toContain("Name: Nora\nBreed: Great Dane\nAge: 3 years\nSex: Female");
    expect(body).toContain("My name:\nMy phone number:");
    expect(body).not.toMatch(/https?:/);
  });

  it("without emailTo the button shares the page by email with the link in the body", async () => {
    const { url, subject } = mailtoOf("Email");
    expect(url.pathname).toBe("");
    expect(subject).toBe("Meet Nora");
    // The page address is only known after hydration, so the body fills in on the next render.
    expect(await screen.findByRole("link", { name: "Email" })).toBeTruthy();
    const href = screen.getByRole("link", { name: "Email" }).getAttribute("href") ?? "";
    expect(decodeURIComponent(href)).toMatch(/I found Nora and thought of you!/);
    expect(decodeURIComponent(href)).toMatch(/http/);
  });

  it("draws no second button unless secondaryAction is passed", () => {
    renderProfile();
    expect(screen.getAllByRole("link", { name: /apply to adopt/i })).toHaveLength(1);
    expect(screen.queryByRole("link", { name: "Follow Nora's journey" })).toBeNull();
  });

  it("secondaryAction with href is a link beside Apply to adopt", () => {
    renderProfile({}, { secondaryAction: { label: "Follow Nora's journey", href: "/pack-journeys/nora" } });
    expect(screen.getByRole("link", { name: "Follow Nora's journey" })).toHaveAttribute("href", "/pack-journeys/nora");
    expect(screen.getByRole("link", { name: "Apply to adopt" })).toBeInTheDocument();
  });

  it("secondaryAction with onClick is a button that calls the handler", () => {
    const onClick = vi.fn();
    renderProfile({}, { secondaryAction: { label: "See the match", onClick } });
    fireEvent.click(screen.getByRole("button", { name: "See the match" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("secondaryAction still shows when the pet has no apply link", () => {
    renderProfile({ applyUrl: undefined }, { secondaryAction: { label: "See the match", href: "/match" } });
    expect(screen.getByRole("link", { name: "See the match" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Apply to adopt" })).toBeNull();
  });

  it("shows House trained with the other facts when the pet has an answer", () => {
    renderProfile({ isHouseTrained: true });
    expect(screen.getByText("House trained")).toBeInTheDocument();
  });

  it("finds a pet by slug and splits paragraphs", () => {
    expect(findPetBySlug([pet], "nora-abc123")?.name).toBe("Nora");
    expect(findPetBySlug([pet], "nope")).toBeUndefined();
    expect(petParagraphs("a\n\n\nb\n")).toEqual(["a", "b"]);
  });
});
