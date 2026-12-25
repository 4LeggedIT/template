// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// PawPlacer SDK 3.x adapter: same output as the REST adapter, plus the v3-only behaviours (form-hidden fields, status keys,
// snake_case compatibility keys, video photos). Fixtures only; node tools/animal-sync/parity.mjs checks a live workspace.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pawplacerApi } from "../adapters/pawplacer-api.mjs";
import { pawplacerSdk, hiddenFormFields, addChipPresence } from "../adapters/pawplacer-sdk.mjs";
import { runPipeline } from "../core/pipeline.mjs";
import { assertNormalized } from "../core/schema.mjs";
import { toSdkPet } from "../fixtures/to-sdk.mjs";

const rest = JSON.parse(readFileSync(new URL("../fixtures/pawplacer-pets.json", import.meta.url)));
const sdk = JSON.parse(readFileSync(new URL("../fixtures/pawplacer-sdk-pets.json", import.meta.url)));
const cfg = { publicStatuses: ["Available"], organizationId: "ORG" };
const base = (o = {}) => ({ ...rest.pets[0], ...o });
const run = (restPets, c = cfg) => ({
  rest: pawplacerApi.normalize({ pets: restPets }, c),
  sdk: pawplacerSdk.normalize({ pets: restPets.map(toSdkPet), statusLabels: sdk.statusLabels }, c),
});

test("sdk: every normalized pet satisfies the contract", () => {
  for (const p of pawplacerSdk.normalize(sdk, cfg)) assertNormalized(p, "pawplacer-sdk");
});

test("sdk: output equals the REST adapter's for the same pets (age-only pets may differ in how age is stored, not what it shows)", () => {
  const { rest: a, sdk: b } = run(rest.pets);
  assert.equal(a.length, b.length);
  a.forEach((r, i) => {
    const s = { ...b[i] };
    const r2 = { ...r };
    if (!rest.pets[i].age_birthday) for (const k of ["birthDate", "ageMonths", "ageAsOf"]) { delete s[k]; delete r2[k]; }
    // The REST reason names show_public; the SDK's names visible_to_adopters.
    delete s.ineligibleReason; delete r2.ineligibleReason;
    assert.deepEqual(s, r2, rest.pets[i].name);
  });
});

