// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// Rescue-controlled health flags. Neither PawPlacer API returns vaccination records, and microchip_id is internal-only
// (REST returns null, SDK omits it, unless the key has "Read internal pet fields"). So each flag comes from what the
// rescue sets on the pet: a Yes/No field added to the Pet form (key `microchipped` / `vaccinated`) or a tag with that name.
// Microchipped has a second source: a chip number on file, read by the SDK adapter when `readInternalFields` is on. Either
// source is enough (they are ORed), so a pet whose chip number was never typed in still shows when the Yes/No field is Yes.
// The microchip number is never published: only true or unset leaves this function.
const DEFAULTS = { microchipped: { field: "microchipped", tag: "Microchipped" }, vaccinated: { field: "vaccinated", tag: "Vaccinated" } };

/**
 * @param {{ tags?: string[], custom?: Record<string, unknown>, chip?: unknown }} raw the provider's values for one pet
 * @param {{ healthFlags?: Partial<Record<"microchipped"|"vaccinated", { field?: string, tag?: string }>> }} [cfg]
 * @returns {{ microchipped?: true, vaccinated?: true }} true when set, otherwise the key is absent (nothing is shown for No or blank)
 */
export function healthFlags(raw, cfg = {}) {
  const tags = new Set((raw.tags ?? []).map((t) => String(t).trim().toLowerCase()));
  const out = {};
  for (const key of Object.keys(DEFAULTS)) {
    const { field, tag } = { ...DEFAULTS[key], ...cfg.healthFlags?.[key] };
    const v = raw.custom?.[field];
    const set = v === true || (typeof v === "string" && v.trim().toLowerCase() === "true") || tags.has(String(tag).toLowerCase());
    // A chip number on file (readable only with an internal-fields key) also counts as microchipped.
    if (set || (key === "microchipped" && typeof raw.chip === "string" && raw.chip.trim() !== "")) out[key] = true;
  }
  return out;
}
