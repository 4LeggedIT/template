#!/usr/bin/env node
// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// animal-sync --config animal-sync.config.json [--source pawplacer] [--offline] [--mirror] [--dry-run]
import { readFile } from "node:fs/promises";
import { runPipeline } from "./core/pipeline.mjs";
import { pawplacer } from "./adapters/pawplacer.mjs";
import { manifest } from "./adapters/manifest.mjs";
import { writeJson } from "./sinks/json-file.mjs";
import { mirrorImages } from "./sinks/images-local.mjs";

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const opt = (n) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : undefined);
const cfg = JSON.parse(await readFile(opt("config") ?? "animal-sync.config.json", "utf8"));

let sources = cfg.sources;
if (opt("source")) sources = Object.fromEntries(Object.entries(sources).filter(([k]) => k === opt("source")));
if (flag("offline")) {
  sources = Object.fromEntries(await Promise.all(Object.entries(sources).map(async ([k, v]) => [k, { ...v, fixture: JSON.parse(await readFile(v.fixturePath, "utf8")) }])));
}

const { pets, report } = await runPipeline({ sources, adapters: { pawplacer, manifest }, sort: cfg.sort });
console.log(JSON.stringify(report, null, 2));
if (flag("dry-run")) process.exit(0);
const final = flag("mirror") ? await mirrorImages(pets, cfg.images) : pets;
const items = await writeJson(final, cfg.output);
console.log(`wrote ${items.length} pets -> ${cfg.output.out}`);
