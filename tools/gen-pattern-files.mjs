#!/usr/bin/env node
// Template-only. Builds src/data/generated/pattern-files.json: for every standards page that renders
// <StandardFiles id="..." />, every file a site must copy for the pattern to compile and run.
// The code files, npm packages and CSP hosts are DERIVED (import graph + tools/csp-registry.mjs);
// only what imports cannot reveal (env vars, scripts, config, data) is written by hand in the config.
// A page's entry files are the patterns it imports directly (PageHero and SEOHead are page chrome, not part of the
// feature); the config's `entry` overrides that for pages that render a pattern through data (the overview page).
//   node tools/gen-pattern-files.mjs           write the JSON
//   node tools/gen-pattern-files.mjs --check   fail if the JSON is stale or a config path is missing
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const configPath = path.join(root, "tools", "pattern-files.config.json");
const outPath = path.join(root, "src", "data", "generated", "pattern-files.json");
const checkOnly = process.argv.includes("--check");

// A site scaffolded from the template has no src/pages/standards; nothing to generate or check.
if (!fs.existsSync(path.join(root, "src", "pages", "standards"))) {
  console.log("gen-pattern-files: no src/pages/standards directory — skipping.");
  process.exit(0);
}

const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const declared = new Set([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})]);
const { patternCspRequirements } = await import(pathToFileURL(path.join(root, "tools", "csp-registry.mjs")).href);

const problems = [];
const rel = (abs) => path.relative(root, abs).split(path.sep).join("/");
const exts = ["", ".tsx", ".ts", ".mjs", ".js", ".json", "/index.tsx", "/index.ts"];

const resolveFile = (base) => {
  for (const ext of exts) {
    const candidate = base + ext;
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  }
  return null;
};

const importRe = /(?:import|export)\s+(?:type\s+)?(?:[^'"]*?\sfrom\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;

const trace = (entry) => {
  const seen = new Set();
  const packages = new Set();
  const queue = [path.join(root, entry)];
  while (queue.length) {
    const file = queue.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    const source = fs.readFileSync(file, "utf8");
    for (const match of source.matchAll(importRe)) {
      const spec = match[1] ?? match[2];
      let target = null;
      if (spec.startsWith("@/")) target = resolveFile(path.join(root, "src", spec.slice(2)));
      else if (spec.startsWith(".")) target = resolveFile(path.resolve(path.dirname(file), spec));
      else {
        const name = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
        if (!name.startsWith("node:")) packages.add(name);
        continue;
      }
      if (!target) {
        problems.push(`${rel(file)}: cannot resolve import "${spec}"`);
        continue;
      }
      if (!/\.(tsx?|mjs|js)$/.test(target)) continue; // json/css data are not traced
      queue.push(target);
    }
  }
  return { files: [...seen].map(rel).sort(), packages: [...packages].sort() };
};

const group = (files) => {
  const out = { patterns: [], ui: [], lib: [], types: [], other: [] };
  for (const f of files) {
    if (f.startsWith("src/components/patterns/")) out.patterns.push(f);
    else if (f.startsWith("src/components/ui/")) out.ui.push(f);
    else if (f.startsWith("src/lib/")) out.lib.push(f);
    else if (f.startsWith("src/types/")) out.types.push(f);
    else out.other.push(f);
  }
  return out;
};

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith(".") || e.name === "node_modules") return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });

const hostKeys = ["scriptSrc", "connectSrc", "frameSrc", "imgSrc"];
const chrome = new Set(["PageHero", "SEOHead"]);
const pagesDir = path.join(root, "src", "pages", "standards");

// Every standards page that renders the card, with the pattern files it imports directly.
const pages = {};
for (const name of fs.readdirSync(pagesDir).filter((n) => /(StandardPage|PatternPage)\.tsx$/.test(n)).sort()) {
  const source = fs.readFileSync(path.join(pagesDir, name), "utf8");
  const id = /<StandardFiles\s+id="([^"]+)"/.exec(source)?.[1];
  if (!id) continue;
  if (pages[id]) problems.push(`${name}: StandardFiles id "${id}" is already used by ${pages[id].name}`);
  const entries = [...source.matchAll(/from\s+["']@\/components\/patterns\/([A-Za-z0-9-]+)["']/g)]
    .map((m) => m[1])
    .filter((n) => !chrome.has(n))
    .map((n) => resolveFile(path.join(root, "src", "components", "patterns", n)))
    .filter(Boolean)
    .map(rel);
  pages[id] = { name, entries: [...new Set(entries)] };
}
for (const id of Object.keys(config.examples)) if (!pages[id]) problems.push(`config id "${id}" is not used by any page's <StandardFiles id>`);

const result = {};
for (const [id, page] of Object.entries(pages)) {
  const spec = config.examples[id] ?? {};
  const entries = spec.entry ? [].concat(spec.entry) : page.entries;
  if (!entries.length) {
    problems.push(`${page.name}: imports no pattern; set "entry" for "${id}" in the config`);
    continue;
  }
  const traced = entries.map((entry) => {
    if (!fs.existsSync(path.join(root, entry))) {
      problems.push(`${id}: entry ${entry} does not exist`);
      return { files: [], packages: [] };
    }
    return trace(entry);
  });
  const files = [...new Set(traced.flatMap((t) => t.files))].sort();
  const packages = [...new Set(traced.flatMap((t) => t.packages))].sort();
  const grouped = group(files);
  const csp = {};
  for (const file of grouped.patterns) {
    const name = path.basename(file).replace(/\.[^.]+$/, "");
    const reqs = patternCspRequirements[name];
    if (!reqs || (spec.cspPatterns && !spec.cspPatterns.includes(name))) continue;
    for (const key of hostKeys) for (const host of reqs[key] ?? []) (csp[key] ??= new Set()).add(host);
  }
  const tools = [];
  for (const dir of spec.toolDirs ?? []) {
    if (!fs.existsSync(path.join(root, dir))) problems.push(`${id}: toolDir ${dir} does not exist`);
    else tools.push(...walk(path.join(root, dir)).map(rel).filter((f) => !/\/(test|fixtures)\//.test(f)).sort());
  }
  for (const file of spec.toolFiles ?? []) {
    if (!fs.existsSync(path.join(root, file))) problems.push(`${id}: toolFile ${file} does not exist`);
    else tools.push(file);
  }
  result[id] = {
    entries,
    files: grouped,
    tools,
    packages: packages.filter((p) => declared.has(p)),
    csp: Object.fromEntries(Object.entries(csp).map(([k, v]) => [k, [...v].sort()])),
    env: spec.env ?? [],
    config: spec.config ?? [],
    scripts: spec.scripts ?? [],
    data: spec.data ?? [],
  };
}

const json = JSON.stringify(result, null, 2) + "\n";
if (problems.length) {
  console.error(`gen-pattern-files: ${problems.length} problem(s)\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
if (checkOnly) {
  const current = fs.existsSync(outPath) ? fs.readFileSync(outPath, "utf8") : "";
  if (current !== json) {
    console.error("gen-pattern-files: src/data/generated/pattern-files.json is stale; run `npm run gen:pattern-files`");
    process.exit(1);
  }
  console.log(`gen-pattern-files: ${Object.keys(result).length} manifests up to date`);
} else {
  fs.writeFileSync(outPath, json);
  console.log(`gen-pattern-files: wrote ${Object.keys(result).length} manifests`);
}
