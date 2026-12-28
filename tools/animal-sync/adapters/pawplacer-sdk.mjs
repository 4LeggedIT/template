// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// PawPlacer SDK 3.x adapter (npm "pawplacer-sdk"). Same contract and the same normalized output as adapters/pawplacer-api.mjs
// (REST API v2), so a site switches by setting `"adapter": "pawplacer-sdk"` on its pawplacer source; ids stay
// "pawplacer:<id>", so slugs and profile URLs do not change.
// Config: { adapter: "pawplacer-sdk", apiKeyEnv, baseUrl, imageBase, publicStatuses, organizationId, strictForm, readInternalFields, fixture }
//
// What differs from the REST adapter (all handled here, so nothing downstream changes):
//   - 3.0 returns a field only while the org's Pet form shows it. Temperaments, Good with and Bad with are hidden in a
//     new workspace's form; the REST API returned them regardless. fetch() reads the form and warns (strictForm: throws).
//   - status is a lowercase key ("hold"); publicStatuses may list labels ("Hold") or keys, and `status` stays the label.
//   - good_with / bad_with use snake_case keys; they are mapped to the camelCase keys the vocabulary tables use.
//   - good_with_dogs / good_with_cats / good_with_children / housetrained answers win over the deprecated list entries
//     (core/compat.mjs).
//   - photos can include videos; only images are kept. API 3 returns complete URLs; a relative path is used only when
//     `imageBase` is set, and dropped otherwise.
//   - adoption_fee is the fee PawPlacer shows adopters: the pet's own fee, or the org's fee-rule fee when the pet has none
//     (the REST adapter read only the pet's own fee, and 3.0 removed global_adoption_fee, so the two cannot be told apart).
//     Pets with no fee of their own can therefore gain a fee; run parity.mjs per org, or set output.adoptionFee false.
//   - age_category "baby" replaces the REST API's "youngest" (shown as "Baby"); spayed null (not recorded) is left unset
//     instead of false.
//   - microchip_id is internal-only: pets.listAll() never returns it. With `readInternalFields: true` fetch() asks
//     pets.get(id, { includeInternal: true }) for each pet, which needs a key with "Read internal pet fields", and keeps only
//     whether a chip number is on file (the number itself is dropped here). A key without the permission is answered 403
//     insufficient_scope: fetch() warns once and carries on, so the Yes/No field or tag in core/health.mjs still decides.
// The SDK is server-only and needs Node 22.12+. It is imported on first use, so a site that never selects this adapter
// does not need it installed.
import { compatibility } from "../core/compat.mjs";
import { healthFlags } from "../core/health.mjs";
const BASE = "https://www.pawplacer.com";
const VIDEO = /\.(mp4|mov|m4v|webm|avi|mkv)(\?|#|$)/i;
// Fields the site's cards and profiles show that the Pet form can hide; v3 leaves a hidden field out of the record.
const FORM_FIELDS = { temperaments: "Temperaments", good_with: "Good with", bad_with: "Bad with", coat_length: "Coat length", adoption_fee: "Adoption fee" };
const WARN_IF_HIDDEN = ["temperaments", "good_with", "bad_with"];

// Copies of the REST adapter's helpers (that file is left untouched); delete the copies when the REST adapter is retired.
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
const feeAmount = (v) => {
  if (v == null || v === "") return undefined;
  const n = Number(String(v).replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};
const day = (iso) => (iso ? String(iso).slice(0, 10) : undefined);

// 3.0 key -> the camelCase key the REST API used and core/vocab.mjs translates. Unknown keys (an option the org added) pass through.
const COMPAT_KEYS = { disabled_mental: "cognitiveDisability", disabled_physical: "physicalDisability" };
const camel = (k) => COMPAT_KEYS[k] ?? String(k).replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());
const titleCase = (k) => String(k).replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/** Which watched fields a form leaves out, e.g. ["good_with"]. `form.fields` is the SDK's pets.getForm() result. */
export function hiddenFormFields(form) {
  const keys = new Set((form?.fields ?? []).map((f) => f.key));
  return WARN_IF_HIDDEN.filter((k) => !keys.has(k));
}

const isScopeError = (e) => e?.code === "insufficient_scope" || e?.status === 403;

/**
 * Sets pet.microchip_id to "on file" or null from pets.get(id, { includeInternal: true }), five pets at a time. The chip
 * number is read here and dropped; no other internal field (found location, surrender reason) is copied. A key without
 * "Read internal pet fields" stops the pass with one warning and leaves the pets as listed.
 */
export async function addChipPresence(client, pets) {
  let denied = false;
  for (let i = 0; i < pets.length && !denied; i += 5) {
    await Promise.all(pets.slice(i, i + 5).map(async (p) => {
      try {
        const full = await client.pets.get(p.id, { includeInternal: true });
        p.microchip_id = full.microchip_id ? "on file" : null;
      } catch (e) {
        if (!isScopeError(e)) throw e;
        denied = true;
      }
    }));
  }
  if (denied) {
    for (const p of pets) delete p.microchip_id;
    console.warn('pawplacer-sdk: readInternalFields is on but this API key cannot read internal pet fields (create the key with "Read internal pet fields"); microchipped comes from the Pet form field or tag only');
  }
}

export const pawplacerSdk = {
  name: "pawplacer-sdk",

  /**
   * Reads every pet with pets.listAll() (cursor paging, retries and timeouts are the SDK's), then each form the pets use,
   * for status labels and the hidden-field check. Returns { pets, statusLabels, hiddenFields }.
   * `deps.client` replaces the SDK client (tests); `cfg.fixture` replays a recorded payload offline.
   */
  async fetch(cfg, deps = {}) {
    if (cfg.fixture) return cfg.fixture;
    let client = deps.client;
    if (!client) {
      const envName = cfg.apiKeyEnv ?? "PAWPLACER_API_KEY";
      if (!process.env[envName]) throw new Error(`pawplacer-sdk: env ${envName} is not set`);
      let sdk;
      try {
        sdk = await import("pawplacer-sdk");
      } catch {
        throw new Error('pawplacer-sdk: the "pawplacer-sdk" package is not installed (npm install -D pawplacer-sdk; Node 22.12+)');
      }
      client = new sdk.PawPlacerClient({ apiKey: process.env[envName], ...(cfg.baseUrl && { apiUrl: cfg.baseUrl }) });
    }
    const pets = [];
    for await (const p of client.pets.listAll()) pets.push(p);
    if (cfg.readInternalFields) await addChipPresence(client, pets);

    // One form per template the pets use (a workspace can have several); the default form when there are no pets.
    const templateIds = [...new Set(pets.map((p) => p.template_id).filter(Boolean))];
    const forms = await Promise.all((templateIds.length ? templateIds : [undefined]).map((id) => client.pets.getForm(id)));
    const statusLabels = {};
    for (const form of forms) {
      for (const o of form.fields.find((f) => f.key === "status")?.options ?? []) statusLabels[o.value] = o.label;
    }
    const hiddenFields = [...new Set(forms.flatMap(hiddenFormFields))];
    if (hiddenFields.length) {
      const names = hiddenFields.map((k) => FORM_FIELDS[k]).join(", ");
      const msg = `the Pet form hides ${names}, so PawPlacer 3.0 leaves them out of every pet and the site would show none (Settings > Forms > Pet form > show the field)`;
      if (cfg.strictForm) throw new Error(`pawplacer-sdk: ${msg}`);
      console.warn(`pawplacer-sdk: ${msg}`);
    }
    return { pets, statusLabels, hiddenFields };
  },

  normalize(payload, cfg) {
    // publicStatuses may be labels ("Hold") or 3.0 keys ("hold"), in any case.
    const allowed = new Set((cfg.publicStatuses ?? ["Available"]).map((s) => String(s).toLowerCase()));
    const labels = payload.statusLabels ?? {};
    return payload.pets.map((r) => {
      const statusKey = r.status ?? "";
      const statusLabel = labels[statusKey] ?? titleCase(statusKey);
      const images = (r.photos ?? []).filter((u) => !VIDEO.test(u) && (cfg.imageBase || /^https?:/.test(u))).map((u) => (/^https?:/.test(u) ? u : cfg.imageBase + u));
      const gw = new Set((r.good_with ?? []).map(camel)), bw = new Set((r.bad_with ?? []).map(camel));
      let reason;
      if (r.is_sample) reason = "sample";
      else if (!r.visible_to_adopters) reason = "visible_to_adopters:false";
      else if (!allowed.has(statusKey.toLowerCase()) && !allowed.has(statusLabel.toLowerCase())) reason = `status:${statusLabel}`;
      else if (!images.length) reason = "no-image";
      const months = (Number(r.age_years) || 0) * 12 + (Number(r.age_months) || 0);
      const hasAge = r.age_years != null || r.age_months != null;
      const org = cfg.organizationId;
      return {
        id: `pawplacer:${r.id}`, source: "pawplacer", sourceId: r.id,
        name: String(r.name ?? "").trim(), alias: String(r.alternative_names ?? "").trim() || undefined, customId: String(r.custom_id ?? "").trim() || undefined, species: r.species, status: statusLabel,
        eligible: !reason, ...(reason && { ineligibleReason: reason }),
        images, breed: r.breed ?? [], color: r.color ?? [],
        ageCategory: r.age_category || undefined, sex: r.sex || undefined, size: r.size || undefined, coatLength: r.coat_length || undefined,
        weight: weightLabel(r.weight), adoptionFee: feeAmount(r.adoption_fee), description: r.description || undefined,
        temperament: r.temperaments ?? [],
        ...compatibility(gw, bw, { dogs: r.good_with_dogs, cats: r.good_with_cats, kids: r.good_with_children, houseTrained: r.housetrained }),
        specialNeeds: r.special_needs ?? [], tags: r.tags ?? [],
        // null = not recorded. The REST API reported false for that, which cards showed as "Spayed/neutered: No".
        spayed: typeof r.spayed === "boolean" ? r.spayed : undefined,
        ...healthFlags({ tags: r.tags, custom: r, chip: r.microchip_id }, cfg),
        birthDate: day(r.birthday),
        ageMonths: !r.birthday && hasAge ? months : undefined,
        ageAsOf: day(r.updated_at),
        profileUrl: `${cfg.baseUrl ?? BASE}/search/${r.id}`,
        applyUrl: org ? `${cfg.baseUrl ?? BASE}/adopter/${org}?petId=${r.id}` : undefined, createdAt: r.created_at, updatedAt: r.updated_at,
      };
    });
  },
};
