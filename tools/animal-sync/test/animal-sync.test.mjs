// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pawplacerApi, addChipPresence } from "../adapters/pawplacer-api.mjs";
import { manifest } from "../adapters/manifest.mjs";
import { runPipeline } from "../core/pipeline.mjs";
import { toPetCardItem } from "../core/petcard.mjs";
import { assertNormalized } from "../core/schema.mjs";

const fx = JSON.parse(readFileSync(new URL("../fixtures/pawplacer-pets.json", import.meta.url)));
const cfg = { publicStatuses: ["Available"], organizationId: "ORG", fixture: fx };
const adapters = { "pawplacer-api": pawplacerApi, pawplacer: pawplacerApi, manifest };

test("pawplacer: every normalized pet satisfies the contract", () => {
  for (const p of pawplacerApi.normalize(fx, cfg)) assertNormalized(p, "pawplacer");
});

test("pawplacer: Hold pet is dropped even though show_public is true", async () => {
  const { pets, report } = await runPipeline({ sources: { pawplacer: cfg }, adapters });
  assert.deepEqual(pets.map((p) => p.name), ["Willow", "Buster", "Juniper", "Atlas"]); // newest first
  assert.deepEqual(report.dropped.map((d) => [d.name, d.reason]), [["Maple", "status:Hold"]]);
});

test("pawplacer: relative image paths resolve to the public bucket", () => {
  const [p] = pawplacerApi.normalize(fx, cfg);
  assert.match(p.images[0], /^https:\/\/xefcizbjaiorvdsckjqf\.supabase\.co\/storage\/v1\/object\/public\/images\//);
});

test("pawplacer: sample / private / imageless pets are ineligible", () => {
  const mk = (o) => ({ pets: [{ ...fx.pets[0], ...o }] });
  const why = (o) => pawplacerApi.normalize(mk(o), cfg)[0].ineligibleReason;
  assert.equal(why({ is_sample: true }), "sample");
  assert.equal(why({ show_public: false }), "show_public:false");
  assert.equal(why({ image_url: "", image_urls: [] }), "no-image");
});

test("petcard mapping: Willow", () => {
  const willow = pawplacerApi.normalize(fx, cfg).find((p) => p.name === "Willow");
  const c = toPetCardItem(willow);
  assert.equal(c.id, "pawplacer:00000000-0000-4000-8000-000000000001");
  assert.deepEqual([c.breed, c.secondaryBreed, c.birthDate, c.gender, c.size, c.color, c.weightLabel, c.isSpayedNeutered],
    ["Border Collie", "Mixed Breed", "2026-03-04", "Female", "Medium", "Black, White", "45 lbs", true]);
  assert.equal(c.ageLabel, undefined); // exact birthday replaces the category label
  const juniper = toPetCardItem(pawplacerApi.normalize(fx, cfg).find((p) => p.name === "Juniper"));
  assert.equal("description" in juniper, false); // empty strings are dropped
});

test("petcard mapping: unknown sex omits gender and spay flag", () => {
  const unknown = { pets: [{ ...fx.pets[0], sex: "unknown", spayed: false }] };
  const c = toPetCardItem(pawplacerApi.normalize(unknown, cfg)[0]);
  assert.equal(c.gender, undefined);
  assert.equal(c.isSpayedNeutered, undefined);
});

test("multi-source: manifest + pawplacer merge, ids are namespaced, no collisions", async () => {
  const rows = [{ id: "1", name: "Local Pup", imageSrc: "/img/a.webp", postedAt: "2030-01-01T00:00:00Z" }];
  const { pets } = await runPipeline({ sources: { pawplacer: cfg, manifest: { fixture: rows } }, adapters });
  assert.equal(pets[0].id, "manifest:1");
  assert.equal(new Set(pets.map((p) => p.id)).size, pets.length);
});

test("pawplacerApi.fetch paginates until hasMore is false and sends x-api-key", async () => {
  process.env.TEST_KEY = "k";
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push([url, init.headers["x-api-key"], init.headers["X-Api-Version"]]);
    if (init.headers["X-Api-Version"] === "3.3.0") return { ok: true, json: async () => ({ data: [], hasMore: false }) };
    const first = calls.length === 1;
    return { ok: true, json: async () => ({ pets: [fx.pets[first ? 0 : 1]], hasMore: first }) };
  };
  const out = await pawplacerApi.fetch({ apiKeyEnv: "TEST_KEY" }, fetchImpl);
  assert.equal(out.pets.length, 2);
  assert.match(calls[1][0], /offset=100/);
  assert.equal(calls[0][2], "2.1.0");
  assert.equal(calls[0][1], "k");
});

