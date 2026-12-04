# animal-sync

Build-time tool: pulls animals from one or more sources, normalizes them, filters to what may be shown publicly, and writes `PetCardItem[]` JSON for `AdoptablePetsSection mode="local"`. No provider SDK, no client-side API key.

```
node tools/animal-sync/cli.mjs --config animal-sync.config.json [--source pawplacer] [--offline] [--mirror] [--dry-run]
node --test tools/animal-sync/test/
```

- **Adapters** (`adapters/`): `pawplacer` (REST API v2, `x-api-key` from `PAWPLACER_API_KEY`), `manifest` (hand-kept JSON). A new source (e.g. ShelterLuv) = one adapter exposing `fetch(cfg)` and `normalize(raw, cfg)` that returns `NormalizedPet[]` (`core/schema.mjs`), plus a config block.
- **Eligibility is per source**: PawPlacer needs `publicStatuses` (the API does not say which statuses are public; `show_public` is true even for Hold). Sample, non-public and imageless pets are dropped and reported.
- **Ids** are `<source>:<sourceId>`; sources never collide. Each card also gets a `slug` (name plus the tail of the id, for example `willow-000001`) for its profile page, and a `species`.
- **Images**: `--mirror` copies them locally; never hotlink the provider bucket. It downloads from the real image URLs, so use it with a live source, not the offline fixture.
- **Tests** use recorded payloads in `fixtures/`; add one per adapter. `fixtures/make-fixture.mjs` documents how the PawPlacer one was built.
- Not done yet: R2 image sink, Worker/KV sink (Phase 2), ShelterLuv adapter. See `docs/planning/pawplacer-api-listings-plan.md`.

## Profile pages

Pass `profilePath="/adopt"` (any site path) to `AdoptablePetsSection` and each card links to `/adopt/<slug>`. Render that route with `PetProfileSection` (`findPetBySlug` in `src/lib/pet-profile.ts` looks the pet up), and list one prerender route per pet in the site's build config, the same way blog posts are listed:

```js
import pets from "./src/data/generated/animals.json" with { type: "json" };
export const PRERENDER_EXTRA_ROUTES = pets.map((pet) => `/adopt/${pet.slug}`);
```

A pet that leaves the feed simply stops being listed, so its old profile URL is not rebuilt.
