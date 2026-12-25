/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/lib/adoptable-pets-labels.ts
 * Change it there, then sync it to every site.
 */
import type { AdoptablePetsSectionLabels } from "@/components/patterns/AdoptablePetsSection";
import type { PetProfileLabels } from "@/components/patterns/PetProfileSection";

/**
 * Ready-made English and Spanish text for the adoptable-pets list (cards, filter bar) and the pet profile page.
 * Pass `labels` to AdoptablePetsSection and `profile` to PetProfileSection. Placeholders such as {name},
 * {shown} and {total} are filled in by the patterns. A site writes only its own page copy (hero, SEO, buttons).
 */
export type AdoptablePetsLabelBundle = {
  labels: AdoptablePetsSectionLabels;
  profile: PetProfileLabels;
};

const en = {
  "labels": {
    "descriptionSummary": "Meet",
    "noLocalListings": "No adoptable listings are posted right now.",
    "featured": "Featured",
    "galleryPrev": "Prev",
    "galleryNext": "Next",
    "descriptionExpand": "(expand)",
    "descriptionCollapse": "(collapse)",
    "goodWith": "Good with:",
    "badWith": "Bad with:",
    "temperament": "Temperament:",
    "goodWithDogs": "Dogs",
    "goodWithKids": "Kids",
    "goodWithCats": "Cats",
    "applyLabel": "Apply to adopt",
    "viewProfileLabel": "View profile",
    "readFullBioLabel": "Read full bio",
    "statusPrefix": "Status:",
    "houseTrainedLabel": "House trained",
    "spayNeuterLabel": "Spayed/neutered",
    "vaccinatedLabel": "Vaccinated",
    "microchippedLabel": "Microchipped",
    "yesLabel": "Yes",
    "noLabel": "No",
    "noMatchingListings": "No pets match your search.",
    "clearFilters": "Clear filters"
  },
  "filterBar": {
    "searchPlaceholder": "Search by name, breed or color",
    "searchLabel": "Search pets",
    "clearSearch": "Clear search",
    "filters": "Filters",
    "status": "Status",
    "sex": "Sex",
    "size": "Size",
    "age": "Age",
    "goodWith": "Good with",
    "kids": "Kids",
    "dogs": "Dogs",
    "cats": "Cats",
    "puppy": "Under 1 year",
    "young": "1 to 3 years",
    "adult": "3 to 7 years",
    "senior": "7+ years",
    "sortLabel": "Sort by",
    "sortLongest": "Longest in rescue",
    "sortNewest": "Newest arrivals",
    "sortName": "Name A to Z",
    "sortYoungest": "Youngest first",
    "sortOldest": "Oldest first",
    "clearAll": "Clear all",
    "showing": "Showing {shown} of {total}"
  },
  "profile": {
    "back": "Back to all pets",
    "age": "Age",
    "sex": "Sex",
    "size": "Size",
    "weight": "Weight",
    "adoptionFee": "Adoption fee",
    "temperament": "Temperament",
    "badWith": "Bad with",
    "color": "Color",
    "about": "About",
    "goodWith": "Good with",
    "kids": "Kids",
    "dogs": "Dogs",
    "cats": "Cats",
    "health": "Health",
    "houseTrained": "House trained",
    "spayNeuter": "Spayed or neutered",
    "vaccinated": "Vaccinated",
    "microchipped": "Microchipped",
    "yes": "Yes",
    "no": "No",
    "apply": "Apply to adopt",
    "share": "Share",
    "copyLink": "Copy link",
    "linkCopied": "Link copied",
    "email": "Email",
    "emailSubject": "Meet {name}",
    "photoOf": "Photo {n} of {total}",
    "emailInquiry": "Ask about {name}",
    "emailInquirySubject": "Question about {name}",
    "emailInquiryBody": "Hello,\n\nI'm interested in adopting {name} and would like to know more about the adoption process.\n\n{details}\n\nMy name:\nMy phone number:\n\nThank you!",
    "emailShareBody": "I found {name} and thought of you!\n\n{details}\n\n{url}",
    "nameLabel": "Name",
    "breedLabel": "Breed"
  }
};

