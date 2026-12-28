# animal-sync

Build-time tool: pulls animals from one or more sources, normalizes them, filters to what may be shown publicly, and writes JSON for the site's components: `PetCardItem[]` for `AdoptablePetsSection mode="local"` (listings) and `DogSpotlightItem[]` for `DogSpotlightSection` (spotlight). No provider SDK, no client-side API key.

```
node tools/animal-sync/cli.mjs --config animal-sync.config.json [--source pawplacer] [--only listings|spotlight] [--offline] [--mirror] [--dry-run] [--soft]
node --test tools/animal-sync/test/
```

- **Adapters** (`adapters/`): `adapters/pawplacer-api.mjs` (REST API v2, `x-api-key` from `PAWPLACER_API_KEY`; export `pawplacerApi`; a config source named `pawplacer` still finds it, and `adapter: "pawplacer-api"` also works), `adapters/pawplacer-sdk.mjs` (see below), `manifest` (hand-kept JSON). A new source (e.g. ShelterLuv) = one adapter exposing `fetch(cfg)` and `normalize(raw, cfg)` that returns `NormalizedPet[]` (`core/schema.mjs`), plus a config block.
- **Eligibility is per source**: PawPlacer needs `publicStatuses` (the API does not say which statuses are public; since December 2026 PawPlacer ties visibility to the status, so `show_public` is false for Hold and only Available and Fostered are public). Sample, non-public and imageless pets are dropped and reported.
- **Weight** comes back from PawPlacer as `"45lbs"` for pets added in the app, but as a JSON string (`{"weightPounds":45,"weightKilograms":20.41,"preferredUnit":"pounds"}`) for pets loaded through the CSV Data Uploader. The adapter turns either into `"45 lbs"` (or kg when `preferredUnit` is kilograms).
- **Ids** are `<source>:<sourceId>`; sources never collide. Each card also gets a `slug` (name plus the tail of the id, for example `willow-000001`) for its profile page, and a `species`.
- **Images**: `--mirror` copies them locally and deletes mirrored files nothing references any more (keep each images directory for synced photos only); never hotlink the provider bucket. It downloads from the real image URLs, so use it with a live source, not the offline fixture.
- **Tests** use recorded payloads in `fixtures/`; add one per adapter. `fixtures/make-fixture.mjs` documents how the PawPlacer one was built.
- Not done yet: R2 image sink, Worker/KV sink (Phase 2), ShelterLuv adapter. See `docs/planning/pawplacer-api-listings-plan.md`.

## PawPlacer SDK adapter (`pawplacer-sdk`), recommended

`adapters/pawplacer-sdk.mjs` is the same adapter on PawPlacer's supported SDK 3.x (npm `pawplacer-sdk`) instead of the REST API v2. It produces the same normalized pets with the same ids (`pawplacer:<id>`), so slugs, profile URLs, cards and the spotlight do not change. Use it for PawPlacer: the REST adapter is kept for sites that haven't switched and is planned for retirement on our side. Nothing selects the SDK adapter by default. To switch a site, set `"adapter": "pawplacer-sdk"` on its `pawplacer` source.

Before switching a site, in this order:

1. **Run the parity check** with the site's key: `node tools/animal-sync/parity.mjs --config tools/animal-sync/animal-sync.config.json`. It runs both adapters on the live workspace and lists every difference. "Expected 3.0 differences" need no action (`youngest` is now `baby`; a spay status that was never recorded is no longer reported as "No"). Anything under "needs a decision" does.
2. **Show Temperaments, Good with and Bad with in the org's Pet form** (Settings > Forms > Pet form). 3.0 leaves a field out of every pet while the form hides it, and a new workspace hides these three. The adapter warns on every sync when they are hidden (`"strictForm": true` fails the sync instead), and parity.mjs reports it.
3. **Decide on adoption fees.** 3.0's `adoption_fee` is the fee PawPlacer shows adopters: the pet's own fee, or the fee from the org's fee rules when the pet has none (the REST API's `global_adoption_fee` is gone, so the two cannot be told apart). A pet with no fee of its own can gain a fee on the site. Accept that, set a fee on the pet, or leave fees off with `output.adoptionFee: false`.
4. **Install the package where the sync runs.** `npm install -D pawplacer-sdk` (Node 22.12 or newer; it has no dependencies). The adapter imports it on first use, so sites that stay on REST never need it. The carried `.github/workflows/animal-sync.yml` installs it (`npm ci --ignore-scripts`) before the sync only when the config selects this adapter; the site build installs packages already.
5. **The key does not change.** The `PAWPLACER_API_KEY` secret (a `ppk_live_` Read only key) works for both.

