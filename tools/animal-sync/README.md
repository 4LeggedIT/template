# animal-sync

Build-time tool: pulls animals from one or more sources, normalizes them, filters to what may be shown publicly, and writes `PetCardItem[]` JSON for `AdoptablePetsSection mode="local"`. No provider SDK, no client-side API key.

```
node tools/animal-sync/cli.mjs --config animal-sync.config.json [--source pawplacer] [--offline] [--mirror] [--dry-run]
node --test tools/animal-sync/test/
```

- **Adapters** (`adapters/`): `pawplacer` (REST API v2, `x-api-key` from `PAWPLACER_API_KEY`), `manifest` (hand-kept JSON). A new source (e.g. ShelterLuv) = one adapter exposing `fetch(cfg)` and `normalize(raw, cfg)` that returns `NormalizedPet[]` (`core/schema.mjs`), plus a config block.
- **Eligibility is per source**: PawPlacer needs `publicStatuses` (the API does not say which statuses are public; `show_public` is true even for Hold). Sample, non-public and imageless pets are dropped and reported.
- **Ids** are `<source>:<sourceId>`; sources never collide.
- **Images**: `--mirror` copies them locally; never hotlink the provider bucket. It downloads from the real image URLs, so use it with a live source, not the offline fixture.
- **Tests** use recorded payloads in `fixtures/`; add one per adapter. `fixtures/make-fixture.mjs` documents how the PawPlacer one was built.
- Not done yet: R2 image sink, Worker/KV sink (Phase 2), ShelterLuv adapter. See `docs/planning/pawplacer-api-listings-plan.md`.
