#!/usr/bin/env node
// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/check-env-ignored.mjs
// Change it there, then sync it to every site.
/**
 * Governance check: local secrets never reach git. Fails when
 *   1. .gitignore has no explicit `.env.local` line (a broad `*.local` is not enough; the rule must be visible),
 *   2. `.env.local` or `.env.production.local` is not ignored by git,
 *   3. a tracked file is named `.env` / `.env.*` (only `*.example`, `*.sample`, `*.template` are allowed), or
 *   4. a tracked text file contains a PawPlacer API key (`ppk_live_...` / `ppk_test_...`).
 * Usage: node check-env-ignored.mjs   (run from the repo root; wired into `npm run security:check`)
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
const problems = [];

const gi = fs.existsSync(".gitignore") ? fs.readFileSync(".gitignore", "utf8").split(/\r?\n/).map((l) => l.trim()) : [];
if (!gi.includes(".env.local")) problems.push(".gitignore has no explicit `.env.local` line");

for (const f of [".env.local", ".env.production.local"]) {
  try { git("check-ignore", "-q", f); } catch { problems.push(`${f} is not ignored by git`); }
}

for (const f of git("ls-files", "-z").split("\0").filter(Boolean)) {
  const base = f.split("/").pop();
  if (/^\.env(\..+)?$/.test(base) && !/\.(example|sample|template)$/.test(base)) problems.push(`tracked env file: ${f}`);
}

let hits = "";
try { hits = git("grep", "-I", "-l", "-E", "ppk_(live|test)_[A-Za-z0-9]{20,}"); } catch { /* no match */ }
for (const f of hits.split("\n").filter(Boolean)) problems.push(`PawPlacer API key in tracked file: ${f}`);

if (problems.length) {
  console.error("check-env-ignored: FAILED");
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log("check-env-ignored: ok");
