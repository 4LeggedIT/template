#!/usr/bin/env node
// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// animal-sync --config animal-sync.config.json [--source pawplacer] [--only listings|spotlight]
//             [--offline] [--mirror] [--dry-run] [--soft]
//   listings  (config.output)    PetCardItem[] for AdoptablePetsSection mode="local"
//   spotlight (config.spotlight) DogSpotlightItem[] for DogSpotlightSection
//   --soft    a missing key or a provider/network failure keeps the committed output and exits 0,
//             so builds without the secret (local, previews) still work. Without it, failures exit 1.
import { readFile } from "node:fs/promises";
import { runPipeline } from "./core/pipeline.mjs";
import { selectSpotlight, toSpotlightItem } from "./core/spotlight.mjs";
import { pawplacerApi } from "./adapters/pawplacer-api.mjs";
import { pawplacerSdk } from "./adapters/pawplacer-sdk.mjs";
import { manifest } from "./adapters/manifest.mjs";
import { writeJson, writeSpotlightJson } from "./sinks/json-file.mjs";
import { mirrorImages, pruneImages } from "./sinks/images-local.mjs";

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const opt = (n) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : undefined);
// `pawplacer` is the REST adapter's original name: every site config has a source called pawplacer, so it stays an alias.
const adapters = { "pawplacer-api": pawplacerApi, pawplacer: pawplacerApi, "pawplacer-sdk": pawplacerSdk, manifest };

async function resolveSources(sources) {
  let out = sources;
  if (opt("source")) out = Object.fromEntries(Object.entries(out).filter(([k]) => k === opt("source")));
  if (flag("offline")) {
    out = Object.fromEntries(await Promise.all(Object.entries(out).map(async ([k, v]) => [k, v.fixturePath ? { ...v, fixture: JSON.parse(await readFile(v.fixturePath, "utf8")) } : v])));
  }
  return out;
}

async function runListings(cfg) {
  const { pets, report } = await runPipeline({ sources: await resolveSources(cfg.sources), adapters, sort: cfg.sort });
  console.log(JSON.stringify(report, null, 2));
  if (flag("dry-run")) return;
  const final = flag("mirror") ? await mirrorImages(pets, cfg.images) : pets;
  const items = await writeJson(final, cfg.output);
  if (flag("mirror") && cfg.images?.dir) {
    await pruneImages(cfg.images.dir, cfg.images.publicPrefix, items.flatMap((i) => [i.imageSrc, ...(i.images ?? [])]));
  }
  console.log(`wrote ${items.length} pets -> ${cfg.output.out}`);
}

async function runSpotlight(cfg) {
  const sp = cfg.spotlight;
  // spotlight.sources: per-source overrides merged over the top-level sources (for example a wider
  // publicStatuses). spotlight.useSources limits which sources feed it.
  const names = sp.useSources ?? Object.keys(cfg.sources);
  const merged = Object.fromEntries(names.filter((n) => cfg.sources[n]).map((n) => [n, { ...cfg.sources[n], ...(sp.sources?.[n] ?? {}) }]));
  const { pets, report } = await runPipeline({ sources: await resolveSources(merged), adapters, sort: "none" });
  const picked = selectSpotlight(pets, sp);
  console.log(JSON.stringify({ spotlight: { sources: report.sources, picked: picked.map((p) => [p.name, p.createdAt]) } }, null, 2));
  if (!picked.length) throw new Error("spotlight: no eligible animals; refusing to blank the section");
  if (flag("dry-run")) return;
  const firstPhotoOnly = picked.map((p) => ({ ...p, images: p.images.slice(0, 1) }));
  const final = flag("mirror") ? await mirrorImages(firstPhotoOnly, sp.images) : firstPhotoOnly;
  const items = final.map((p) => toSpotlightItem(p, sp));
  await writeSpotlightJson(items, sp);
  if (flag("mirror") && sp.images?.dir) await pruneImages(sp.images.dir, sp.images.publicPrefix, items.map((i) => i.image));
  console.log(`wrote ${items.length} spotlight animals -> ${sp.out}`);
}

try {
  const cfg = JSON.parse(await readFile(opt("config") ?? "animal-sync.config.json", "utf8"));
  const only = opt("only");
  if (cfg.output && only !== "spotlight") await runListings(cfg);
  if (cfg.spotlight && only !== "listings") await runSpotlight(cfg);
} catch (err) {
  if (flag("soft")) { console.warn(`animal-sync: ${err.message}; keeping the committed output`); process.exit(0); }
  console.error(`animal-sync: ${err.message}`);
  process.exit(1);
}
