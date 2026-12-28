#!/usr/bin/env node
// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// Used by the `animal-sync` GitHub workflow: lists the files the sync writes, which the workflow commits.
// Whether the schedule runs at all is decided before this, by the repository variable ENABLE_ANIMAL_SYNC.
// Prints `active` (there is an `output` and/or `spotlight` block to write) and `paths` to $GITHUB_OUTPUT,
// or to stdout when run by hand.
import { readFile, appendFile } from "node:fs/promises";

const args = process.argv.slice(2);
const configPath = args.includes("--config") ? args[args.indexOf("--config") + 1] : "tools/animal-sync/animal-sync.config.json";

export function scheduleStatus(cfg) {
  if (!cfg) return { active: false, reason: "no usable config", paths: [] };
  const paths = [];
  if (cfg.output?.out) paths.push(cfg.output.out);
  if (cfg.output?.out && cfg.images?.dir) paths.push(cfg.images.dir);
  if (cfg.spotlight?.out) paths.push(cfg.spotlight.out);
  if (cfg.spotlight?.out && cfg.spotlight.images?.dir) paths.push(cfg.spotlight.images.dir);
  if (!paths.length) return { active: false, reason: "no output or spotlight block to write", paths };
  return { active: true, reason: "config has files to write", paths };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let status;
  try {
    status = scheduleStatus(JSON.parse(await readFile(configPath, "utf8")));
  } catch (err) {
    status = { active: false, reason: `no usable config (${err.code ?? err.message})`, paths: [] };
  }
  const lines = [`active=${status.active}`, `paths=${status.paths.join(" ")}`];
  console.log(`animal-sync paths: ${status.active ? "ACTIVE" : "inactive"} (${status.reason})`);
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, lines.join("\n") + "\n");
  else console.log(lines.join("\n"));
}
