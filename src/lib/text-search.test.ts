import { describe, expect, it } from "vitest";
import { highlightRuns, matchesAllTerms, rankMatches, searchTerms } from "./text-search";

describe("text search", () => {
  it("ignores case and accents", () => {
    expect(matchesAllTerms(["Calendario de vacunación"], searchTerms("VACUNACION"))).toBe(true);
  });

  it("requires every word, in any field", () => {
    const texts = ["Crate training", "Give your dog a quiet place", undefined];
    expect(matchesAllTerms(texts, searchTerms("quiet crate"))).toBe(true);
    expect(matchesAllTerms(texts, searchTerms("crate rabies"))).toBe(false);
  });

  it("matches the start of a word, not the middle", () => {
    expect(matchesAllTerms(["Vaccination schedule"], searchTerms("cat"))).toBe(false);
    expect(matchesAllTerms(["Vaccination schedule"], searchTerms("vacc"))).toBe(true);
    expect(highlightRuns("Cat vaccination", searchTerms("cat")).filter((run) => run.match)).toHaveLength(1);
  });

  it("finds the singular from a plural", () => {
    expect(matchesAllTerms(["Crate training"], searchTerms("crates"))).toBe(true);
    expect(matchesAllTerms(["A litter box"], searchTerms("boxes"))).toBe(true);
    expect(matchesAllTerms(["Feeding schedule"], searchTerms("fees"))).toBe(false);
    expect(matchesAllTerms(["The adoption fee"], searchTerms("fees"))).toBe(true);
  });

  it("ignores filler words, unless that is all there is", () => {
    expect(searchTerms("How to crate train")).toEqual(["crate", "train"]);
    expect(searchTerms("calendario de la vacuna")).toEqual(["calendario", "vacuna"]);
    expect(searchTerms("how")).toEqual(["how"]);
  });

  it("orders by title, then summary, then the rest", () => {
    const items = [
      ["Daily care", "Food and water", "A crate helps"],
      ["First week", "Set up a crate", ""],
      ["Crate training", "A quiet place", ""],
    ];
    expect(rankMatches(items, (item) => item, searchTerms("crate")).map(([title]) => title)).toEqual([
      "Crate training",
      "First week",
      "Daily care",
    ]);
    expect(rankMatches(items, (item) => item, [])).toBe(items);
  });

  it("matches everything when the query is blank", () => {
    expect(matchesAllTerms(["Anything"], searchTerms("   "))).toBe(true);
  });

  it("highlights the original, accented text", () => {
    expect(highlightRuns("La vacunación anual", searchTerms("vacunacion"))).toEqual([
      { text: "La ", match: false },
      { text: "vacunación", match: true },
      { text: " anual", match: false },
    ]);
  });
});
