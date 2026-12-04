// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// Stable, URL-safe profile slug: the pet's name plus the tail of its source id, so two dogs named "Bella"
// never collide and a slug does not change when the name is edited only in case or punctuation.
export function petSlug(name, sourceId) {
  const base = String(name ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const tail = String(sourceId ?? "").replace(/[^a-zA-Z0-9]/g, "").slice(-6).toLowerCase();
  return [base || "pet", tail].filter(Boolean).join("-");
}
