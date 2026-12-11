#!/usr/bin/env node
// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// parity: runs the REST adapter and the SDK adapter against the same live PawPlacer workspace and lists every difference in
// what the site would show. Run it per org before setting "adapter": "pawplacer-sdk". Read-only; writes nothing.
//   node tools/animal-sync/parity.mjs [--config animal-sync.config.json] [--source pawplacer]
// Exit 0: identical (or only the expected age-storage difference). Exit 1: a real difference. Needs the site's key in PAWPLACER_API_KEY.
import { readFile } from "node:fs/promises";
import { pawplacerApi } from "./adapters/pawplacer-api.mjs";
import { pawplacerSdk } from "./adapters/pawplacer-sdk.mjs";

const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const cfg = JSON.parse(await readFile(opt("config", "animal-sync.config.json"), "utf8"));
const name = opt("source", "pawplacer");
const src = cfg.sources?.[name];
if (!src) { console.error(`parity: no source "${name}" in the config`); process.exit(1); }
const { fixture, fixturePath, adapter, ...live } = src;

const [restRaw, sdkRaw] = await Promise.all([pawplacerApi.fetch(live), pawplacerSdk.fetch(live)]);
const rest = new Map(pawplacerApi.normalize(restRaw, live).map((p) => [p.id, p]));
const sdk = new Map(pawplacerSdk.normalize(sdkRaw, live).map((p) => [p.id, p]));
// 3.0 stores an age-only pet as an estimated birthday; the REST API as years/months. They show the same age.
const AGE = ["birthDate", "ageMonths", "ageAsOf"];
// The REST reason names show_public; the SDK's names visible_to_adopters.
const IGNORE = new Set(["ineligibleReason"]);
// Differences that are 3.0 behaving as documented and need no decision, only to be known.
const EXPECTED = {
  ageCategory: (a, b) => a === "youngest" && b === "baby",        // renamed key
  spayed: (a, b) => a === false && b === undefined,               // not recorded is no longer reported as "No"
};
const diffs = [], expected = [];
for (const id of new Set([...rest.keys(), ...sdk.keys()])) {
  const a = rest.get(id), b = sdk.get(id);
  if (!a || !b) { diffs.push(`${(a ?? b).name}: only in ${a ? "REST" : "SDK"}`); continue; }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (IGNORE.has(k) || (AGE.includes(k) && !a.birthDate)) continue;
    if (JSON.stringify(a[k]) === JSON.stringify(b[k])) continue;
    const line = `${a.name}: ${k}: REST ${JSON.stringify(a[k])} / SDK ${JSON.stringify(b[k])}`;
    (EXPECTED[k]?.(a[k], b[k]) ? expected : diffs).push(line);
  }
}
console.log(`pets: REST ${rest.size}, SDK ${sdk.size}; eligible: REST ${[...rest.values()].filter((p) => p.eligible).length}, SDK ${[...sdk.values()].filter((p) => p.eligible).length}`);
if (sdkRaw.hiddenFields.length) console.log(`Pet form hides: ${sdkRaw.hiddenFields.join(", ")} (the SDK would return none of them)`);
const list = (title, rows) => rows.length && console.log(`${title} (${rows.length}):\n${rows.map((d) => "  " + d).join("\n")}`);
list("expected 3.0 differences", expected);
// adoptionFee: REST undefined / SDK n means the pet has no fee of its own and the org's fee rules supply one.
list("DIFFERENCES THAT NEED A DECISION", diffs);
if (!diffs.length) console.log("no differences that need a decision");
process.exit(diffs.length ? 1 : 0);
