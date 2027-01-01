// Client-side text search over a list that is already on the page. Matching
// ignores case and accents ("vacunacion" finds "vacunación"). A typed word
// matches the start of a word ("vacc" finds "vaccines", "cat" does not find
// "vaccination"), plurals find the singular, filler words ("how", "to", "para")
// are ignored, and every remaining word has to be in the same item.
import { useState } from "react";

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

const FILLER_WORDS = new Set(
  "a an and are can do does for how i in is it my of on or the to what when with you your".split(" ").concat(
    "al como con cuando de del el en es la las los mi para por que se su un una y".split(" "),
  ),
);

export const searchTerms = (query: string): string[] => {
  const words = fold(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const meaningful = words.filter((word) => !FILLER_WORDS.has(word));
  // A query made only of filler words is still searched, not treated as blank.
  return meaningful.length ? meaningful : words;
};

const LETTER = /[\p{L}\p{N}]/u;

/**
 * Where `term` is found in already-folded text, as [start, end] pairs. The term
 * as typed matches the start of any word. Its singular ("crates" to "crate",
 * "boxes" to "box") has to be the whole word, so "fees" does not find "feeding".
 */
const findTerm = (folded: string, term: string): [number, number][] => {
  const singulars: string[] = [];
  if (term.length > 3 && term.endsWith("s")) singulars.push(term.slice(0, -1));
  if (term.length > 4 && term.endsWith("es")) singulars.push(term.slice(0, -2));

  const found: [number, number][] = [];
  for (const form of [term, ...singulars]) {
    for (let at = folded.indexOf(form); at !== -1; at = folded.indexOf(form, at + 1)) {
      const end = at + form.length;
      const startsWord = at === 0 || !LETTER.test(folded[at - 1]);
      const endsWord = end === folded.length || !LETTER.test(folded[end]);
      if (startsWord && (form === term || endsWord)) found.push([at, end]);
    }
  }
  return found;
};

export const matchesAllTerms = (texts: (string | undefined)[], terms: string[]): boolean => {
  const haystack = fold(texts.filter(Boolean).join("\n"));
  return terms.every((term) => findTerm(haystack, term).length > 0);
};

/**
 * The items matching every term, best first. `getTexts` lists an item's title
 * first and its summary second: a word found in the title counts for most, then
 * one found in the summary, then anywhere else. Ties keep their original order.
 */
export const rankMatches = <T>(items: T[], getTexts: (item: T) => (string | undefined)[], terms: string[]): T[] => {
  if (!terms.length) return items;

  const scored = items.flatMap((item) => {
    const texts = getTexts(item);
    if (!matchesAllTerms(texts, terms)) return [];
    const [title, summary] = texts;
    const score = terms.reduce(
      (total, term) => total + (matchesAllTerms([title], [term]) ? 100 : matchesAllTerms([summary], [term]) ? 10 : 1),
      0,
    );
    return [{ item, score }];
  });

  return scored.sort((a, b) => b.score - a.score).map(({ item }) => item);
};

/** Splits `text` into runs, flagging the ones that match a search term. */
export const highlightRuns = (text: string, terms: string[]): { text: string; match: boolean }[] => {
  if (!terms.length) return [{ text, match: false }];

  // Folding can change a string's length, so keep each folded character's
  // position in the original text.
  let folded = "";
  const origin: number[] = [];
  let offset = 0;
  for (const char of text) {
    for (const foldedChar of fold(char)) {
      folded += foldedChar;
      for (let i = 0; i < foldedChar.length; i++) origin.push(offset);
    }
    offset += char.length;
  }
  origin.push(text.length);

  const marked = new Array<boolean>(text.length).fill(false);
  for (const [start, end] of terms.flatMap((term) => findTerm(folded, term))) {
    marked.fill(true, origin[start], origin[end]);
  }

  const runs: { text: string; match: boolean }[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = runs[runs.length - 1];
    if (last && last.match === marked[i]) last.text += text[i];
    else runs.push({ text: text[i], match: marked[i] });
  }
  return runs;
};

/**
 * Search state for a page. `getTexts` returns the strings an item is searched
 * by, in the visitor's language: title first, then summary. `matches` is ordered
 * best first. A blank query returns everything in its original order, so the
 * full list is what gets prerendered.
 */
export const useTextSearch = <T>(items: T[], getTexts: (item: T) => (string | undefined)[]) => {
  const [query, setQuery] = useState("");
  const terms = searchTerms(query);
  return {
    query,
    setQuery,
    terms,
    isSearching: terms.length > 0,
    matches: rankMatches(items, getTexts, terms),
  };
};
