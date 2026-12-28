// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// Rebuilds the recorded-payload fixture: the shape of GET /api/pets?limit=100 (newest first) for a fictional
// organization and the template's example cast. Only the fields that vary are listed; API defaults are filled in.
// The five pets cover: a birthday, years-only age, a Hold status, a second breed, and an empty description.
import { writeFileSync } from "node:fs";
const org = "00000000-0000-4000-8000-000000000000";
const base = (o) => ({
  custom_id: null, microchip_id: null, sex: "unknown", size: "", tags: [], breed: [], color: [], health: "",
  spayed: false, weight: null, species: "dog", bad_with: [], age_years: null, good_with: [], is_sample: false,
  adopted_by: null, adopted_on: null, age_months: null, hold_until: null, coat_length: null, show_public: true,
  adoption_fee: "", age_birthday: null, age_category: "adult", outcome_date: null, temperaments: [],
  special_needs: [], custom_field_data: {}, global_adoption_fee: null, health: "good", spayed: true, status: "Available",
  description: "", ...o,
  image_urls: [`images/${org}/p/${o.img}.webp`], image_url: `images/${org}/p/${o.img}.webp`,
});
const pets = [
  base({ id: "00000000-0000-4000-8000-000000000001", name: "Willow", alternative_names: "Willie", custom_id: "26-0001", img: "willow", adoption_fee: "350", sex: "female", size: "medium", breed: ["Border Collie", "Mixed Breed"], color: ["Black", "White"], weight: "45lbs", age_birthday: "2026-03-04", age_category: "young", created_at: "2026-10-20T18:00:00.000+00:00", updated_at: "2026-10-21T09:00:00.000000+00:00", intake_date: "2026-10-20", description: "Quick learner who loves a puzzle toy." }),
  base({ id: "00000000-0000-4000-8000-000000000002", name: "Maple", img: "maple", status: "Hold", sex: "female", size: "small", breed: ["Cocker Spaniel"], color: ["Brown / Chocolate"], weight: "28lbs", age_birthday: "2024-05-12", created_at: "2026-10-12T18:00:00.000+00:00", updated_at: "2026-10-12T18:00:00.000000+00:00", intake_date: "2026-10-12" }),
  base({ id: "00000000-0000-4000-8000-000000000003", name: "Buster", img: "buster", sex: "male", size: "large", breed: ["Boxer", "Mixed Breed"], color: ["Brown / Chocolate", "White"], weight: "62lbs", age_birthday: "2022-08-30", created_at: "2026-09-30T18:00:00.000+00:00", updated_at: "2026-10-02T09:00:00.000000+00:00", intake_date: "2026-09-30", description: "Goofy, loyal, and always up for a walk." }),
  base({ id: "00000000-0000-4000-8000-000000000004", name: "Juniper", img: "juniper", sex: "female", size: "medium", breed: ["Labrador Retriever", "Mixed Breed"], color: ["Yellow / Tan / Blond / Fawn"], weight: "55lbs", age_birthday: "2024-01-15", created_at: "2026-09-01T18:00:00.000+00:00", updated_at: "2026-09-02T09:00:00.000000+00:00", intake_date: "2026-09-01" }),
  base({ id: "00000000-0000-4000-8000-000000000005", name: "Atlas", img: "atlas", sex: "male", size: "large", breed: ["Great Pyrenees", "Mixed Breed"], color: ["White"], weight: "95lbs", age_years: "3", coat_length: "long", created_at: "2026-08-05T18:00:00.000+00:00", updated_at: "2026-08-05T18:00:00.000000+00:00", intake_date: "2026-08-05", description: "A gentle giant who loves quiet evenings." }),
];
writeFileSync(new URL("./pawplacer-pets.json", import.meta.url), JSON.stringify({ pets, limit: 100, total: 5, offset: 0, hasMore: false }, null, 2) + "\n");
