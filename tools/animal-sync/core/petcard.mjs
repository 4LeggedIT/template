// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// NormalizedPet -> PetCardItem (templates-sources/patterns/PetCard.tsx), for AdoptablePetsSection mode="local".
import { petSlug } from "./slug.mjs";
import { ageLabel, coatLabel, compatLabel, sexLabel, sizeLabel } from "./vocab.mjs";
const drop = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && !v.length)));

/** "$475", or "$475.50" when the fee has cents. */
const feeLabel = (n) => (n > 0 ? `$${Number.isInteger(n) ? n : n.toFixed(2)}` : undefined);

/** `opts.adoptionFee: false` (config `output.adoptionFee`) leaves the fee out of the written list. Default: included. */
export function toPetCardItem(p, opts = {}) {
  const [imageSrc, ...rest] = p.images;
  return drop({
    id: p.id,
    slug: petSlug(p.name, p.sourceId),
    species: p.species,
    name: p.name,
    alias: p.alias,
    imageSrc,
    images: p.images.length > 1 ? p.images : undefined,
    imageAlt: p.name,
    breed: p.breed[0],
    secondaryBreed: p.breed[1],
    ageLabel: p.birthDate || p.ageMonths != null ? undefined : ageLabel(p.ageCategory),
    birthDate: p.birthDate,
    ageAtReferenceMonths: p.birthDate ? undefined : p.ageMonths,
    ageReferenceDate: p.birthDate || p.ageMonths == null ? undefined : p.ageAsOf,
    applyUrl: p.applyUrl,
    gender: sexLabel(p.sex),
    size: sizeLabel(p.size),
    coatLength: coatLabel(p.coatLength),
    color: p.color.join(", "),
    weightLabel: p.weight,
    adoptionFeeLabel: opts.adoptionFee === false ? undefined : feeLabel(p.adoptionFee),
    description: p.description,
    temperament: p.temperament.join(", "),
    goodWithDogs: p.goodWith.dogs,
    goodWithKids: p.goodWith.kids,
    goodWithCats: p.goodWith.cats,
    goodWithOther: (p.goodWithOther ?? []).map(compatLabel).join(", "),
    specialNeeds: (p.specialNeeds ?? []).map(compatLabel).join(", "),
    tags: (p.tags ?? []).map(compatLabel).join(", "),
    badWithOther: (p.badWithOther ?? []).map(compatLabel).join(", "),
    isSpayedNeutered: p.sex === "unknown" ? undefined : p.spayed,
    statusLabel: p.status,
    postedAt: p.createdAt,
  });
}
