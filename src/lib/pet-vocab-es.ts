/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/lib/pet-vocab-es.ts
 * Change it there, then sync it to every site.
 */

/**
 * Spanish for the fixed words PawPlacer sends in English. Add a value here when a pet shows an English
 * breed or status on the Spanish site; a value that is missing is shown as it arrives. Free text is not translated.
 */
export const PET_VOCAB_ES = {
  "gender": {
    "Male": "Macho",
    "Female": "Hembra"
  },
  "statusLabel": {
    "Adoption Pending": "Adopción Pendiente",
    "Available": "Disponible"
  },
  "breed": {
    "Corgi/Boxer mix": "Mezcla de Corgi/Boxer",
    "Belgian Malinois": "Pastor Belga Malinois",
    "Cattle Dog mix": "Mezcla de Perro Ganadero",
    "Mixed breed": "Raza mixta",
    "Mixed Breed": "Raza Mixta",
    "German Shepherd": "Pastor Alemán",
    "German Shepherd mix": "Mezcla de Pastor Alemán",
    "German Shepherd / Sharpei mix": "Mezcla de Pastor Alemán / Sharpei",
    "Anatolian Shepherd mix": "Mezcla de Pastor Anatolio",
    "Cattle mix": "Mezcla de Ganado",
    "Cattle Terrier mix": "Mezcla de Terrier Ganadero"
  }
} as const;
