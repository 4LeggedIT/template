// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// Hand-kept JSON list (the existing local-mode data) as just another source.
// Input rows are already close to PetCardItem / DogSpotlightItem: { id, name, species?, imageSrc | image, breed?,
// gender?, birthDate?, size?, detailsUrl?, postedAt?, ... }.
export const manifest = {
  name: "manifest",
  async fetch(cfg) { return cfg.fixture ?? JSON.parse(await (await import("node:fs/promises")).readFile(cfg.path, "utf8")); },
  normalize(rows) {
    return rows.map((r) => ({
      id: `manifest:${r.id}`, source: "manifest", sourceId: String(r.id),
      name: r.name, species: r.species ?? "dog", status: r.statusLabel ?? "Available",
      eligible: !!(r.imageSrc ?? r.image), ...(!(r.imageSrc ?? r.image) && { ineligibleReason: "no-image" }),
      images: r.imageSrc ?? r.image ? [r.imageSrc ?? r.image] : [], breed: [r.breed, r.secondaryBreed].filter(Boolean), color: [],
      ageCategory: undefined, sex: ["male", "female"].find((x) => x === String(r.gender ?? "").toLowerCase()),
      size: r.size, birthDate: r.birthDate, profileUrl: r.detailsUrl, description: r.description, temperament: [], goodWith: {},
      createdAt: r.postedAt,
    }));
  },
};