test("adapter contract violation is caught", () => {
  assert.throws(() => assertNormalized({ id: "x:1", source: "y", sourceId: "1", name: "n", species: "dog", status: "s", images: [], eligible: true }, "bad"), /id must be/);
});

test("exact age: birthday wins; else years/months become a reference age; else the category", () => {
  const withBirthday = toPetCardItem(pawplacerApi.normalize(fx, cfg).find((p) => p.name === "Juniper"));
  assert.deepEqual([withBirthday.birthDate, withBirthday.ageLabel, withBirthday.ageAtReferenceMonths], ["2024-01-15", undefined, undefined]);
  const years = toPetCardItem(pawplacerApi.normalize(fx, cfg).find((p) => p.name === "Atlas"));
  assert.deepEqual([years.birthDate, years.ageAtReferenceMonths, years.ageReferenceDate], [undefined, 36, "2026-08-05"]);
  const yearsMonths = { pets: [{ ...fx.pets[4], age_years: "1", age_months: "3" }] };
  assert.equal(toPetCardItem(pawplacerApi.normalize(yearsMonths, cfg)[0]).ageAtReferenceMonths, 15);
  const categoryOnly = { pets: [{ ...fx.pets[0], age_birthday: null }] };
  assert.equal(toPetCardItem(pawplacerApi.normalize(categoryOnly, cfg)[0]).ageLabel, "Young");
});

test("apply link points at the pet's PawPlacer application; absent without organizationId", () => {
  const willow = pawplacerApi.normalize(fx, cfg).find((p) => p.name === "Willow");
  assert.equal(toPetCardItem(willow).applyUrl, "https://www.pawplacer.com/adopter/ORG?petId=00000000-0000-4000-8000-000000000001");
  assert.equal(pawplacerApi.normalize(fx, { ...cfg, organizationId: undefined })[0].applyUrl, undefined);
});

test("weight gets a space between number and unit; other shapes pass through", () => {
  const w = (weight) => pawplacerApi.normalize({ pets: [{ ...fx.pets[0], weight }] }, cfg)[0].weight;
  assert.deepEqual([w("85lbs"), w("85 lbs"), w("12.5kg"), w(null), w("about 60")], ["85 lbs", "85 lbs", "12.5 kg", undefined, "about 60"]);
});

