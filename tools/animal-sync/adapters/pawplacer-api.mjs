// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// PawPlacer REST API v2 adapter. Config: { apiKeyEnv, baseUrl, imageBase, publicStatuses, readInternalFields, fixture }
import { compatibility } from "../core/compat.mjs";
import { healthFlags } from "../core/health.mjs";
const BASE = "https://www.pawplacer.com";
// 2.1.0 returns weights as "45lbs" for imported and hand-entered pets alike (PawPlacer support, 2026-12-07).
const API_VERSION = "2.1.0";
// 2.1.0 answers custom_id and the per-pet microchip_id with 200 and an empty value (tested 2026-12-27). Those two fields are
// read on 3.3.0 and nothing else is taken from that version, so the 2.1.0 pin above still decides every other value.
const NEW_API_VERSION = "3.3.0";
// PawPlacer stores weights as "85lbs" (shown "85 lbs"). Without the X-Api-Version header, pets loaded through the CSV
// Data Uploader come back as a JSON string instead (kept handled as a fallback): {"weightPounds":45,"weightKilograms":20.41,"preferredUnit":"pounds"}.
const weightLabel = (w) => {
  if (!w) return undefined;
  const text = String(w).trim();
  if (text.startsWith("{")) {
    try {
      const { weightPounds, weightKilograms, preferredUnit } = JSON.parse(text);
      const kg = preferredUnit === "kilograms" && weightKilograms != null;
      const value = kg ? weightKilograms : weightPounds;
      if (value == null) return undefined;
      return `${Math.round(Number(value) * 10) / 10} ${kg ? "kg" : "lbs"}`;
    } catch {
      return undefined;
    }
  }
  return text.replace(/^(\d+(?:\.\d+)?)\s*([A-Za-z]+)$/, "$1 $2");
};
// The pet's own "Adoption Fee" (Pet profile > Adoption Information), a string such as "475" or "". Blank, zero or
// unreadable means no fee is shown. The org-wide defaults in Settings > Adoption Fees are not used.
const feeAmount = (v) => {
  if (v == null || v === "") return undefined;
  const n = Number(String(v).replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};
const day = (iso) => (iso ? String(iso).slice(0, 10) : undefined);
const IMAGE_BASE = "https://xefcizbjaiorvdsckjqf.supabase.co/storage/v1/object/public/"; // undocumented; mirror at sync time

/**
 * Sets pet.microchip_id to "on file" or null from GET /api/pets/{id}?include_internal=true, five pets at a time. The chip
 * number is read here and dropped; no other internal field is copied. A key without "Read internal pet fields" is
 * answered 403, and an answer with no microchip_id field at all means PawPlacer did not include it (parameter ignored, or
 * the field is hidden in the Pet form): either way the pass stops with one warning and the pets stay as listed.
 */
export async function addChipPresence(cfg, key, pets, fetchImpl) {
  let denied = false, missing = false;
  for (let i = 0; i < pets.length && !denied && !missing; i += 5) {
    await Promise.all(pets.slice(i, i + 5).map(async (p) => {
      if (denied || missing) return;
      const res = await fetchImpl(`${cfg.baseUrl ?? BASE}/api/pets/${encodeURIComponent(p.id)}?include_internal=true`, { headers: { "x-api-key": key, "X-Api-Version": NEW_API_VERSION } });
      if (res.status === 403) { denied = true; return; }
      if (!res.ok) throw new Error(`pawplacer: HTTP ${res.status} ${(await res.text()).slice(0, 120)}`);
      const full = await res.json();
      const record = full.pet ?? full;
      if (!("microchip_id" in record)) { missing = true; return; }
      p.microchip_id = record.microchip_id ? "on file" : null;
    }));
  }
  if (denied || missing) for (const p of pets) delete p.microchip_id;
  if (missing) console.warn("pawplacer: readInternalFields is on but PawPlacer returned no microchip_id field (is Microchip ID hidden in the Pet form?); microchipped comes from the Pet form field or tag only");
  if (denied) {
    console.warn('pawplacer: readInternalFields is on but this API key cannot read internal pet fields (create the key with "Read internal pet fields"); microchipped comes from the Pet form field or tag only');
  }
}

/**
 * Sets pet.custom_id from the 3.3.0 list (pets under `data`), one extra request per 100 pets. Nothing else is copied. The
 * field is optional, so a failure here warns and leaves the pets as listed rather than stopping the sync.
 */
export async function addCustomIds(cfg, key, pets, fetchImpl) {
  try {
    const ids = new Map();
    for (let offset = 0; ; offset += 100) {
      const res = await fetchImpl(`${cfg.baseUrl ?? BASE}/api/pets?limit=100&offset=${offset}`, { headers: { "x-api-key": key, "X-Api-Version": NEW_API_VERSION } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const page = await res.json();
      if (!Array.isArray(page.data)) throw new Error("the pet list has no data array");
      for (const p of page.data) ids.set(p.id, p.custom_id);
      if (!page.hasMore) break;
    }
    for (const p of pets) if (ids.get(p.id)) p.custom_id = ids.get(p.id);
  } catch (e) {
    console.warn(`pawplacer: Custom IDs not read (${e.message}); customId is left out`);
  }
}

export const pawplacerApi = {
  name: "pawplacer",

  /** Pages through /api/pets (limit 100). `cfg.fixture` replays a recorded payload offline. */
  async fetch(cfg, fetchImpl = globalThis.fetch) {
    if (cfg.fixture) return cfg.fixture;
    const key = process.env[cfg.apiKeyEnv ?? "PAWPLACER_API_KEY"];
    if (!key) throw new Error(`pawplacer: env ${cfg.apiKeyEnv ?? "PAWPLACER_API_KEY"} is not set`);
    const out = [];
    for (let offset = 0; ; offset += 100) {
      const res = await fetchImpl(`${cfg.baseUrl ?? BASE}/api/pets?limit=100&offset=${offset}`, { headers: { "x-api-key": key, "X-Api-Version": API_VERSION } });
      if (!res.ok) throw new Error(`pawplacer: HTTP ${res.status} ${(await res.text()).slice(0, 120)}`);
      const page = await res.json();
      out.push(...page.pets);
      if (!page.hasMore) {
        await addCustomIds(cfg, key, out, fetchImpl);
        if (cfg.readInternalFields) await addChipPresence(cfg, key, out, fetchImpl);
        return { pets: out };
      }
    }
  },

  normalize(payload, cfg) {
    const statuses = cfg.publicStatuses ?? ["Available"];
    const imgBase = cfg.imageBase ?? IMAGE_BASE;
    return payload.pets.map((r) => {
      const images = (r.image_urls?.length ? r.image_urls : r.image_url ? [r.image_url] : []).map((u) => (/^https?:/.test(u) ? u : imgBase + u));
      const gw = new Set(r.good_with ?? []), bw = new Set(r.bad_with ?? []);
      let reason;
      if (r.is_sample) reason = "sample";
      else if (!r.show_public) reason = "show_public:false";
      else if (!statuses.includes(r.status)) reason = `status:${r.status}`;
      else if (!images.length) reason = "no-image";
      const months = (Number(r.age_years) || 0) * 12 + (Number(r.age_months) || 0);
      const hasAge = r.age_years != null || r.age_months != null;
      const org = cfg.organizationId;
      return {
        id: `pawplacer:${r.id}`, source: "pawplacer", sourceId: r.id,
        name: String(r.name ?? "").trim(), alias: String(r.alternative_names ?? "").trim() || undefined, customId: String(r.custom_id ?? "").trim() || undefined, species: r.species, status: r.status,
        eligible: !reason, ...(reason && { ineligibleReason: reason }),
        images, breed: r.breed ?? [], color: r.color ?? [],
        ageCategory: r.age_category || undefined, sex: r.sex || undefined, size: r.size || undefined, coatLength: r.coat_length || undefined,
        weight: weightLabel(r.weight), adoptionFee: feeAmount(r.adoption_fee), description: r.description || undefined,
        temperament: r.temperaments ?? [],
        ...compatibility(gw, bw),
        specialNeeds: r.special_needs ?? [], tags: r.tags ?? [],
        spayed: r.spayed,
        ...healthFlags({ tags: r.tags, custom: r.custom_field_data, chip: r.microchip_id }, cfg),
        birthDate: day(r.age_birthday),
        ageMonths: !r.age_birthday && hasAge ? months : undefined,
        ageAsOf: day(r.updated_at),
        profileUrl: `${cfg.baseUrl ?? BASE}/search/${r.id}`,
        applyUrl: org ? `${cfg.baseUrl ?? BASE}/adopter/${org}?petId=${r.id}` : undefined, createdAt: r.created_at, updatedAt: r.updated_at,
      };
    });
  },
};
