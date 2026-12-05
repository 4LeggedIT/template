// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// Selection + mapping for DogSpotlightSection ("forgotten favorites" and similar curated rows).
// Source-agnostic: it only sees NormalizedPet[], so PawPlacer, a hand-kept manifest, or any future adapter
// feed it the same way.
import { ageLabel, sexLabel, sizeLabel } from "./vocab.mjs";

const time = (p) => p.createdAt ?? "";
const PICKS = {
  // Longest listed first. Pets with no date sort last so they never beat a dated one.
  oldest: (a, b) => (time(a) && !time(b) ? -1 : !time(a) && time(b) ? 1 : time(a).localeCompare(time(b))),
  newest: (a, b) => time(b).localeCompare(time(a)),
  // Keep the order the sources produced (a hand-kept list stays exactly as written).
  manual: () => 0,
};
export const PICK_MODES = Object.keys(PICKS);

const norm = (v) => String(v).trim().toLowerCase();
const matches = (p, key) => p.id === key || norm(p.name) === norm(key) || p.sourceId === key;

/**
 * Choose which pets to show.
 *   pick    "oldest" | "newest" | "manual"   how to order what is left after pin/exclude
 *   count   how many to show (default 4)
 *   pin     ids or names that always come first, in the order given (if they are eligible)
 *   exclude ids or names that never appear
 */
export function selectSpotlight(pets, { pick = "oldest", count = 4, pin = [], exclude = [] } = {}) {
  if (!PICKS[pick]) throw new Error(`spotlight: unknown pick "${pick}" (use ${PICK_MODES.join(", ")})`);
  const allowed = pets.filter((p) => !exclude.some((k) => matches(p, k)));
  const pinned = pin.flatMap((k) => allowed.filter((p) => matches(p, k))).filter((p, i, a) => a.indexOf(p) === i);
  const rest = allowed.filter((p) => !pinned.includes(p)).sort(PICKS[pick]);
  return [...pinned, ...rest].slice(0, Math.max(0, count));
}

const drop = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== ""));

/**
 * NormalizedPet -> DogSpotlightItem (LocalAdoptableManifestItem).
 * link: "profile" (the provider's page for the animal) | "apply" (its application form) |
 *       "site" (one page on the rescue's own site, `sitePath`, for every animal; visitors never leave the site).
 */
export function toSpotlightItem(p, { rescueId, rescueName, link = "profile", sitePath } = {}) {
  if (link === "site" && !/^\/(?!\/)/.test(sitePath ?? "")) throw new Error('spotlight: link "site" needs sitePath, a path on this site such as "/adoptable-pets"');
  const detailsUrl = link === "site" ? sitePath : link === "apply" ? p.applyUrl ?? p.profileUrl : p.profileUrl ?? p.applyUrl;
  return drop({
    id: p.id,
    name: p.name,
    rescueId,
    rescueName,
    detailsUrl,
    image: p.images[0],
    breed: p.breed.join(" / "),
    gender: sexLabel(p.sex),
    birthDate: p.birthDate,
    age: p.birthDate ? undefined : ageLabel(p.ageCategory),
    size: sizeLabel(p.size),
  });
}