const es = {
  "labels": {
    "descriptionSummary": "Conoce a",
    "noLocalListings": "No hay mascotas disponibles para adopción en este momento.",
    "featured": "Destacado",
    "galleryPrev": "Ant",
    "galleryNext": "Sig",
    "descriptionExpand": "(expandir)",
    "descriptionCollapse": "(cerrar)",
    "goodWith": "Buena con:",
    "badWith": "Mala con:",
    "temperament": "Temperamento:",
    "goodWithDogs": "Perros",
    "goodWithKids": "Niños",
    "goodWithCats": "Gatos",
    "applyLabel": "Solicitar adopción",
    "viewProfileLabel": "Ver perfil",
    "readFullBioLabel": "Leer biografía completa",
    "statusPrefix": "Estado:",
    "houseTrainedLabel": "Entrenado/a para la casa",
    "spayNeuterLabel": "Esterilizado/a",
    "vaccinatedLabel": "Vacunado/a",
    "microchippedLabel": "Con microchip",
    "yesLabel": "Sí",
    "noLabel": "No",
    "noMatchingListings": "Ninguna mascota coincide con su búsqueda.",
    "clearFilters": "Borrar filtros"
  },
  "filterBar": {
    "searchPlaceholder": "Buscar por nombre, raza o color",
    "searchLabel": "Buscar mascotas",
    "clearSearch": "Borrar búsqueda",
    "filters": "Filtros",
    "status": "Estado",
    "sex": "Sexo",
    "size": "Tamaño",
    "age": "Edad",
    "goodWith": "Se lleva bien con",
    "kids": "Niños",
    "dogs": "Perros",
    "cats": "Gatos",
    "puppy": "Menos de 1 año",
    "young": "1 a 3 años",
    "adult": "3 a 7 años",
    "senior": "7 años o más",
    "sortLabel": "Ordenar por",
    "sortLongest": "Más tiempo en el rescate",
    "sortNewest": "Llegadas recientes",
    "sortName": "Nombre de A a Z",
    "sortYoungest": "Más jóvenes primero",
    "sortOldest": "Más grandes primero",
    "clearAll": "Borrar todo",
    "showing": "Mostrando {shown} de {total}"
  },
  "profile": {
    "back": "Volver a todas las mascotas",
    "age": "Edad",
    "sex": "Sexo",
    "size": "Tamaño",
    "weight": "Peso",
    "adoptionFee": "Cuota de adopción",
    "temperament": "Temperamento",
    "badWith": "No se lleva bien con",
    "color": "Color",
    "about": "Acerca de",
    "goodWith": "Se lleva bien con",
    "kids": "Niños",
    "dogs": "Perros",
    "cats": "Gatos",
    "health": "Salud",
    "houseTrained": "Entrenado/a para la casa",
    "spayNeuter": "Esterilizado/a",
    "vaccinated": "Vacunado/a",
    "microchipped": "Con microchip",
    "yes": "Sí",
    "no": "No",
    "apply": "Solicitar adopción",
    "share": "Compartir",
    "copyLink": "Copiar enlace",
    "linkCopied": "Enlace copiado",
    "email": "Correo electrónico",
    "emailSubject": "Conozca a {name}",
    "photoOf": "Foto {n} de {total}",
    "emailInquiry": "Preguntar por {name}",
    "emailInquirySubject": "Pregunta sobre {name}",
    "emailInquiryBody": "Hola:\n\nMe interesa adoptar a {name} y quisiera saber más sobre el proceso de adopción.\n\n{details}\n\nMi nombre:\nMi teléfono:\n\nGracias.",
    "emailShareBody": "Encontré a {name} y pensé en usted.\n\n{details}\n\n{url}",
    "nameLabel": "Nombre",
    "breedLabel": "Raza"
  }
};

const bundles = { en, es } as const;

/** The label bundle for a language code ("es", "es-PR" and so on use Spanish; anything else uses English). */
export const getAdoptablePetsLabels = (language: string): AdoptablePetsLabelBundle => {
  const b = language.toLowerCase().startsWith("es") ? bundles.es : bundles.en;
  return { labels: { ...b.labels, filterBar: b.filterBar }, profile: b.profile };
};