test("weight from a CSV Data Uploader import (JSON string) is shown as plain text", () => {
  const w = (weight) => pawplacerApi.normalize({ pets: [{ ...fx.pets[0], weight }] }, cfg)[0].weight;
  const json = (o) => JSON.stringify(o);
  assert.deepEqual(
    [
      w(json({ weightPounds: 45, weightKilograms: 20.41, weightGrams: 20412, preferredUnit: "pounds" })),
      w(json({ weightPounds: 44.1, weightKilograms: 20, preferredUnit: "kilograms" })),
      w("{not json"),
    ],
    ["45 lbs", "20 kg", undefined],
  );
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

// ---- spotlight ("forgotten favorites") ----
const spotlightPets = async (extra = {}) => (await runPipeline({ sources: { pawplacer: cfg, ...extra }, adapters, sort: "none" })).pets;

test("spotlight: pick oldest returns the longest-listed first, newest the reverse, manual keeps source order", async () => {
  const { selectSpotlight } = await import("../core/spotlight.mjs");
  const pets = await spotlightPets();
  assert.deepEqual(selectSpotlight(pets, { pick: "oldest", count: 2 }).map((p) => p.name), ["Atlas", "Juniper"]);
  assert.deepEqual(selectSpotlight(pets, { pick: "newest", count: 2 }).map((p) => p.name), ["Willow", "Buster"]);
  assert.deepEqual(selectSpotlight(pets, { pick: "manual", count: 4 }).map((p) => p.name), pets.map((p) => p.name));
  assert.throws(() => selectSpotlight(pets, { pick: "nope" }), /unknown pick/);
});

test("spotlight: pin goes first (by id or name), exclude never appears, count caps the row", async () => {
  const { selectSpotlight } = await import("../core/spotlight.mjs");
  const pets = await spotlightPets();
  const out = selectSpotlight(pets, { pick: "oldest", count: 3, pin: ["willow"], exclude: ["Atlas"] });
  assert.deepEqual(out.map((p) => p.name), ["Willow", "Juniper", "Buster"]);
  assert.equal(selectSpotlight(pets, { pin: ["not-a-dog"], count: 1 }).length, 1);
  assert.equal(selectSpotlight(pets, { count: 0 }).length, 0);
});

test("spotlight: manual entries and PawPlacer mix; undated manual entries never beat dated ones for 'oldest'", async () => {
  const { selectSpotlight } = await import("../core/spotlight.mjs");
  const rows = [{ id: "m1", name: "Hand Pick", image: "/img/m1.webp", detailsUrl: "https://example.org/m1", gender: "Male", birthDate: "2020-01-01" }];
  const pets = await spotlightPets({ manifest: { fixture: rows } });
  assert.equal(selectSpotlight(pets, { pick: "oldest", count: 1 })[0].name, "Atlas");
  assert.equal(selectSpotlight(pets, { pick: "oldest", count: 1, pin: ["Hand Pick"] })[0].id, "manifest:m1");
});

test("spotlight item mapping: PawPlacer pet and manual entry both produce a DogSpotlightItem", async () => {
  const { toSpotlightItem } = await import("../core/spotlight.mjs");
  const ctx = { rescueId: "r", rescueName: "R", link: "provider" };
  const juniper = pawplacerApi.normalize(fx, { ...cfg, organizationId: "ORG" }).find((p) => p.name === "Juniper");
  const a = toSpotlightItem(juniper, ctx);
  assert.deepEqual([a.id, a.rescueId, a.breed, a.gender, a.birthDate, a.age], [juniper.id, "r", juniper.breed.join(" / "), "Female", "2024-01-15", undefined]);
  assert.equal(a.detailsUrl, `https://www.pawplacer.com/search/${juniper.sourceId}`);
  assert.match(toSpotlightItem(juniper, { ...ctx, link: "apply" }).detailsUrl, /\/adopter\/ORG\?petId=/);
  const m = toSpotlightItem(manifest.normalize([{ id: "m1", name: "Hand", image: "/i.webp", breed: "Lab", gender: "Male", detailsUrl: "https://x.test/m1" }])[0], ctx);
  assert.deepEqual([m.image, m.breed, m.gender, m.detailsUrl], ["/i.webp", "Lab", "Male", "https://x.test/m1"]);
  const noAge = toSpotlightItem(pawplacerApi.normalize({ pets: [{ ...fx.pets[0], age_birthday: null, age_years: null, age_months: null, age_category: "" }] }, cfg)[0], ctx);
  assert.equal("age" in noAge || "birthDate" in noAge, false); // nothing known, nothing shown
});

test("pruneImages removes only files nothing references", async () => {
  const { mkdtemp, writeFile, readdir } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { pruneImages } = await import("../sinks/images-local.mjs");
  const dir = await mkdtemp(join(tmpdir(), "spot-"));
  await Promise.all(["a.webp", "b.webp"].map((f) => writeFile(join(dir, f), "x")));
  await pruneImages(dir, "/images/spotlight", ["/images/spotlight/a.webp", "/elsewhere/c.webp"]);
  assert.deepEqual(await readdir(dir), ["a.webp"]);
});

test("mirrorImages publishes only raster extensions, never active content (.svg/.html/.js -> .webp)", async () => {
  const { mkdtemp, readdir } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { extname } = await import("node:path");
  const { mirrorImages } = await import("../sinks/images-local.mjs");
  const dir = await mkdtemp(join(tmpdir(), "mirror-"));
  // Distinct bytes per URL so each mirrors to its own file; the bytes are never served anywhere.
  const fetchImpl = async (url) => ({ ok: true, arrayBuffer: async () => new TextEncoder().encode(url).buffer });
  const pets = [{ id: "x:1", images: ["https://h/a.jpg", "https://h/b.SVG", "https://h/c.js", "https://h/d.html", "https://h/e", "https://h/f.webp?x=.svg"] }];
  const [out] = await mirrorImages(pets, { dir, publicPrefix: "/images/animals", fetchImpl });
  assert.deepEqual(out.images.map((p) => extname(p)), [".jpg", ".webp", ".webp", ".webp", ".webp", ".webp"]);
  for (const f of await readdir(dir)) assert.ok(/\.(png|jpe?g|gif|webp|avif)$/.test(f), `non-raster file published: ${f}`);
});

test("pawplacer: names are trimmed (a stray trailing space from the provider never reaches the page)", () => {
  assert.equal(pawplacerApi.normalize({ pets: [{ ...fx.pets[0], name: "Jiyan " }] }, cfg)[0].name, "Jiyan");
});

test("spotlight link: profile (default) is the site's own profile page with the listings slug; page is one site page; both demand a path", async () => {
  const { toSpotlightItem } = await import("../core/spotlight.mjs");
  const { petSlug } = await import("../core/slug.mjs");
  const [pet] = pawplacerApi.normalize(fx, { ...cfg, organizationId: "ORG" });
  const profile = toSpotlightItem(pet, { profilePath: "/adoptable-pets/" }).detailsUrl;
  assert.equal(profile, `/adoptable-pets/${petSlug(pet.name, pet.sourceId)}`);
  assert.equal(profile, `/adoptable-pets/${toPetCardItem(pet).slug}`); // same slug the listings give it
  assert.equal(toSpotlightItem(pet, { link: "page", sitePath: "/adoptable-pets" }).detailsUrl, "/adoptable-pets");
  assert.throws(() => toSpotlightItem(pet, {}), /needs profilePath/);
  assert.throws(() => toSpotlightItem(pet, { link: "page" }), /needs sitePath/);
  assert.throws(() => toSpotlightItem(pet, { link: "page", sitePath: "//evil.test" }), /needs sitePath/);
  assert.throws(() => toSpotlightItem(pet, { link: "page", sitePath: "https://x.test" }), /needs sitePath/);
  assert.throws(() => toSpotlightItem(pet, { link: "nope" }), /unknown link/);
});

import { scheduleStatus } from "../schedule.mjs";
test("scheduled sync: lists the files the config writes, inactive when there is nothing to write", () => {
  assert.equal(scheduleStatus({}).active, false);
  assert.equal(scheduleStatus(null).active, false);
  const on = scheduleStatus({ output: { out: "a.json" }, images: { dir: "img" }, spotlight: { out: "s.json" } });
  assert.equal(on.active, true);
  assert.deepEqual(on.paths, ["a.json", "img", "s.json"]);
});

test("adoption fee: the pet's own fee becomes a $ label; blank, zero and junk show nothing", () => {
  const fee = (adoption_fee) => pawplacerApi.normalize({ pets: [{ ...fx.pets[0], adoption_fee }] }, cfg)[0].adoptionFee;
  assert.equal(fee("475"), 475);
  assert.equal(fee("$375.00"), 375);
  assert.equal(fee("475.5"), 475.5);
  for (const none of ["", "0", "n/a", null, undefined]) assert.equal(fee(none), undefined);
  const card = (adoption_fee, opts) => toPetCardItem(pawplacerApi.normalize({ pets: [{ ...fx.pets[0], adoption_fee }] }, cfg)[0], opts);
  assert.equal(card("475").adoptionFeeLabel, "$475");
  assert.equal(card("475.5").adoptionFeeLabel, "$475.50");
  assert.equal("adoptionFeeLabel" in card(""), false);
});

test("alias: Alternative Names reach the list as alias, blank is left out", () => {
  assert.equal(toPetCardItem(pawplacerApi.normalize(fx, cfg).find((p) => p.name === "Willow")).alias, "Willie");
  const blank = pawplacerApi.normalize({ pets: [{ ...fx.pets[0], alternative_names: "  " }] }, cfg)[0];
  assert.equal("alias" in toPetCardItem(blank), false);
});

test("coat length: PawPlacer's coat_length reaches the list as a label, blank is left out", () => {
  const pets = pawplacerApi.normalize(fx, cfg);
  assert.equal(toPetCardItem(pets.find((p) => p.name === "Atlas")).coatLength, "Long coat");
  assert.equal("coatLength" in toPetCardItem(pets.find((p) => p.name === "Willow")), false);
  const coat = (c) => toPetCardItem(pawplacerApi.normalize({ pets: [{ ...fx.pets[0], coat_length: c }] }, cfg)[0]).coatLength;
  assert.equal(coat("short"), "Short coat");
  assert.equal(coat("hairless"), "Hairless");
});

test("adoption fee: output.adoptionFee false leaves it out of the list", () => {
  assert.equal(toPetCardItem(pawplacerApi.normalize({ pets: [{ ...fx.pets[0], adoption_fee: "475" }] }, cfg)[0], { adoptionFee: false }).adoptionFeeLabel, undefined);
  const willow = pawplacerApi.normalize(fx, cfg).find((p) => p.name === "Willow");
  assert.equal(toPetCardItem(willow).adoptionFeeLabel, "$350");
});

test("good with / bad with: every PawPlacer value beyond dogs, kids and cats reaches the list as a label", () => {
  const item = (gw, bw) => toPetCardItem(pawplacerApi.normalize({ pets: [{ ...fx.pets[0], good_with: gw, bad_with: bw }] }, cfg)[0]);
  const a = item(["dogs", "houseTrained", "firstTimeOwners", "smallApartments"], ["otherPets", "some_new_value"]);
  assert.equal(a.goodWithDogs, true);
  assert.equal(a.goodWithOther, "First-time owners, Small apartments");
  assert.equal(a.isHouseTrained, true);
  assert.equal(a.badWithOther, "Other pets, Some new value");
  const sn = toPetCardItem(pawplacerApi.normalize({ pets: [{ ...fx.pets[0], special_needs: ["needsMedication"], tags: ["bonded_pair"] }] }, cfg)[0]);
  assert.equal(sn.specialNeeds, "Needs medication");
  assert.equal(sn.tags, "Bonded pair");
  const b = item(["dogs"], []);
  assert.equal("goodWithOther" in b, false);
  assert.equal("badWithOther" in b, false);
});

test("output.locale es: vocabulary labels come out in Spanish, unknown values stay in English, default is unchanged", () => {
  const raw = { ...fx.pets[0], sex: "female", size: "medium", coat_length: "long", temperaments: ["affectionate", "brand_new"], good_with: ["families", "mysteryValue"] };
  const pet = pawplacerApi.normalize({ pets: [raw] }, cfg)[0];
  const es = toPetCardItem(pet, { locale: "es" });
  assert.equal(es.gender, "Hembra");
  assert.equal(es.size, "Mediano");
  assert.equal(es.coatLength, "Pelo largo");
  assert.equal(es.temperament, "cariñoso, brand new");
  assert.equal(es.goodWithOther, "Familias, Mystery value");
  const en = toPetCardItem(pet);
  assert.equal(en.gender, "Female");
  assert.equal(en.coatLength, "Long coat");
  assert.equal(en.goodWithOther, "Families, Mystery value");
});

test("petcard mapping: isMicrochipped / isVaccinated only when set", () => {
  const set = toPetCardItem(pawplacerApi.normalize({ pets: [{ ...fx.pets[0], tags: ["Microchipped", "Vaccinated"] }] }, cfg)[0]);
  assert.deepEqual([set.isMicrochipped, set.isVaccinated], [true, true]);
  const none = toPetCardItem(pawplacerApi.normalize({ pets: [{ ...fx.pets[0], tags: [] }] }, cfg)[0]);
  assert.deepEqual([none.isMicrochipped, none.isVaccinated], [undefined, undefined]);
});

// readInternalFields: GET /api/pets/{id}?include_internal=true per pet (API 3.3.0); only "a chip is on file" is kept.
const chipFetch = (chips, status = 200) => async (url) => {
  const m = String(url).match(/\/api\/pets\/([^/?]+)\?include_internal=true$/);
  if (!m) return { ok: true, status: 200, json: async () => ({ pets: fx.pets, data: [], hasMore: false }) };
  if (status !== 200) return { ok: false, status, text: async () => "nope", json: async () => ({}) };
  return { ok: true, status: 200, json: async () => ({ id: m[1], microchip_id: chips[m[1]] ?? null, location_found: "SECRET PLACE" }) };
};

test("pawplacerApi.fetch: readInternalFields keeps only whether a chip is on file", async () => {
  process.env.TEST_KEY = "k";
  const chipped = fx.pets[0].id;
  const out = await pawplacerApi.fetch({ apiKeyEnv: "TEST_KEY", readInternalFields: true }, chipFetch({ [chipped]: "900263005055920" }));
  assert.equal(out.pets.find((p) => p.id === chipped).microchip_id, "on file");
  assert.equal(out.pets.find((p) => p.id !== chipped).microchip_id, null);
  const dump = JSON.stringify(out);
  assert.ok(!dump.includes("900263005055920") && !dump.includes("SECRET PLACE"));
  assert.equal(pawplacerApi.normalize(out, cfg).find((p) => p.sourceId === chipped).microchipped, true);
});

test("pawplacerApi.fetch: custom_id comes from the 3.3.0 list, and nothing else does", async () => {
  process.env.TEST_KEY = "k";
  const [a, b] = [{ id: "a", name: "A", custom_id: null }, { id: "b", name: "B", custom_id: null }];
  const offsets = [];
  const out = await pawplacerApi.fetch({ apiKeyEnv: "TEST_KEY" }, async (url, { headers }) => {
    if (headers["X-Api-Version"] === "2.1.0") return { ok: true, json: async () => ({ pets: [a, b], hasMore: false }) };
    offsets.push(new URL(url).searchParams.get("offset"));
    const first = offsets.length === 1;
    return { ok: true, json: async () => ({ data: [first ? { id: "b", name: "Other", custom_id: "26-0002" } : { id: "a", custom_id: "" }], hasMore: first }) };
  });
  assert.deepEqual(offsets, ["0", "100"]);
  assert.deepEqual(out.pets, [{ id: "a", name: "A", custom_id: null }, { id: "b", name: "B", custom_id: "26-0002" }]);
});

test("pawplacerApi.fetch: a failed 3.3.0 list warns and the pets are still returned", async (t) => {
  process.env.TEST_KEY = "k";
  const warn = t.mock.method(console, "warn", () => {});
  const pet = { id: "a", custom_id: null };
  for (const bad of [async () => ({ ok: false, status: 500 }), async () => ({ ok: true, json: async () => ({}) }), async () => { throw new Error("network"); }]) {
    const out = await pawplacerApi.fetch({ apiKeyEnv: "TEST_KEY" }, async (url, init) =>
      init.headers["X-Api-Version"] === "2.1.0" ? { ok: true, json: async () => ({ pets: [pet], hasMore: false }) } : bad());
    assert.deepEqual(out.pets, [pet]);
  }
  assert.equal(warn.mock.callCount(), 3);
});

test("pawplacerApi.fetch: readInternalFields is off by default (no per-pet reads)", async () => {
  process.env.TEST_KEY = "k";
  const urls = [];
  const f = chipFetch({});
  await pawplacerApi.fetch({ apiKeyEnv: "TEST_KEY" }, async (u, i) => { urls.push(String(u)); return f(u, i); });
  assert.equal(urls.length, 2); // the 2.1.0 list and the 3.3.0 list
});

test("pawplacerApi.fetch: a 403 warns once and leaves microchip_id as listed", async () => {
  process.env.TEST_KEY = "k";
  const warned = [];
  const orig = console.warn; console.warn = (m) => warned.push(m);
  try {
    const out = await pawplacerApi.fetch({ apiKeyEnv: "TEST_KEY", readInternalFields: true }, chipFetch({}, 403));
    assert.equal(warned.filter((m) => /cannot read internal pet fields/.test(m)).length, 1);
    assert.ok(out.pets.every((p) => p.microchip_id === fx.pets.find((q) => q.id === p.id).microchip_id));
  } finally { console.warn = orig; }
});

test("pawplacerApi.fetch: another error status from the per-pet read is not swallowed", async () => {
  await assert.rejects(addChipPresence({}, "k", [{ id: "x" }], async () => ({ ok: false, status: 500, text: async () => "boom" })), /HTTP 500/);
});

test("labels: extra sizes from both APIs, medical conditions and tags as written, camelCase temperaments split", () => {
  const item = (extra, opts) => toPetCardItem(pawplacerApi.normalize({ pets: [{ ...fx.pets[0], ...extra }] }, cfg)[0], opts);
  for (const [size, en, es] of [["xSmall", "Extra small", "Extra pequeño"], ["x_small", "Extra small", "Extra pequeño"], ["xLarge", "Extra large", "Extra grande"], ["x_large", "Extra large", "Extra grande"], ["medium", "Medium", "Mediano"]]) {
    assert.equal(item({ size }).size, en);
    assert.equal(item({ size }, { locale: "es" }).size, es);
  }
  const a = item({
    special_needs: ["Feline Leukemia Virus (FeLV+)", "Inflammatory Bowel Disease (IBD)"],
    tags: ["TNR", "FIV+ friendly", "Senior for Senior", "urgent"],
    temperaments: ["foodMotivated", "confident"],
  });
  assert.equal(a.specialNeeds, "Feline Leukemia Virus (FeLV+), Inflammatory Bowel Disease (IBD)");
  assert.equal(a.tags, "TNR, FIV+ friendly, Senior for Senior, Urgent");
  assert.equal(a.temperament, "food motivated, confident");
  assert.equal(item({ temperaments: ["foodMotivated", "confident", "resilient"] }, { locale: "es" }).temperament, "motivado por la comida, seguro, resiliente");
});

test("addChipPresence: asks API 3.3.0 with include_internal", async () => {
  const seen = [];
  await addChipPresence({}, "k", [{ id: "x" }], async (url, { headers }) => {
    seen.push([String(url), headers["X-Api-Version"]]);
    return { ok: true, status: 200, json: async () => ({ microchip_id: null }) };
  });
  assert.deepEqual(seen, [["https://www.pawplacer.com/api/pets/x?include_internal=true", "3.3.0"]]);
});

test("addChipPresence: an answer without a microchip_id field warns once instead of reading as no chip", async (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const pets = Array.from({ length: 7 }, (_, i) => ({ id: `p${i}`, microchip_id: null }));
  await addChipPresence({}, "k", pets, async () => ({ ok: true, status: 200, json: async () => ({ id: "p" }) }));
  assert.equal(warn.mock.callCount(), 1);
  assert.match(warn.mock.calls[0].arguments[0], /no microchip_id field/);
  assert.ok(pets.every((p) => !("microchip_id" in p)));
});

test("custom_id is carried to the card data as customId on both adapters; blank is left out", async () => {
  const { pawplacerSdk } = await import("../adapters/pawplacer-sdk.mjs");
  const sdk = JSON.parse(readFileSync(new URL("../fixtures/pawplacer-sdk-pets.json", import.meta.url), "utf8"));
  for (const pets of [pawplacerApi.normalize(fx, {}), pawplacerSdk.normalize(sdk, {})]) {
    const items = pets.map((p) => toPetCardItem(p));
    assert.equal(items.find((i) => i.name === "Willow").customId, "26-0001");
    assert.ok(!("customId" in items.find((i) => i.name === "Maple")));
  }
});
