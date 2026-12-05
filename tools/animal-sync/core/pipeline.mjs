// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
import { assertNormalized } from "./schema.mjs";

/** Run adapters -> validate -> eligibility -> dedupe -> sort. Returns { pets, report }. */
export async function runPipeline({ sources, adapters, sort = "newest" }) {
  const pets = [];
  const report = { sources: {}, dropped: [] };
  for (const [name, cfg] of Object.entries(sources)) {
    const adapter = adapters[cfg.adapter ?? name];
    if (!adapter) throw new Error(`No adapter "${cfg.adapter ?? name}" for source "${name}"`);
    const raw = await adapter.fetch(cfg);
    const normalized = adapter.normalize(raw, cfg).map((p) => assertNormalized(p, name));
    let kept = 0;
    for (const p of normalized) {
      if (!p.eligible) report.dropped.push({ id: p.id, name: p.name, reason: p.ineligibleReason ?? "ineligible" });
      else if (cfg.species && !cfg.species.includes(p.species)) report.dropped.push({ id: p.id, name: p.name, reason: `species:${p.species}` });
      else { pets.push(p); kept++; }
    }
    report.sources[name] = { fetched: normalized.length, kept };
  }
  const seen = new Set();
  const unique = pets.filter((p) => !seen.has(p.id) && seen.add(p.id));
  unique.sort(SORTS[sort] ?? SORTS.newest);
  return { pets: unique, report };
}

export const SORTS = {
  newest: (a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
  name: (a, b) => a.name.localeCompare(b.name),
  none: () => 0, // keep source order
};
