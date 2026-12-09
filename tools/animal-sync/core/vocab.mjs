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
// PawPlacer Good with / Bad with values beyond dogs, kids and cats (those three have their own fields). Known keys get a fixed label;
// an unknown key is split from camelCase/snake_case into words, so a value PawPlacer adds later still shows.
export const COMPAT_LABELS = {
  seniors: "Seniors", otherPets: "Other pets", cognitiveDisability: "Cognitive disability", physicalDisability: "Physical disability",
  smallApartments: "Small apartments", outdoorsLiving: "Outdoors living", frequentTravelers: "Frequent travelers", firstTimeOwners: "First-time owners",
  houseTrained: "House trained", activeLifestyle: "Active lifestyle", sedentaryLifestyle: "Sedentary lifestyle", families: "Families",
};
export const compatLabel = (k) => COMPAT_LABELS[k] ?? cap(String(k).replace(/[_-]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase());
export const coatLabel = (c) => (c ? (c === "hairless" ? "Hairless" : `${cap(c)} coat`) : undefined);
