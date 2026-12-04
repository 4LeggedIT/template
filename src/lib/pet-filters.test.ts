import { describe, expect, it } from "vitest";
import {
  emptyPetFilters,
  matchesPetFilters,
  petAgeBucket,
  petFilterOptions,
  sortPets,
} from "@/lib/pet-filters";
import type { PetCardItem } from "@/components/patterns/PetCard";

const now = new Date("2026-12-01T12:00:00");
const pets: PetCardItem[] = [
  { id: "a", name: "Álvaro", imageSrc: "a.jpg", breed: "Great Dane", color: "Merle", gender: "Male", size: "Large", statusLabel: "Available", birthDate: "2026-03-01", goodWithKids: true, postedAt: "2026-02-01" },
  { id: "b", name: "Bella", imageSrc: "b.jpg", breed: "Mastiff", gender: "Female", size: "Large", statusLabel: "Adoption in Process", ageLabel: "5 years", goodWithDogs: true, postedAt: "2026-01-01" },
  { id: "c", name: "Cleo", imageSrc: "c.jpg", gender: "Female", size: "Small", statusLabel: "Available", ageLabel: "senior" },
];

describe("pet filters", () => {
  it("searches name, breed and color without caring about accents or case", () => {
    const state = { ...emptyPetFilters(), query: "alvaro merle" };
    expect(pets.filter((pet) => matchesPetFilters(pet, state, now)).map((pet) => pet.id)).toEqual(["a"]);
  });

  it("ands across groups and ors within one group", () => {
    const state = { ...emptyPetFilters(), status: ["Available"], sex: ["Female", "Male"], size: ["Small"] };
    expect(pets.filter((pet) => matchesPetFilters(pet, state, now)).map((pet) => pet.id)).toEqual(["c"]);
  });

  it("requires good-with to be explicitly true", () => {
    const state = { ...emptyPetFilters(), goodWith: ["kids" as const] };
    expect(pets.filter((pet) => matchesPetFilters(pet, state, now)).map((pet) => pet.id)).toEqual(["a"]);
  });

  it("buckets ages from birthday, text years and keywords", () => {
    expect(petAgeBucket(pets[0], now)).toBe("puppy");
    expect(petAgeBucket(pets[1], now)).toBe("adult");
    expect(petAgeBucket(pets[2], now)).toBe("senior");
  });

  it("sorts longest in rescue first, with undated pets last", () => {
    expect(sortPets(pets, "longest", now).map((pet) => pet.id)).toEqual(["b", "a", "c"]);
    expect(sortPets(pets, "newest", now).map((pet) => pet.id)).toEqual(["a", "b", "c"]);
  });

  it("offers only choices that exist in the data", () => {
    const options = petFilterOptions(pets, now);
    expect(options.status).toEqual(["Adoption in Process", "Available"]);
    expect(options.goodWith).toEqual(["kids", "dogs"]);
    expect(options.hasPostedAt).toBe(true);
  });
});
