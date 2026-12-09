// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { toPetCardItem } from "../core/petcard.mjs";

/** Writes PetCardItem[] for AdoptablePetsSection mode="local" (+ a small meta file). */
export async function writeJson(pets, { out, adoptionFee, locale }) {
  await mkdir(dirname(out), { recursive: true });
  const items = pets.map((p) => toPetCardItem(p, { adoptionFee, locale }));
  await writeFile(out, JSON.stringify(items, null, 2) + "\n");
  return items;
}

/** Writes DogSpotlightItem[] for DogSpotlightSection. */
export async function writeSpotlightJson(items, { out }) {
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, JSON.stringify(items, null, 2) + "\n");
  return items;
}
