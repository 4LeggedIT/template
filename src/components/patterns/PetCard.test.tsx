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
  it("shows House trained as its own line on both variants, and nothing when unknown", () => {
    const { rerender } = render(<PetCard pet={{ ...pet, isHouseTrained: true }} variant="adoptable" />);
    expect(screen.getByText("House trained: Yes")).toBeInTheDocument();
    rerender(<PetCard pet={{ ...pet, isHouseTrained: false }} variant="placement" />);
    expect(screen.getByText("House trained: No")).toBeInTheDocument();
    rerender(<PetCard pet={pet} variant="adoptable" />);
    expect(screen.queryByText(/House trained/)).not.toBeInTheDocument();
  });

  it("shows the status pill and the name in the card body", () => {
    render(<PetCard pet={pet} variant="adoptable" />);
    expect(screen.getByText("Available")).toHaveClass("bg-primary");
    expect(screen.getByRole("heading", { level: 5, name: "Nora" })).toBeInTheDocument();
  });

  it("shows the alias in small type by default and hides it with showAlias={false}", () => {
    const { rerender } = render(<PetCard pet={{ ...pet, alias: "Nonny" }} variant="adoptable" />);
    expect(screen.getByText("(Nonny)")).toHaveClass("text-sm", "text-muted-foreground");
    expect(screen.getByRole("heading", { level: 5 })).toHaveTextContent("Nora(Nonny)");
    rerender(<PetCard pet={{ ...pet, alias: "Nonny" }} variant="adoptable" showAlias={false} />);
    expect(screen.queryByText("(Nonny)")).not.toBeInTheDocument();
  });

  it("keeps the health line (spayed/neutered, vaccinated, microchipped) off the adoptable card but on the placement card", () => {
    const health = { isSpayedNeutered: true, isVaccinated: true, isMicrochipped: true };
    const { rerender } = render(<PetCard pet={{ ...pet, ...health }} variant="adoptable" />);
    expect(screen.queryByText(/Microchipped/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Spayed/)).not.toBeInTheDocument();
    rerender(<PetCard pet={{ ...pet, ...health }} variant="placement" />);
    expect(screen.getByText(/Microchipped: Yes/)).toBeInTheDocument();
  });

  it("shows the coat length beside size and color", () => {
    render(<PetCard pet={{ ...pet, size: "Medium", coatLength: "Short coat" }} variant="adoptable" />);
    expect(screen.getByText("Short coat")).toBeInTheDocument();
  });

  it("shows Temperament, Good with and Bad with as labelled pill rows, and skips empty rows", () => {
    const { rerender } = render(
      <PetCard pet={{ ...pet, temperament: "social, playful", goodWithDogs: true, goodWithCats: false }} variant="adoptable" />,
    );
    expect(screen.getByText("Temperament:")).toBeInTheDocument();
    expect(screen.getByText("Social")).toBeInTheDocument();
    expect(screen.getByText("Good with:")).toBeInTheDocument();
    expect(screen.getByText("Bad with:")).toBeInTheDocument();
    rerender(<PetCard pet={pet} variant="adoptable" />);
    expect(screen.queryByText("Temperament:")).not.toBeInTheDocument();
    expect(screen.queryByText("Bad with:")).not.toBeInTheDocument();
  });

  it("adds the extra Good with and Bad with values (goodWithOther, badWithOther) to those rows", () => {
    render(<PetCard pet={{ ...pet, goodWithDogs: true, goodWithOther: "House trained, Families", badWithOther: "Other pets" }} variant="adoptable" />);
    expect(screen.getByText("Dogs")).toBeInTheDocument();
    expect(screen.getByText("House trained")).toBeInTheDocument();
    expect(screen.getByText("Families")).toBeInTheDocument();
    expect(screen.getByText("Bad with:")).toBeInTheDocument();
    expect(screen.getByText("Other pets")).toBeInTheDocument();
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
