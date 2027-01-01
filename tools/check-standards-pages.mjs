// Governance check: standards-page-contract.md. Every pattern page under src/pages/standards
// (`*StandardPage.tsx` / `*PatternPage.tsx`) must carry the two blocks that keep the standards
// consistent: a "Snippet" section (<StandardSnippet code={...} />: import, component with its
// required props, one sample data entry) and the "Standard" rules card (`<ns>:standard.title`).
// Overview/workflow pages that do not document a pattern are not named that way and are not checked.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pagesDir = path.join(projectRoot, "src", "pages", "standards");

// A site scaffolded from the template has no src/pages/standards; nothing to check.
if (!fs.existsSync(pagesDir)) {
  console.log("check-standards-pages: no src/pages/standards directory — skipping.");
  process.exit(0);
}

const failures = [];
// "Localization" card (<StandardLocalization ns="..." />): required on the patterns that take text a visitor reads, and
// bilingual guidance never lives in the Usage rules list (standards-page-contract.md, "Localization card rules").
const localizationPages = new Set([
  "EventsNewsStandardPage.tsx", "PartnersStandardPage.tsx", "MissingStandardPage.tsx", "PromoModalStandardPage.tsx",
  "BlogStandardPage.tsx", "SuccessStoriesStandardPage.tsx", "TestimonialsStandardPage.tsx", "FaqStandardPage.tsx",
  "AdoptablePetsLocalStandardPage.tsx", "AdoptablePetsHybridStandardPage.tsx",
  "AdoptablePetsPawPlacerApiStandardPage.tsx", "AdoptablePetsPawPlacerSdkStandardPage.tsx",
  "CuratedLinksStandardPage.tsx", "SocialPostEmbedStandardPage.tsx", "ApplicationProcessStandardPage.tsx",
  "PageSearchStandardPage.tsx",
]);
const readLocale = (lang, ns) => {
  const file = path.join(projectRoot, "src", "locales", lang, `${ns}.json`);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
};
// "Requirements" card (<StandardFiles id="..." />): required on every pattern page, and every id must have a generated manifest.
const manifestPath = path.join(projectRoot, "src", "data", "generated", "pattern-files.json");
const manifests = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : {};
const pages = fs.readdirSync(pagesDir).filter((name) => /(StandardPage|PatternPage)\.tsx$/.test(name));

for (const name of pages) {
  const source = fs.readFileSync(path.join(pagesDir, name), "utf8");
  if (!/<StandardSnippet\b[^>]*\bcode=/.test(source)) failures.push(`${name}: missing the Snippet section (<StandardSnippet code={...} />)`);
  if (!/:standard\.title"/.test(source)) failures.push(`${name}: missing the Standard rules card (t("<ns>:standard.title"))`);
  const locNs = /<StandardLocalization\s+ns="([^"]+)"/.exec(source)?.[1];
  if (localizationPages.has(name) && !locNs) failures.push(`${name}: missing the Localization card (<StandardLocalization ns="..." />)`);
  const usageNs = /t\("([A-Za-z0-9]+):standard\.title"\)/.exec(source)?.[1];
  for (const lang of ["en", "es"]) {
    if (locNs) {
      const items = readLocale(lang, locNs)?.localization?.items;
      if (!Array.isArray(items) || !items.length) failures.push(`${name}: ${lang}/${locNs}.json has no localization.items`);
    }
    const rules = usageNs ? readLocale(lang, usageNs)?.standard?.items : null;
    if (Array.isArray(rules) && rules.some((r) => /bilingual|biling|locali[sz]/i.test(r)))
      failures.push(`${name}: ${lang}/${usageNs}.json standard.items mentions bilingual/localization; move it to localization.items`);
  }
  if (locNs) {
    const en = readLocale("en", locNs)?.localization?.items?.length;
    const es = readLocale("es", locNs)?.localization?.items?.length;
    if (en !== es) failures.push(`${name}: localization.items has ${en} English and ${es} Spanish rules`);
  }
  const filesId = /<StandardFiles\s+id="([^"]+)"/.exec(source)?.[1];
  if (!filesId) failures.push(`${name}: missing the Requirements card (<StandardFiles id="..." />)`);
  if (filesId && !manifests[filesId]) failures.push(`${name}: StandardFiles id "${filesId}" has no manifest (run npm run gen:pattern-files)`);
}

if (failures.length) {
  console.error(`check-standards-pages: ${failures.length} problem(s) in ${pages.length} standards pages\n- ${failures.join("\n- ")}`);
  console.error("See internal-tools/4leggedit-websites/docs/governance/standards-page-contract.md");
  process.exit(1);
}
console.log(`check-standards-pages: ${pages.length} standards pages OK`);
