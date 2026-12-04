/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/lib/pet-filters.ts
 * Change it there, then sync it to every site.
 */
import type { PetCardItem } from "@/components/patterns/PetCard";
import { resolvePetAgeMonths } from "@/lib/pet-age";

export type PetAgeBucket = "young" | "adult" | "senior" | "puppy";
export type PetSort = "longest" | "newest" | "name" | "youngest" | "oldest";
export type PetGoodWith = "kids" | "dogs" | "cats";

export type PetFilterState = {
  query: string;
  status: string[];
  sex: string[];
  size: string[];
  age: PetAgeBucket[];
  goodWith: PetGoodWith[];
  sort: PetSort;
};

export const emptyPetFilters = (sort: PetSort = "name"): PetFilterState => ({
  query: "",
  status: [],
  sex: [],
  size: [],
  age: [],
  goodWith: [],
  sort,
});

const fold = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export const petAgeBucket = (pet: PetCardItem, now = new Date()): PetAgeBucket | undefined => {
  const months = resolvePetAgeMonths(pet, now);
  if (months === undefined) return undefined;
  if (months < 12) return "puppy";
  if (months < 36) return "young";
  if (months < 84) return "adult";
  return "senior";
};

export const activePetFilterCount = (state: PetFilterState) =>
  state.status.length + state.sex.length + state.size.length + state.age.length + state.goodWith.length;

export const hasActivePetFilters = (state: PetFilterState) =>
  Boolean(state.query.trim()) || activePetFilterCount(state) > 0;

const searchText = (pet: PetCardItem) =>
  fold(
    [pet.name, pet.alias, pet.breed, pet.secondaryBreed, pet.color, pet.temperament, pet.locationLabel, pet.gender, pet.size]
      .filter(Boolean)
      .join(" "),
  );

const goodWithKey: Record<PetGoodWith, "goodWithKids" | "goodWithDogs" | "goodWithCats"> = {
  kids: "goodWithKids",
  dogs: "goodWithDogs",
  cats: "goodWithCats",
};

export const matchesPetFilters = (pet: PetCardItem, state: PetFilterState, now = new Date()) => {
  const query = fold(state.query.trim());
  if (query && !query.split(/\s+/).every((word) => searchText(pet).includes(word))) return false;
  if (state.status.length && !state.status.includes(pet.statusLabel ?? "")) return false;
  if (state.sex.length && !state.sex.includes(pet.gender ?? "")) return false;
  if (state.size.length && !state.size.includes(pet.size ?? "")) return false;
  if (state.age.length) {
    const bucket = petAgeBucket(pet, now);
    if (!bucket || !state.age.includes(bucket)) return false;
  }
  if (state.goodWith.some((key) => pet[goodWithKey[key]] !== true)) return false;
  return true;
};

const time = (value?: string) => {
  const parsed = value ? Date.parse(value) : Number.NaN;
  return Number.isNaN(parsed) ? undefined : parsed;
};

export const sortPets = <T extends PetCardItem>(pets: T[], sort: PetSort, now = new Date()): T[] => {
  const byName = (a: T, b: T) => (a.name ?? "").localeCompare(b.name ?? "", undefined, { sensitivity: "base" });
  const copy = [...pets];
  if (sort === "name") return copy.sort(byName);
  if (sort === "longest" || sort === "newest") {
    const direction = sort === "longest" ? 1 : -1;
    return copy.sort((a, b) => {
      const at = time(a.postedAt);
      const bt = time(b.postedAt);
      if (at === undefined && bt === undefined) return byName(a, b);
      if (at === undefined) return 1;
      if (bt === undefined) return -1;
      return at === bt ? byName(a, b) : (at - bt) * direction;
    });
  }
  const direction = sort === "youngest" ? 1 : -1;
  return copy.sort((a, b) => {
    const am = resolvePetAgeMonths(a, now);
    const bm = resolvePetAgeMonths(b, now);
    if (am === undefined && bm === undefined) return byName(a, b);
    if (am === undefined) return 1;
    if (bm === undefined) return -1;
    return am === bm ? byName(a, b) : (am - bm) * direction;
  });
};

/** Distinct values present in the data, so the bar never offers a choice that matches nothing. */
export const petFilterOptions = (pets: PetCardItem[], now = new Date()) => {
  const distinct = (read: (pet: PetCardItem) => string | undefined) =>
    [...new Set(pets.map(read).filter((value): value is string => Boolean(value)))].sort((a, b) => a.localeCompare(b));
  const buckets: PetAgeBucket[] = ["puppy", "young", "adult", "senior"];
  const present = new Set(pets.map((pet) => petAgeBucket(pet, now)));
  return {
    status: distinct((pet) => pet.statusLabel),
    sex: distinct((pet) => pet.gender),
    size: distinct((pet) => pet.size),
    age: buckets.filter((bucket) => present.has(bucket)),
    goodWith: (["kids", "dogs", "cats"] as PetGoodWith[]).filter((key) =>
      pets.some((pet) => pet[goodWithKey[key]] === true),
    ),
    hasPostedAt: pets.some((pet) => time(pet.postedAt) !== undefined),
  };
};
