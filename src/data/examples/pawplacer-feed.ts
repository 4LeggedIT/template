import type { AdoptablePetLocalItem } from "@/components/patterns/AdoptablePetsSection";
import { exampleCast } from "@/data/examples/cast";
import { daysAgoISO, yearsAgoISO } from "@/data/examples/dates";

/**
 * What `tools/animal-sync` writes for a PawPlacer organization, authored here for the fixed example cast: the listings that
 * passed the site's public-status filter, already shaped as `AdoptablePetsSection` listings. Provider text (breed, color,
 * description) arrives as one language, so it is not translated.
 */
type FeedDog = {
  cast: keyof Pick<typeof exampleCast, "juniper" | "buster" | "willow" | "atlas">;
  breed: string;
  secondaryBreed?: string;
  birthDate: string;
  gender: string;
  size: string;
  color: string;
  weightLabel: string;
  coatLength?: string;
  adoptionFeeLabel?: string;
  description?: string;
  postedDaysAgo: number;
  temperament?: string;
  alias?: string;
  /** Optional: Buster has none, as a pet entered before automated IDs would. */
  customId?: string;
  goodWith?: { dogs?: boolean; kids?: boolean; cats?: boolean };
  isHouseTrained?: boolean;
  goodWithOther?: string;
  badWithOther?: string;
};

const feedDogs: FeedDog[] = [
  { cast: "willow", customId: "26-0004", breed: "Border Collie", secondaryBreed: "Mixed Breed", birthDate: yearsAgoISO(0, 8), gender: "Female", size: "Medium", color: "Black, White", weightLabel: "45 lbs", coatLength: "Medium coat", adoptionFeeLabel: "$475", description: "Quick learner who loves a puzzle toy.", postedDaysAgo: 9, temperament: "affectionate, curious, playful, smart, social", goodWith: { dogs: true, kids: true }, isHouseTrained: true, goodWithOther: "Families" },
  { cast: "buster", breed: "Boxer", secondaryBreed: "Mixed Breed", birthDate: yearsAgoISO(4), gender: "Male", size: "Large", color: "Brown / Chocolate, White", weightLabel: "62 lbs", coatLength: "Short coat", adoptionFeeLabel: "$375", description: "Goofy, loyal, and always up for a walk.", postedDaysAgo: 30, alias: "Buzz", goodWith: { kids: true }, badWithOther: "Other pets" },
  { cast: "juniper", customId: "26-0002", breed: "Labrador Retriever", secondaryBreed: "Mixed Breed", birthDate: yearsAgoISO(2), gender: "Female", size: "Medium", color: "Yellow / Tan / Blond / Fawn", weightLabel: "55 lbs", coatLength: "Short coat", adoptionFeeLabel: "$375", postedDaysAgo: 60, goodWith: { dogs: true, cats: true } },
  { cast: "atlas", customId: "26-0001", breed: "Great Pyrenees", secondaryBreed: "Mixed Breed", birthDate: yearsAgoISO(3), gender: "Male", size: "Large", color: "White", weightLabel: "95 lbs", coatLength: "Long coat", description: "A gentle giant who loves quiet evenings.", postedDaysAgo: 90, alias: "Big A", temperament: "gentle, calm, protective, loyal", goodWith: { dogs: true, kids: true, cats: true } },
];

export const pawPlacerFeedExample: AdoptablePetLocalItem[] = feedDogs.map((dog) => {
  const member = exampleCast[dog.cast];
  return {
    id: `pawplacer:${member.id}`,
    slug: member.id,
    species: "dog",
    name: member.name,
    alias: dog.alias,
    customId: dog.customId,
    imageSrc: member.image,
    imageAlt: member.name,
    breed: dog.breed,
    secondaryBreed: dog.secondaryBreed,
    birthDate: dog.birthDate,
    gender: dog.gender,
    size: dog.size,
    color: dog.color,
    weightLabel: dog.weightLabel,
    coatLength: dog.coatLength,
    adoptionFeeLabel: dog.adoptionFeeLabel,
    description: dog.description,
    statusLabel: "Available",
    temperament: dog.temperament,
    isSpayedNeutered: true,
    isVaccinated: true,
    isMicrochipped: true,
    goodWithDogs: dog.goodWith?.dogs,
    goodWithKids: dog.goodWith?.kids,
    goodWithCats: dog.goodWith?.cats,
    isHouseTrained: dog.isHouseTrained,
    goodWithOther: dog.goodWithOther,
    badWithOther: dog.badWithOther,
    postedAt: daysAgoISO(dog.postedDaysAgo),
    applyUrl: `https://example.org/adopt/${member.id}`,
  };
});
