// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// Vocabulary as data, so a new provider only adds a table row, not code.
export const AGE_LABELS = { baby: "Baby", puppy: "Puppy", kitten: "Kitten", young: "Young", adult: "Adult", senior: "Senior" };
export const SEX_LABELS = { male: "Male", female: "Female" }; // "unknown" -> omitted
export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
export const ageLabel = (c) => (c ? AGE_LABELS[c] ?? cap(c) : undefined);
export const sexLabel = (s) => SEX_LABELS[s];
export const sizeLabel = (s) => (s ? cap(s) : undefined);
// PawPlacer/Petfinder coat lengths: short, medium, long, wire, hairless, curly. "Hairless" stands alone; the rest read as "<x> coat".
export const coatLabel = (c) => (c ? (c === "hairless" ? "Hairless" : `${cap(c)} coat`) : undefined);
