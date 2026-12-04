// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// NormalizedPet -> PetCardItem (templates-sources/patterns/PetCard.tsx), for AdoptablePetsSection mode="local".
import { petSlug } from "./slug.mjs";
import { ageLabel, sexLabel, sizeLabel } from "./vocab.mjs";
const drop = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && !v.length)));

export function toPetCardItem(p) {
  const [imageSrc, ...rest] = p.images;
  return drop({
    id: p.id,
    slug: petSlug(p.name, p.sourceId),
    species: p.species,
    name: p.name,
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
    color: p.color.join(", "),
    weightLabel: p.weight,
    description: p.description,
    temperament: p.temperament.join(", "),
    goodWithDogs: p.goodWith.dogs,
    goodWithKids: p.goodWith.kids,
    goodWithCats: p.goodWith.cats,
    isSpayedNeutered: p.sex === "unknown" ? undefined : p.spayed,
    statusLabel: p.status,
    postedAt: p.createdAt,
  });
}
