// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// PawPlacer compatibility, one rule for both adapters. API 3.2 added one Yes/No answer per standard question
// (good_with_dogs, good_with_cats, good_with_children, housetrained) and deprecated those entries in the Good with / Bad with
// lists. A true or false answer wins; with no answer (Unknown, field not on the form, or REST 2.1.0) the lists decide.
const STANDARD = new Set(["dogs", "kids", "cats", "houseTrained"]);

/**
 * @param {Iterable<string>} good camelCase Good with keys
 * @param {Iterable<string>} bad camelCase Bad with keys
 * @param {{dogs?: unknown, cats?: unknown, kids?: unknown, houseTrained?: unknown}} [answers]
 */
export function compatibility(good, bad, answers = {}) {
  const gw = new Set(good), bw = new Set(bad);
  const tri = (k) => (typeof answers[k] === "boolean" ? answers[k] : gw.has(k) ? true : bw.has(k) ? false : undefined);
  const other = (set) => [...set].filter((k) => !STANDARD.has(k));
  const houseTrained = tri("houseTrained");
  return {
    goodWith: { dogs: tri("dogs"), kids: tri("kids"), cats: tri("cats") },
    goodWithOther: other(gw),
    badWithOther: other(bw),
    ...(houseTrained !== undefined && { houseTrained }),
  };
}