test("sdk: an age-only pet gets a fixed estimated birthday, which ages correctly over time", () => {
  const atlas = rest.pets.find((p) => p.name === "Atlas");
  const [p] = pawplacerSdk.normalize({ pets: [toSdkPet(atlas)], statusLabels: {} }, { ...cfg, publicStatuses: ["available"] });
  assert.match(p.birthDate, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(p.ageMonths, undefined);
});

test("sdk: Hold is dropped by label or key, and the status keeps its label", async () => {
  const { pets, report } = await runPipeline({ sources: { pawplacer: { ...cfg, fixture: sdk } }, adapters: { pawplacer: pawplacerSdk } });
  assert.deepEqual(pets.map((p) => p.name), ["Willow", "Buster", "Juniper", "Atlas"]);
  assert.deepEqual(report.dropped.map((d) => [d.name, d.reason]), [["Maple", "status:Hold"]]);
  const keyed = pawplacerSdk.normalize(sdk, { ...cfg, publicStatuses: ["hold"] });
  assert.deepEqual(keyed.filter((p) => p.eligible).map((p) => [p.name, p.status]), [["Maple", "Hold"]]);
});

test("sdk: a status with no form label falls back to Title Case of its key", () => {
  const [p] = pawplacerSdk.normalize({ pets: [{ ...toSdkPet(base()), status: "custom_in_training" }], statusLabels: {} }, { ...cfg, publicStatuses: ["custom_in_training"] });
  assert.equal(p.status, "Custom In Training");
  assert.equal(p.eligible, true);
});

test("sdk: snake_case Good with / Bad with keys come out as the camelCase keys the vocabulary uses", () => {
  const pet = base({ good_with: ["dogs", "kids", "activeLifestyle", "cognitiveDisability", "otherPets"], bad_with: ["cats", "seniors"] });
  const { rest: [a], sdk: [b] } = run([pet]);
  assert.deepEqual(b.goodWith, a.goodWith);
  assert.deepEqual(b.goodWithOther, ["activeLifestyle", "cognitiveDisability", "otherPets"]);
  assert.deepEqual(b.badWithOther, ["seniors"]);
  const raw = toSdkPet(pet);
  assert.deepEqual(raw.good_with, ["dogs", "kids", "active_lifestyle", "disabled_mental", "other_pets"]);
});

test("sdk: videos in photos are not images; a relative path needs imageBase; an all-video pet has no image", () => {
  const pet = { ...toSdkPet(base()), photos: ["images/o/p/a.webp", "images/o/p/clip.MP4", "https://cdn.example.org/b.jpg"] };
  const labels = { available: "Available" };
  const [p] = pawplacerSdk.normalize({ pets: [pet], statusLabels: labels }, cfg);
  assert.deepEqual(p.images, ["https://cdn.example.org/b.jpg"]);
  const [based] = pawplacerSdk.normalize({ pets: [pet], statusLabels: labels }, { ...cfg, imageBase: "https://img.example.org/" });
  assert.deepEqual(based.images, ["https://img.example.org/images/o/p/a.webp", "https://cdn.example.org/b.jpg"]);
  const [v] = pawplacerSdk.normalize({ pets: [{ ...pet, photos: ["https://cdn.example.org/clip.mov"] }], statusLabels: {} }, cfg);
  assert.equal(v.ineligibleReason, "no-image");
});

test("sdk: a listing answer wins over the list; Unknown falls back to the list", () => {
  const one = (o) => pawplacerSdk.normalize({ pets: [{ ...toSdkPet(base({ good_with: ["dogs", "houseTrained", "families"], bad_with: ["cats"] })), ...o }], statusLabels: {} }, cfg)[0];
  const answered = one({ good_with_dogs: false, good_with_cats: true, good_with_children: true, housetrained: false });
  assert.deepEqual(answered.goodWith, { dogs: false, kids: true, cats: true });
  assert.equal(answered.houseTrained, false);
  assert.deepEqual(answered.goodWithOther, ["families"]);
  assert.deepEqual(answered.badWithOther, []);
  const unknown = one({ good_with_dogs: null, good_with_cats: null, good_with_children: null, housetrained: null });
  assert.deepEqual(unknown.goodWith, { dogs: true, kids: undefined, cats: false });
  assert.equal(unknown.houseTrained, true);
});

test("both adapters: house trained is its own value, not a Good with / Bad with entry", () => {
  for (const [list, expected] of [["good_with", true], ["bad_with", false]]) {
    const { rest: [a], sdk: [b] } = run([base({ good_with: [], bad_with: [], [list]: ["houseTrained"] })]);
    for (const p of [a, b]) {
      assert.equal(p.houseTrained, expected);
      assert.deepEqual([p.goodWithOther, p.badWithOther], [[], []]);
    }
  }
  const { rest: [none] } = run([base({ good_with: [], bad_with: [] })]);
  assert.equal("houseTrained" in none, false);
});

test("sdk: not visible to adopters and sample pets are ineligible", () => {
  const [hidden, sample] = pawplacerSdk.normalize({ pets: [{ ...toSdkPet(base()), visible_to_adopters: false }, { ...toSdkPet(base()), is_sample: true }], statusLabels: {} }, cfg);
  assert.equal(hidden.ineligibleReason, "visible_to_adopters:false");
  assert.equal(sample.ineligibleReason, "sample");
});

test("sdk: hiddenFormFields names the behaviour fields a Pet form leaves out", () => {
  const f = (...keys) => ({ fields: keys.map((key) => ({ key })) });
  assert.deepEqual(hiddenFormFields(f("name")), ["temperaments", "good_with", "bad_with"]);
  assert.deepEqual(hiddenFormFields(f("temperaments", "good_with", "bad_with")), []);
  assert.deepEqual(hiddenFormFields(f("good_with")), ["temperaments", "bad_with"]);
});

// A stand-in for PawPlacerClient: listAll is an async iterator, getForm answers per template.
const fakeClient = (pets, forms) => ({
  pets: {
    async *listAll() { for (const p of pets) yield p; },
    async getForm(id) { return forms[id ?? "default"] ?? forms.default; },
  },
});
const form = (keys, statuses = [{ value: "available", label: "Available" }, { value: "hold", label: "Hold" }]) => ({ fields: [...keys.map((key) => ({ key })), { key: "status", options: statuses }] });
const ALL = ["temperaments", "good_with", "bad_with"];

test("sdk.fetch: reads every pet through the client, takes status labels from the form, reports nothing hidden", async () => {
  const warned = [];
  const orig = console.warn; console.warn = (m) => warned.push(m);
  try {
    const out = await pawplacerSdk.fetch({}, { client: fakeClient(sdk.pets, { default: form(ALL) }) });
    assert.equal(out.pets.length, 5);
    assert.equal(out.statusLabels.hold, "Hold");
    assert.deepEqual(out.hiddenFields, []);
    assert.deepEqual(warned, []);
  } finally { console.warn = orig; }
});

test("sdk.fetch: a Pet form that hides Temperaments / Good with / Bad with warns; strictForm throws", async () => {
  const warned = [];
  const orig = console.warn; console.warn = (m) => warned.push(m);
  try {
    const client = fakeClient(sdk.pets, { default: form([]) });
    const out = await pawplacerSdk.fetch({}, { client });
    assert.deepEqual(out.hiddenFields, ALL);
    assert.match(warned[0], /Pet form hides Temperaments, Good with, Bad with/);
    await assert.rejects(pawplacerSdk.fetch({ strictForm: true }, { client }), /Pet form hides/);
  } finally { console.warn = orig; }
});

test("sdk.fetch: each form the pets use is read; a field hidden on any of them is reported", async () => {
  const pets = [{ ...sdk.pets[0], template_id: "A" }, { ...sdk.pets[1], template_id: "B" }];
  const orig = console.warn; console.warn = () => {};
  try {
    const out = await pawplacerSdk.fetch({}, { client: fakeClient(pets, { A: form(ALL), B: form(["temperaments", "good_with"]) }) });
    assert.deepEqual(out.hiddenFields, ["bad_with"]);
  } finally { console.warn = orig; }
});

// pets.get answers per id; a thrown error stands in for the SDK's PawPlacerError.
const chipClient = (chips, fail) => ({
  pets: {
    async *listAll() { for (const p of sdk.pets) yield p; },
    async getForm() { return form(ALL); },
    async get(id, opts) {
      assert.equal(opts.includeInternal, true);
      if (fail) throw Object.assign(new Error("This API key cannot read internal pet fields."), fail);
      return { id, microchip_id: chips[id] ?? null, location_found: "SECRET PLACE" };
    },
  },
});

test("sdk.fetch: readInternalFields reads each pet's chip, keeps only whether one is on file, and sets microchipped", async () => {
  const chipped = sdk.pets[0].id;
  const out = await pawplacerSdk.fetch({ readInternalFields: true }, { client: chipClient({ [chipped]: "900263005055920" }) });
  assert.equal(out.pets.find((p) => p.id === chipped).microchip_id, "on file");
  assert.equal(out.pets.find((p) => p.id !== chipped).microchip_id, null);
  const dump = JSON.stringify(out);
  assert.ok(!dump.includes("900263005055920") && !dump.includes("SECRET PLACE"), "the chip number and other internal fields are dropped");
  const items = pawplacerSdk.normalize(out, cfg);
  assert.equal(items.find((p) => p.sourceId === chipped).microchipped, true);
});

test("sdk.fetch: readInternalFields is off by default (no per-pet reads)", async () => {
  const client = chipClient({});
  client.pets.get = async () => { throw new Error("pets.get must not be called"); };
  const out = await pawplacerSdk.fetch({}, { client });
  assert.equal(out.pets.length, 5);
});

test("sdk.fetch: a key without the permission warns once and falls back to the Yes/No field", async () => {
  const warned = [];
  const orig = console.warn; console.warn = (m) => warned.push(m);
  try {
    const out = await pawplacerSdk.fetch({ readInternalFields: true }, { client: chipClient({}, { code: "insufficient_scope", status: 403 }) });
    assert.equal(warned.filter((m) => /cannot read internal pet fields/.test(m)).length, 1);
    assert.ok(out.pets.every((p) => !("microchip_id" in p)));
    const flagged = pawplacerSdk.normalize({ ...out, pets: [{ ...out.pets[0], microchipped: true }] }, cfg)[0];
    assert.equal(flagged.microchipped, true);
  } finally { console.warn = orig; }
});

test("sdk.fetch: any other error from the per-pet read is not swallowed", async () => {
  const pets = [{ id: "x" }];
  await assert.rejects(addChipPresence({ pets: { get: async () => { throw Object.assign(new Error("boom"), { code: "server_error", status: 500 }); } } }, pets), /boom/);
});

test("sdk.fetch: without a client it needs the API key env var", async () => {
  const name = "PP_SDK_TEST_KEY_UNSET";
  delete process.env[name];
  await assert.rejects(pawplacerSdk.fetch({ apiKeyEnv: name }), new RegExp(`env ${name} is not set`));
});

test("sdk.fetch: cfg.fixture replays a recorded payload without a client", async () => {
  assert.equal(await pawplacerSdk.fetch({ fixture: sdk }), sdk);
});

test("sdk: spayed null (not recorded) is left unset, not shown as No; true and false pass through", () => {
  const out = (spayed) => pawplacerSdk.normalize({ pets: [{ ...toSdkPet(base()), spayed }], statusLabels: {} }, cfg)[0].spayed;
  assert.equal(out(null), undefined);
  assert.equal(out(true), true);
  assert.equal(out(false), false);
});

test("sdk: age_category baby stays baby (the REST API's youngest has no 3.0 equivalent)", () => {
  const [p] = pawplacerSdk.normalize({ pets: [{ ...toSdkPet(base()), age_category: "baby" }], statusLabels: {} }, cfg);
  assert.equal(p.ageCategory, "baby");
});

test("health flags: tag or Yes/No field sets microchipped/vaccinated on both adapters; absent otherwise; other tags and the chip number never leak", () => {
  const flags = (pet) => {
    const { rest: r, sdk: s } = run([pet]);
    return [r[0], s[0]].map((p) => ({ microchipped: p.microchipped, vaccinated: p.vaccinated, tags: p.tags }));
  };
  // by tag, case-insensitive
  for (const f of flags(base({ tags: ["microchipped", "VACCINATED"] }))) assert.deepEqual([f.microchipped, f.vaccinated], [true, true]);
  // by Yes/No field (REST custom_field_data, SDK plain key)
  const sdkPet = { ...toSdkPet(base()), vaccinated: true };
  assert.equal(pawplacerSdk.normalize({ pets: [sdkPet], statusLabels: {} }, cfg)[0].vaccinated, true);
  assert.equal(pawplacerApi.normalize({ pets: [base({ custom_field_data: { vaccinated: true } })] }, cfg)[0].vaccinated, true);
  // nothing set, or No: key stays absent so nothing is shown
  for (const f of flags(base({ tags: ["Friendly"] }))) assert.deepEqual([f.microchipped, f.vaccinated], [undefined, undefined]);
  assert.equal(pawplacerApi.normalize({ pets: [base({ custom_field_data: { vaccinated: false } })] }, cfg)[0].vaccinated, undefined);
  // a chip number on file (internal-fields key) counts as microchipped, but the number itself is never in the output
  const [chipped] = pawplacerApi.normalize({ pets: [base({ microchip_id: "900263005055920" })] }, cfg);
  assert.equal(chipped.microchipped, true);
  assert.equal(JSON.stringify(chipped).includes("900263005055920"), false);
  // configurable names
  const named = { ...cfg, healthFlags: { vaccinated: { tag: "Shots current" } } };
  assert.equal(pawplacerApi.normalize({ pets: [base({ tags: ["Shots current"] })] }, named)[0].vaccinated, true);
});
