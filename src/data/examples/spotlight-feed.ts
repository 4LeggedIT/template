import type { DogSpotlightItem } from "@/components/patterns/DogSpotlightSection";
import { exampleCast, EXAMPLE_RESCUE } from "@/data/examples/cast";
import { daysAgoISO, yearsAgoISO } from "@/data/examples/dates";
import { manifest } from "../../../tools/animal-sync/adapters/manifest.mjs";
import { pawplacer } from "../../../tools/animal-sync/adapters/pawplacer.mjs";
import { selectSpotlight, toSpotlightItem } from "../../../tools/animal-sync/core/spotlight.mjs";

/**
 * The /standards/dog-spotlight rows are produced by the SAME code `tools/animal-sync` runs at build time
 * (`pawplacer.normalize`, `manifest.normalize`, `selectSpotlight`, `toSpotlightItem`), fed with the fixed example cast, so the
 * examples cannot drift from the tool. Nothing here calls a provider.
 */
type CastKey = keyof typeof exampleCast;

// A PawPlacer organization's pets as the API returns them (only the fields the adapter reads), listed oldest first.
const feedRows: { cast: CastKey; status: string; listedDaysAgo: number; birth: string; sex: "male" | "female"; size: string }[] = [
  { cast: "atlas", status: "Available", listedDaysAgo: 120, birth: yearsAgoISO(3), sex: "male", size: "large" },
  { cast: "juniper", status: "Available", listedDaysAgo: 95, birth: yearsAgoISO(2), sex: "female", size: "medium" },
  { cast: "buster", status: "Available", listedDaysAgo: 60, birth: yearsAgoISO(4), sex: "male", size: "large" },
  { cast: "ranger", status: "Hold", listedDaysAgo: 45, birth: yearsAgoISO(4), sex: "male", size: "medium" },
  { cast: "willow", status: "Available", listedDaysAgo: 30, birth: yearsAgoISO(0, 8), sex: "female", size: "medium" },
  { cast: "maple", status: "Available", listedDaysAgo: 12, birth: yearsAgoISO(2), sex: "female", size: "small" },
  { cast: "poppy", status: "Available", listedDaysAgo: 5, birth: yearsAgoISO(1), sex: "female", size: "small" },
];

const pawplacerPayload = {
  pets: feedRows.map((row) => {
    const dog = exampleCast[row.cast];
    return {
      id: dog.id,
      name: dog.name,
      species: "dog",
      status: row.status,
      show_public: true,
      is_sample: false,
      breed: dog.breed.split(", "),
      color: [],
      sex: row.sex,
      size: row.size,
      age_birthday: row.birth,
      image_urls: [dog.image],
      created_at: `${daysAgoISO(row.listedDaysAgo)}T18:00:00.000+00:00`,
      updated_at: `${daysAgoISO(row.listedDaysAgo)}T18:00:00.000+00:00`,
    };
  }),
};

// A hand-kept list, in the order the staff wrote it. No provider and no API key.
const manualRows = (["biscuit", "ranger", "maple"] as const).map((key) => ({
  id: exampleCast[key].id,
  name: exampleCast[key].name,
  image: exampleCast[key].image,
  breed: exampleCast[key].breed,
  gender: exampleCast[key].gender,
  detailsUrl: `https://example.org/adopt/${exampleCast[key].id}`,
}));

const ctx = { ...EXAMPLE_RESCUE, link: "profile" };
const feedPets = pawplacer
  .normalize(pawplacerPayload, { publicStatuses: ["Available"], species: ["dog"], baseUrl: "https://example.org", imageBase: "" })
  .filter((p) => p.eligible);
const manualPets = manifest.normalize(manualRows).filter((p) => p.eligible);

const toItems = (pets: unknown[], options: object): DogSpotlightItem[] =>
  selectSpotlight(pets, options).map((p: unknown) => toSpotlightItem(p, ctx));

/** `pick: "oldest", count: 4`: the four longest-listed Available dogs; the dog on Hold is filtered out first. */
export const spotlightOldestExample = toItems(feedPets, { pick: "oldest", count: 4 });

/** `pick: "manual", count: 3`: exactly the hand-kept list, in the order written. */
export const spotlightManualExample = toItems(manualPets, { pick: "manual", count: 3 });

/** `pick: "oldest", pin: ["Poppy"], count: 4`: one dog the staff always want shown, then the longest-listed. */
export const spotlightPinnedExample = toItems(feedPets, { pick: "oldest", count: 4, pin: ["Poppy"] });
