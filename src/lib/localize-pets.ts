/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/lib/localize-pets.ts
 * Change it there, then sync it to every site.
 */
import { resolvePetAgeLabel } from "@/lib/pet-age";
import { PET_VOCAB_ES } from "@/lib/pet-vocab-es";

/**
 * PawPlacer text arrives in English. On the Spanish site, translate the fixed vocabulary (sex, status, breed,
 * size) from lib/pet-vocab-es.ts and the calculated age. Free text (description, color) stays as written.
 */
const SIZE_ES: Record<string, string> = { Small: "Pequeño", Medium: "Mediano", Large: "Grande", "Extra Large": "Extra grande" };
const AGE_WORD_ES: Record<string, string> = { Puppy: "Cachorro", Baby: "Bebé", Young: "Joven", Adult: "Adulto", Senior: "Mayor" };

const ageToSpanish = (label: string) =>
  label
    .replace(/(\d+) years?/g, (_, n) => `${n} ${n === "1" ? "año" : "años"}`)
    .replace(/(\d+) months?/g, (_, n) => `${n} ${n === "1" ? "mes" : "meses"}`)
    .replace(/\b(Puppy|Baby|Young|Adult|Senior)\b/g, (w) => AGE_WORD_ES[w] ?? w);

type Localizable = {
  gender?: string;
  breed?: string;
  secondaryBreed?: string;
  size?: string;
  statusLabel?: string;
  birthDate?: string;
  ageLabel?: string;
  ageLabelOverride?: string;
};

const vocab: { gender: Record<string, string>; statusLabel: Record<string, string>; breed: Record<string, string> } = PET_VOCAB_ES;
const tr = (map: Record<string, string>, v?: string) => (v ? map[v] ?? v : v);
const isSpanish = (language: string) => language.toLowerCase().startsWith("es");

export const localizePet = <T extends Localizable>(pet: T, language: string): T => {
  if (!isSpanish(language)) return pet;
  return {
    ...pet,
    gender: tr(vocab.gender, pet.gender),
    breed: tr(vocab.breed, pet.breed),
    secondaryBreed: tr(vocab.breed, pet.secondaryBreed),
    size: tr(SIZE_ES, pet.size),
    statusLabel: tr(vocab.statusLabel, pet.statusLabel),
    ageLabelOverride: ageToSpanish(resolvePetAgeLabel(pet) ?? ""),
  };
};

export const localizePets = <T extends Localizable>(pets: T[], language: string): T[] =>
  isSpanish(language) ? pets.map((p) => localizePet(p, language)) : pets;

/** Spotlight cards read the age from `age` (falling back to the birthday) and show the sex as written. */
export const localizeSpotlightDogs = <T extends { gender?: string; breed?: string; age?: string; birthDate?: string }>(dogs: T[], language: string): T[] =>
  isSpanish(language)
    ? dogs.map((d) => ({
        ...d,
        gender: tr(vocab.gender, d.gender),
        breed: tr(vocab.breed, d.breed),
        age: ageToSpanish(resolvePetAgeLabel({ ageLabel: d.age, birthDate: d.birthDate }) ?? ""),
        // The section recalculates the age from the birthday when there is one, in English; the age above wins without it.
        birthDate: undefined,
      }))
    : dogs;
