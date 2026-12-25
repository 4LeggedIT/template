// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// Converts one REST API v2 pet (fixtures/pawplacer-pets.json shape) into the PawPlacer SDK 3.0 pet shape, following the
// field mapping documented in the SDK guide and checked against a live workspace (parity.mjs repeats that check).
// Used by make-sdk-fixture.mjs and by the parity test, so both adapters can be run on the same pets.
const SNAKE = { cognitiveDisability: "disabled_mental", physicalDisability: "disabled_physical" };
const snake = (k) => SNAKE[k] ?? k.replace(/([A-Z])/g, (c) => "_" + c.toLowerCase());
// API 3 returns complete photo URLs.
const BUCKET = "https://xefcizbjaiorvdsckjqf.supabase.co/storage/v1/object/public/";
export const toSdkPet = (r) => {
  const estimated = !r.age_birthday && (r.age_years != null || r.age_months != null);
  // An age-only pet gets an estimated birthday worked out from its age, as PawPlacer 3.0 does.
  let birthday = r.age_birthday ?? null;
  if (estimated) {
    const d = new Date(r.updated_at);
    d.setUTCFullYear(d.getUTCFullYear() - (Number(r.age_years) || 0));
    d.setUTCMonth(d.getUTCMonth() - (Number(r.age_months) || 0));
    birthday = d.toISOString().slice(0, 10);
  }
  return {
    id: r.id, name: r.name, alternative_names: r.alternative_names ?? null, species: r.species, sex: r.sex, age_category: r.age_category,
    birthday, birthday_estimated: estimated, age_years: r.age_years, age_months: r.age_months, size: r.size || null, weight: r.weight,
    breed: r.breed, color: r.color, coat_length: r.coat_length, photos: (r.image_urls ?? []).map((u) => (/^https?:/.test(u) ? u : BUCKET + u)), status: String(r.status).toLowerCase().replace(/ /g, "_"),
    status_change_notes: null, spayed: r.spayed, health: r.health || null, special_needs: r.special_needs, tags: r.tags,
    temperaments: r.temperaments, good_with: (r.good_with ?? []).map(snake), bad_with: (r.bad_with ?? []).map(snake),
    // API 3.2 answers, mirrored from the lists as PawPlacer does.
    ...Object.fromEntries([["good_with_dogs", "dogs"], ["good_with_cats", "cats"], ["good_with_children", "kids"], ["housetrained", "houseTrained"]]
      .map(([field, k]) => [field, r.good_with?.includes(k) ? true : r.bad_with?.includes(k) ? false : null])),
    description: r.description, adoption_fee: r.adoption_fee || null, custom_id: r.custom_id, intake_date: r.intake_date,
    outcome_date: r.outcome_date, hold_until: r.hold_until, visible_to_adopters: r.show_public, is_sample: r.is_sample,
    created_at: r.created_at, updated_at: r.updated_at,
  };
};