Other differences the adapter already handles: status keys are lowercase (`publicStatuses` accepts labels such as `"Hold"` or keys such as `"hold"`); Good with / Bad with use snake_case keys, mapped back to the camelCase keys the vocabulary uses (so `output.locale` translations still apply); photos can include videos, which are dropped; photos arrive as complete URLs (a relative path is used only when `imageBase` is set); `good_with_dogs`, `good_with_cats`, `good_with_children` and `housetrained` answers win over the deprecated list entries, with the lists used when an answer is Unknown; an age-only pet gets a fixed estimated birthday. `public-only` from the SDK is not used: it follows PawPlacer's own public statuses, which can differ from `publicStatuses` (Hold is not public in a default workspace).

Tests: `test/pawplacer-sdk.test.mjs` (fixtures only, no SDK install needed). Rebuild the fixture with `node fixtures/make-sdk-fixture.mjs`.

## Adoption fee

The PawPlacer adapter reads each pet's own **Adoption Fee** (Pet profile > Adoption Information; the API's `adoption_fee`) and writes it to the listings as `adoptionFeeLabel` (`"$475"`, `"$475.50"` when there are cents). `PetProfileSection` shows it as an "Adoption fee" row in the details grid; cards do not. A blank or zero fee shows nothing. The org-wide defaults in PawPlacer's Settings > Adoption Fees are not read (they are only starting values, not stored on the pet).

Visible by default. To leave it off a site, set either or both of:

- `"output": { "out": "...", "locale": "es" }` writes the vocabulary in Spanish: age, sex, size, coat length, temperament, and every Good with / Bad with / Special needs / Tags value ("Entrenado para la casa"). A value with no Spanish entry stays in English, so nothing disappears. Names, breeds, colors and descriptions are the rescue's own text and are not translated.
- `"output": { "out": "...", "adoptionFee": false }` in `animal-sync.config.json`: the fee never reaches the generated list.
- `<PetProfileSection showAdoptionFee={false} />`: the list keeps it, this page does not show it.

## Alias (alternative names)

The PawPlacer adapter reads each pet's **Alternative Names** (API `alternative_names`) into `alias` in the generated list. It is shown by default, in small muted type after the name, for example "Echo (Econo)". Keep one alias per dog (the nickname it goes by) in PawPlacer. To hide it, pass `showAlias={false}` to `AdoptablePetsSection` (or `PetCard` / `PetProfileSection`). Search matches it either way.

The adapter also reads each pet's **Coat length** (API `coat_length`: short, medium, long, wire, hairless, curly) into `coatLength` as a label ("Short coat", or "Hairless"); a pet with none gets no field. The card shows it as a chip and the profile as a "Coat" row. Petfinder requires a coat length for every dog, so a PawPlacer account that publishes there has it set on every pet.

The adapter also carries every PawPlacer **Good with** and **Bad with** value beyond dogs, kids and cats (Families, First-Time Owners, ...) as `goodWithOther` / `badWithOther`, plus **Special needs** and **Tags**, as comma-separated labels. Good with and Bad with values show on the card and the profile; Special needs and Tags on the profile only. An unknown value PawPlacer adds later is split into words and shown. **House trained** is not one of them: it is written as `isHouseTrained` (`core/compat.mjs`) and shown as its own Yes/No line on the card, profile and pet sheet; unknown shows nothing. Internal fields (adopter, microchip, vet, intake dates, notes, custom fields) are never written.
The pet's **Custom ID** (API `custom_id`, the rescue's own or PawPlacer's automated ID) is written as `customId` when set. No component shows it, but it is in the site's data file, which visitors can read, so it is not a place for private notes. A field marked internal in the Pet form is not read. The REST adapter reads it from a second list request with `X-Api-Version: 3.3.0`, because 2.1.0 returns it empty.

## Microchipped and Vaccinated

Neither PawPlacer API returns vaccination records, and `microchip_id` is internal-only (REST lists it as null, the SDK leaves it out, unless the key has "Read internal pet fields"). Two sources feed the flags, and **either one is enough**:

- **Chip number on file (Microchipped only, both adapters).** Set `"readInternalFields": true` on the pawplacer source. The adapter then reads each pet with `includeInternal` (SDK: `pets.get(id, { includeInternal: true })`; REST: `GET /api/pets/{id}?include_internal=true` with `X-Api-Version: 3.3.0`; every other listed value stays on 2.1.0) and treats a non-empty `microchip_id` as microchipped. This needs an API key created with **Read internal pet fields** (Settings > SDK/API; the permission is set when the key is created and cannot be added to an existing key). A key without it is answered `403 insufficient_scope`: the adapter warns once and carries on with the second source. The REST adapter does the same if the answer has no `microchip_id` field at all. Only "a chip is on file" is kept; the chip number, found location and surrender reason are dropped inside `fetch()` and never reach the output. Off by default, because it costs one extra read per pet.
- **The rescue's own flag.** Two **Yes/No fields on the Pet form** (Settings > Forms > Pet form > Health & Medical > Add field; keys `microchipped` and `vaccinated`; leave "Internal only" unchecked) or **tags** with the same names. This is the only source for Vaccinated, and the fallback for Microchipped when `readInternalFields` is off, on a read-only key, and for pets whose chip number was never entered.

