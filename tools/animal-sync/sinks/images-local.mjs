// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
import { mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { extname, join } from "node:path";

// A mirrored file is published as a static asset on the site's own origin, and its extension is what
// the host uses to pick the Content-Type it serves. So the extension must never be one the host would
// serve as a document or script (.svg, .html, .js, ...): a source photo URL ending that way would
// otherwise be published as active, same-origin content. Keep only a known raster image extension;
// anything else (or no extension) is served inert as .webp. The source is not re-encoded, so a .webp
// name may wrap non-webp bytes, which browsers still render as an <img> and never execute.
const RASTER_EXT = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif"]);
const safeImageExt = (url) => {
  const ext = extname(new URL(url).pathname).toLowerCase();
  return RASTER_EXT.has(ext) ? ext : ".webp";
};

/** Mirrors remote images into a local dir (no hotlinking). Rewrites pet.images to publicPrefix paths. */
export async function mirrorImages(pets, { dir, publicPrefix, fetchImpl = globalThis.fetch }) {
  await mkdir(dir, { recursive: true });
  const cache = new Map();
  const mirror = async (url) => {
    if (!/^https?:/.test(url)) return url;
    if (cache.has(url)) return cache.get(url);
    const res = await fetchImpl(url);
    if (!res.ok) throw new Error(`image ${res.status}: ${url}`);
    const buf = Buffer.from(await res.arrayBuffer());
    const file = createHash("sha1").update(buf).digest("hex").slice(0, 12) + safeImageExt(url);
    await writeFile(join(dir, file), buf);
    const p = `${publicPrefix}/${file}`; cache.set(url, p); return p;
  };
  return Promise.all(pets.map(async (p) => ({ ...p, images: await Promise.all(p.images.map(mirror)) })));
}

/** Deletes files in `dir` that no item references any more, so a dog that left the spotlight takes its photo with it. */
export async function pruneImages(dir, publicPrefix, referencedPaths) {
  const { readdir, rm } = await import("node:fs/promises");
  const keep = new Set(referencedPaths.filter((p) => typeof p === "string" && p.startsWith(`${publicPrefix}/`)).map((p) => p.slice(publicPrefix.length + 1)));
  for (const f of await readdir(dir).catch(() => [])) if (!keep.has(f)) await rm(join(dir, f), { force: true });
}
