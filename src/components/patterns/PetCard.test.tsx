import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import PetCard from "@/components/patterns/PetCard";
import { statusPillClass } from "@/lib/pet-status";

const pet = {
  id: "1",
  name: "Nora",
  imageSrc: "https://example.org/nora.jpg",
  images: ["https://example.org/nora.jpg", "https://example.org/nora2.jpg"],
  breed: "Great Dane",
  gender: "Female",
  statusLabel: "Available",
  summary: "Sweet girl.",
  applyUrl: "https://example.org/apply",
};

describe("PetCard adoptable variant", () => {
  it("shows the status pill and the name in the card body", () => {
    render(<PetCard pet={pet} variant="adoptable" />);
    expect(screen.getByText("Available")).toHaveClass("bg-primary");
    expect(screen.getByRole("heading", { level: 5, name: "Nora" })).toBeInTheDocument();
  });

  it("offers View profile and Read full bio only when a profile link is given", () => {
    const { rerender } = render(
      <MemoryRouter>
        <PetCard pet={pet} variant="adoptable" />
      </MemoryRouter>,
    );
    expect(screen.queryByRole("link", { name: "View profile" })).not.toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <PetCard pet={{ ...pet, profileHref: "/dogs/nora" }} variant="adoptable" />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "View profile" })).toHaveAttribute("href", "/dogs/nora");
    expect(screen.getByRole("link", { name: "Read full bio" })).toHaveAttribute("href", "/dogs/nora");
  });

  it("keeps gallery buttons labelled for assistive tech", () => {
    render(<PetCard pet={pet} variant="adoptable" />);
    expect(screen.getByRole("button", { name: "Prev" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
  });

  it("maps statuses to theme-token pills", () => {
    expect(statusPillClass("Adoption in Process")).toContain("bg-accent");
    expect(statusPillClass("Incoming")).toContain("bg-secondary");
  });
});