`core/health.mjs` reads the field (REST: `custom_field_data.<key>`; SDK: the plain key; then the tag) and writes `microchipped: true` / `vaccinated: true` only when set. Blank or No shows nothing. The card output carries `isMicrochipped` / `isVaccinated`; the profile's Health line shows them, the adoptable card does not. Rename a tag or field per site with `healthFlags: { vaccinated: { tag: "Shots current" } }` in the source config. Vaccinated is the rescue's statement that the dog is current, so set it by hand when the shots are.

## Profile pages

Pass `profilePath="/adopt"` (any site path) to `AdoptablePetsSection` and each card links to `/adopt/<slug>`. Render that route with `PetProfileSection` (`findPetBySlug` in `src/lib/pet-profile.ts` looks the pet up), and list one prerender route per pet in the site's build config, the same way blog posts are listed:

```js
import pets from "./src/data/generated/animals.json" with { type: "json" };
export const PRERENDER_EXTRA_ROUTES = pets.map((pet) => `/adopt/${pet.slug}`);
```

A pet that leaves the feed simply stops being listed, so its old profile URL is not rebuilt.

## Spotlight ("The forgotten favorites")

`DogSpotlightSection` is a short curated row, not the full list. Add a `spotlight` block to the config and the same run writes it. Because it only sees normalized pets, **any source works** (PawPlacer, the hand-kept `manifest`, or a future adapter), and sources can be mixed.

```json
"spotlight": {
  "pick": "oldest",
  "count": 4,
  "pin": ["Echo"],
  "exclude": [],
  "link": "profile",
  "profilePath": "/adoptable-pets",
  "rescueId": "my-rescue",
  "rescueName": "My Rescue",
  "sources": { "pawplacer": { "publicStatuses": ["Available"], "species": ["dog"] } },
  "images": { "dir": "public/images/spotlight", "publicPrefix": "/images/spotlight" },
  "out": "src/data/generated/dog-spotlight.json"
}
```

| Key | Meaning |
|---|---|
| `pick` | `oldest` (longest listed first; undated entries sort last), `newest`, or `manual` (keep the order the sources give, so a hand-kept list stays as written) |
| `count` | How many to show. The section is a 4-across grid, so 4 is the usual maximum |
| `pin` / `exclude` | Ids (`pawplacer:<id>`) or names. Pinned animals come first, in the order given, if they are eligible; excluded ones never appear |
| `link` | The "Meet" button target. `profile` (default): the animal's own page on the rescue's site, `<profilePath>/<slug>` (same slug as the listings output; needs `profilePath` and the animal in the listings so the profile page exists). `page`: one site page for every animal (`sitePath`, for example `/adoptable-pets`). `provider`: the provider's page (the visitor leaves the site). `apply`: the provider's application form. Site links open in the same tab |
| `sources` | Per-source overrides merged over the top-level `sources` for the spotlight only, for example a wider `publicStatuses`. `useSources` limits which sources feed it |
| `images` | With `--mirror`, only the chosen photos are copied (first photo only), and photos no longer referenced are deleted. Keep this directory for spotlight photos only |

- **Manual entries**: put a `manifest` source in `sources` (or `spotlight.sources`) pointing at a JSON file of `{ id, name, image, breed, gender, birthDate, detailsUrl, postedAt }`, and use `pick: "manual"` for exactly-as-written order, or `pin` to force names to the front of an automatic pick. A manual-only spotlight needs no API key.
- **Safe builds**: run with `--soft` in the site's `build` script. With no key, or if the provider is down, the committed JSON stays and the build continues. An empty result never blanks the section.
- **A new provider** is still one adapter plus a config block; the spotlight picks it up with no extra code.

## Scheduled daily sync (GitHub Actions)

Every site carries the same `.github/workflows/animal-sync.yml` (source: `template/.github/workflows/animal-sync.yml`, carried with `sync-build-workflow.mjs`). The schedule runs only where the repository variable `ENABLE_ANIMAL_SYNC` is `true`; elsewhere the job is skipped before a runner starts, so it uses no minutes. To opt a site in:

1. Set the repository secret `PAWPLACER_API_KEY` (a Read only key).
2. Add `ENABLE_ANIMAL_SYNC` to the site in `internal-tools/scripts/repo-maintenance/workflow-switches.json`, then run `apply-workflow-switches.mjs`.

A manual run works whether or not the schedule is on. `schedule.mjs` lists the files to commit; with nothing to write (`output` / `spotlight`) the run ends with "inactive". When enabled, it runs once a day (09:17 UTC) and on manual dispatch: `cli.mjs --mirror` (no `--soft`, so a bad key or provider failure fails the run), then commits only the files the config writes (`output.out`, `images.dir`, `spotlight.out`, `spotlight.images.dir`) to the default branch as "Sync animals from PawPlacer". That push is what rebuilds the site on Cloudflare Pages, so an unchanged feed means no commit and no build. GitHub pauses scheduled workflows after 60 days without repository activity; a changed feed commits, which keeps it alive, and a manual run re-enables it.
