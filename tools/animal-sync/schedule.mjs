#!/usr/bin/env node
// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// Gate for the scheduled `animal-sync` GitHub workflow. The workflow file is carried by every site, but it
// only does anything when the site opts in with `"schedule": { "enabled": true }` in its animal-sync config
// and has something to write (`output` and/or `spotlight`). Prints `active` and `paths` (the files the sync
// writes, which the workflow commits) to $GITHUB_OUTPUT, or to stdout when run by hand.
import { readFile, appendFile } from "node:fs/promises";

const args = process.argv.slice(2);
const configPath = args.includes("--config") ? args[args.indexOf("--config") + 1] : "tools/animal-sync/animal-sync.config.json";

export function scheduleStatus(cfg) {
  if (!cfg || cfg.schedule?.enabled !== true) return { active: false, reason: "schedule.enabled is not true", paths: [] };
  const paths = [];
  if (cfg.output?.out) paths.push(cfg.output.out);
  if (cfg.output?.out && cfg.images?.dir) paths.push(cfg.images.dir);
  if (cfg.spotlight?.out) paths.push(cfg.spotlight.out);
  if (cfg.spotlight?.out && cfg.spotlight.images?.dir) paths.push(cfg.spotlight.images.dir);
  if (!paths.length) return { active: false, reason: "no output or spotlight block to write", paths };
  return { active: true, reason: "scheduled sync enabled", paths };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let status;
  try {
    status = scheduleStatus(JSON.parse(await readFile(configPath, "utf8")));
  } catch (err) {
    status = { active: false, reason: `no usable config (${err.code ?? err.message})`, paths: [] };
  }
  const lines = [`active=${status.active}`, `paths=${status.paths.join(" ")}`];
  console.log(`animal-sync schedule: ${status.active ? "ACTIVE" : "inactive"} (${status.reason})`);
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, lines.join("\n") + "\n");
  else console.log(lines.join("\n"));
}
