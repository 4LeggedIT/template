// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// Vocabulary as data, so a new provider only adds a table row, not code.
export const AGE_LABELS = { baby: "Baby", puppy: "Puppy", kitten: "Kitten", young: "Young", adult: "Adult", senior: "Senior" };
export const SEX_LABELS = { male: "Male", female: "Female" }; // "unknown" -> omitted
export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
// Translated vocabulary, chosen with config `output.locale` ("es"). A value with no entry stays in English, so nothing disappears.
export const LOCALES = {
  es: {
    age: { baby: "Cachorro", puppy: "Cachorro", kitten: "Gatito", young: "Joven", adult: "Adulto", senior: "Mayor" },
    sex: { male: "Macho", female: "Hembra" },
    size: { small: "Pequeño", medium: "Mediano", large: "Grande", xlarge: "Extra grande", extra_large: "Extra grande" },
    coat: { short: "Pelo corto", medium: "Pelo mediano", long: "Pelo largo", wire: "Pelo duro", hairless: "Sin pelo", curly: "Pelo rizado" },
    compat: {
      seniors: "Personas mayores", otherPets: "Otras mascotas", cognitiveDisability: "Discapacidad cognitiva", physicalDisability: "Discapacidad física",
      smallApartments: "Apartamentos pequeños", outdoorsLiving: "Vida al aire libre", frequentTravelers: "Viajeros frecuentes", firstTimeOwners: "Dueños primerizos",
      houseTrained: "Entrenado para la casa", activeLifestyle: "Estilo de vida activo", sedentaryLifestyle: "Estilo de vida sedentario", families: "Familias",
    },
    temperament: {
      affectionate: "cariñoso", aggressive: "agresivo", curious: "curioso", docile: "dócil", energetic: "enérgico", gentle: "gentil", independent: "independiente",
      smart: "inteligente", loyal: "leal", playful: "juguetón", protective: "protector", rough: "brusco", mischievous: "travieso", cuddly: "mimoso", shy: "tímido",
      vocal: "ladrador", fearful: "temeroso", moody: "temperamental", quiet: "tranquilo", social: "sociable", stubborn: "terco",
    },
  },
};
export const ageLabel = (c, loc) => (c ? LOCALES[loc]?.age[c] ?? AGE_LABELS[c] ?? cap(c) : undefined);
export const sexLabel = (s, loc) => LOCALES[loc]?.sex[s] ?? SEX_LABELS[s];
export const sizeLabel = (s, loc) => (s ? LOCALES[loc]?.size[s] ?? cap(s) : undefined);
export const temperamentLabel = (t, loc) => LOCALES[loc]?.temperament[t] ?? t;
// PawPlacer/Petfinder coat lengths: short, medium, long, wire, hairless, curly. "Hairless" stands alone; the rest read as "<x> coat".
// PawPlacer Good with / Bad with values beyond dogs, kids and cats (those three have their own fields). Known keys get a fixed label;
// an unknown key is split from camelCase/snake_case into words, so a value PawPlacer adds later still shows.
export const COMPAT_LABELS = {
  seniors: "Seniors", otherPets: "Other pets", cognitiveDisability: "Cognitive disability", physicalDisability: "Physical disability",
  smallApartments: "Small apartments", outdoorsLiving: "Outdoors living", frequentTravelers: "Frequent travelers", firstTimeOwners: "First-time owners",
  houseTrained: "House trained", activeLifestyle: "Active lifestyle", sedentaryLifestyle: "Sedentary lifestyle", families: "Families",
};
export const compatLabel = (k, loc) => LOCALES[loc]?.compat[k] ?? COMPAT_LABELS[k] ?? cap(String(k).replace(/[_-]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase());
export const coatLabel = (c, loc) => (c && LOCALES[loc]?.coat[c] ? LOCALES[loc].coat[c] : c ? (c === "hairless" ? "Hairless" : `${cap(c)} coat`) : undefined);
