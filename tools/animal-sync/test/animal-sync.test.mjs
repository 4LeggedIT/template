// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pawplacer } from "../adapters/pawplacer.mjs";
import { manifest } from "../adapters/manifest.mjs";
import { runPipeline } from "../core/pipeline.mjs";
import { toPetCardItem } from "../core/petcard.mjs";
import { assertNormalized } from "../core/schema.mjs";

const fx = JSON.parse(readFileSync(new URL("../fixtures/pawplacer-pets.json", import.meta.url)));
const cfg = { publicStatuses: ["Available"], organizationId: "ORG", fixture: fx };
const adapters = { pawplacer, manifest };

test("pawplacer: every normalized pet satisfies the contract", () => {
  for (const p of pawplacer.normalize(fx, cfg)) assertNormalized(p, "pawplacer");
});

test("pawplacer: Hold pet is dropped even though show_public is true", async () => {
  const { pets, report } = await runPipeline({ sources: { pawplacer: cfg }, adapters });
  assert.deepEqual(pets.map((p) => p.name), ["Willow", "Buster", "Juniper", "Atlas"]); // newest first
  assert.deepEqual(report.dropped.map((d) => [d.name, d.reason]), [["Maple", "status:Hold"]]);
});

test("pawplacer: relative image paths resolve to the public bucket", () => {
  const [p] = pawplacer.normalize(fx, cfg);
  assert.match(p.images[0], /^https:\/\/xefcizbjaiorvdsckjqf\.supabase\.co\/storage\/v1\/object\/public\/images\//);
});

test("pawplacer: sample / private / imageless pets are ineligible", () => {
  const mk = (o) => ({ pets: [{ ...fx.pets[0], ...o }] });
  const why = (o) => pawplacer.normalize(mk(o), cfg)[0].ineligibleReason;
  assert.equal(why({ is_sample: true }), "sample");
  assert.equal(why({ show_public: false }), "show_public:false");
  assert.equal(why({ image_url: "", image_urls: [] }), "no-image");
});

test("petcard mapping: Willow", () => {
  const willow = pawplacer.normalize(fx, cfg).find((p) => p.name === "Willow");
  const c = toPetCardItem(willow);
  assert.equal(c.id, "pawplacer:00000000-0000-4000-8000-000000000001");
  assert.deepEqual([c.breed, c.secondaryBreed, c.birthDate, c.gender, c.size, c.color, c.weightLabel, c.isSpayedNeutered],
    ["Border Collie", "Mixed Breed", "2026-03-04", "Female", "Medium", "Black, White", "45 lbs", true]);
  assert.equal(c.ageLabel, undefined); // exact birthday replaces the category label
  const juniper = toPetCardItem(pawplacer.normalize(fx, cfg).find((p) => p.name === "Juniper"));
  assert.equal("description" in juniper, false); // empty strings are dropped
});

test("petcard mapping: unknown sex omits gender and spay flag", () => {
  const unknown = { pets: [{ ...fx.pets[0], sex: "unknown", spayed: false }] };
  const c = toPetCardItem(pawplacer.normalize(unknown, cfg)[0]);
  assert.equal(c.gender, undefined);
  assert.equal(c.isSpayedNeutered, undefined);
});

test("multi-source: manifest + pawplacer merge, ids are namespaced, no collisions", async () => {
  const rows = [{ id: "1", name: "Local Pup", imageSrc: "/img/a.webp", postedAt: "2030-01-01T00:00:00Z" }];
  const { pets } = await runPipeline({ sources: { pawplacer: cfg, manifest: { fixture: rows } }, adapters });
  assert.equal(pets[0].id, "manifest:1");
  assert.equal(new Set(pets.map((p) => p.id)).size, pets.length);
});

test("pawplacer.fetch paginates until hasMore is false and sends x-api-key", async () => {
  process.env.TEST_KEY = "k";
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push([url, init.headers["x-api-key"]]);
    const first = calls.length === 1;
    return { ok: true, json: async () => ({ pets: [fx.pets[first ? 0 : 1]], hasMore: first }) };
  };
  const out = await pawplacer.fetch({ apiKeyEnv: "TEST_KEY" }, fetchImpl);
  assert.equal(out.pets.length, 2);
  assert.match(calls[1][0], /offset=100/);
  assert.equal(calls[0][1], "k");
});

test("adapter contract violation is caught", () => {
  assert.throws(() => assertNormalized({ id: "x:1", source: "y", sourceId: "1", name: "n", species: "dog", status: "s", images: [], eligible: true }, "bad"), /id must be/);
});

test("exact age: birthday wins; else years/months become a reference age; else the category", () => {
  const withBirthday = toPetCardItem(pawplacer.normalize(fx, cfg).find((p) => p.name === "Juniper"));
  assert.deepEqual([withBirthday.birthDate, withBirthday.ageLabel, withBirthday.ageAtReferenceMonths], ["2024-01-15", undefined, undefined]);
  const years = toPetCardItem(pawplacer.normalize(fx, cfg).find((p) => p.name === "Atlas"));
  assert.deepEqual([years.birthDate, years.ageAtReferenceMonths, years.ageReferenceDate], [undefined, 36, "2026-08-05"]);
  const yearsMonths = { pets: [{ ...fx.pets[4], age_years: "1", age_months: "3" }] };
  assert.equal(toPetCardItem(pawplacer.normalize(yearsMonths, cfg)[0]).ageAtReferenceMonths, 15);
  const categoryOnly = { pets: [{ ...fx.pets[0], age_birthday: null }] };
  assert.equal(toPetCardItem(pawplacer.normalize(categoryOnly, cfg)[0]).ageLabel, "Young");
});

test("apply link points at the pet's PawPlacer application; absent without organizationId", () => {
  const willow = pawplacer.normalize(fx, cfg).find((p) => p.name === "Willow");
  assert.equal(toPetCardItem(willow).applyUrl, "https://www.pawplacer.com/adopter/ORG?petId=00000000-0000-4000-8000-000000000001");
  assert.equal(pawplacer.normalize(fx, { ...cfg, organizationId: undefined })[0].applyUrl, undefined);
});

test("weight gets a space between number and unit; other shapes pass through", () => {
  const w = (weight) => pawplacer.normalize({ pets: [{ ...fx.pets[0], weight }] }, cfg)[0].weight;
  assert.deepEqual([w("85lbs"), w("85 lbs"), w("12.5kg"), w(null), w("about 60")], ["85 lbs", "85 lbs", "12.5 kg", undefined, "about 60"]);
});

test("petcard mapping: slug is name plus the id tail, unique per pet, and species is kept", async () => {
  const { petSlug } = await import("../core/slug.mjs");
  assert.equal(petSlug("Zoë & Co.", "abcdef-123456"), "zoe-co-123456");
  assert.equal(petSlug("", "9"), "pet-9");
  const { pets } = await runPipeline({ sources: { pawplacer: cfg }, adapters });
  const cards = pets.map(toPetCardItem);
  assert.equal(new Set(cards.map((c) => c.slug)).size, cards.length);
  assert.ok(cards.every((c) => /^[a-z0-9-]+$/.test(c.slug) && c.species));
});
