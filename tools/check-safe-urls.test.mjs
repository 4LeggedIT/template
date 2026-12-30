// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/check-safe-urls.test.mjs
// Change it there, then sync it to every site.
//
// Unit tests for the safe-url governance scanner. Run with:
//   node --test tools/
import test from "node:test";
import assert from "node:assert/strict";
import { scanSource } from "./check-safe-urls.mjs";

// Does the scanner flag the href in this one-line pattern component?
const flags = (expr) => scanSource(`export const X = () => <a href={${expr}}>x</a>;`).length > 0;

test("plain safe forms are not flagged", () => {
  assert.equal(flags('"/about"'), false); // string literal
  assert.equal(flags("`${basePath}/${slug}`"), false); // literal text anchors the placeholders (documented-safe)
  assert.equal(flags("safeContentUrl(pet.url)"), false); // direct validated call
});

test("unconstrained values are flagged", () => {
  assert.equal(flags("pet.url"), true); // bare identifier
  assert.equal(flags("`${x}`"), true); // single bare placeholder
});

test("Finding 3: a placeholder-only template literal is flagged (no literal text anchors the scheme)", () => {
  // `${scheme}${rest}` with scheme='javascript:' is as dangerous as a bare value.
  assert.equal(flags("`${scheme}${rest}`"), true);
  assert.equal(flags("`${a}${b}${c}`"), true);
});

test("an identifier assigned from safeContentUrl() is treated as safe", () => {
  const src = `const href = safeContentUrl(pet.url);\nexport const X = () => <a href={href}>x</a>;`;
  assert.equal(scanSource(src).length, 0);
});

test("a // safe-url-ok: annotation suppresses the flag", () => {
  const src = `// safe-url-ok: trusted site-chrome constant\nexport const X = () => <a href={pet.url}>x</a>;`;
  assert.equal(scanSource(src).length, 0);
});
