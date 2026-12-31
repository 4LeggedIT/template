/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/lib/social-post.ts
 * Change it there, then sync it to every site.
 */
// Platform-neutral model of a public social post that a page can show as posted (Facebook, Instagram,
// TikTok, YouTube, Vimeo): URL parsing, the shared "should this item be dropped" verdict, and its 24 h cache.
// Per-platform live checks live in social-post-checks.ts; rendering lives in SocialPostEmbed.tsx.
//
// A verdict is one of:
//  - "ok"      show it (also the answer whenever a check was inconclusive: rate limit, network error)
//  - "gone"    deleted, private or never existed, as reported by the platform itself
//  - "blocked" the post exists but the platform refuses to embed it (Facebook's "Unavailable" box)
import { useSyncExternalStore } from "react";

export type SocialPlatform = "facebook" | "instagram" | "tiktok" | "youtube" | "vimeo";
export type PostVerdict = "ok" | "gone" | "blocked";

export type SocialPost = {
  platform: SocialPlatform;
  /** The URL exactly as written in the data file; also the cache and seed-list key. */
  url: string;
  /** Platform post id: the shortcode (Instagram), numeric id (TikTok, Vimeo) or 11-character video id (YouTube). Facebook posts need none. */
  id?: string;
  /** Instagram `/p/` and `/reel/` form without the account prefix, which Meta's endpoints expect. */
  canonicalUrl: string;
  /** A video-type post (Facebook reels and videos render the video plugin). */
  isVideo: boolean;
  /** YouTube Shorts: shown in a portrait frame instead of 16:9. */
  isShort?: boolean;
};

/**
 * Returns the post for a public post, reel or video URL, or null for anything that cannot be embedded:
 * Instagram stories and profiles, TikTok short links (`vm.tiktok.com`, which must be resolved to the long
 * form first), YouTube playlists, channels and bare `youtube.com` pages (only a single video embeds), Vimeo profiles and showcases, non-http(s) strings and every other host.
 */
export function parseSocialPost(url: string): SocialPost | null {
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const host = u.hostname.replace(/^(www|web|m)\./, "");
  const path = u.pathname;

  if (host === "facebook.com" || host === "fb.watch") {
    return { platform: "facebook", url, canonicalUrl: url, isVideo: /\/reel\/|\/videos\//.test(path) };
  }
  if (host === "instagram.com") {
    // `/p/ID`, `/reel/ID`, `/tv/ID`, optionally behind an account segment (`/username/p/ID`).
    const m = path.match(/^\/(?:[A-Za-z0-9._]+\/)?(p|reel|tv)\/([A-Za-z0-9_-]+)\/?$/);
    if (!m) return null;
    const kind = m[1] === "p" ? "p" : "reel";
    return { platform: "instagram", url, id: m[2], canonicalUrl: `https://www.instagram.com/${kind}/${m[2]}/`, isVideo: kind === "reel" };
  }
  if (host === "tiktok.com") {
    const m = path.match(/^\/@[A-Za-z0-9._-]+\/(video|photo)\/(\d+)\/?$/);
    if (!m) return null;
    return { platform: "tiktok", url, id: m[2], canonicalUrl: `https://www.tiktok.com/player/v1/${m[2]}`, isVideo: m[1] === "video" };
  }
  if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "youtu.be") {
    // `youtu.be/ID`, `/watch?v=ID`, `/shorts/ID`, `/embed/ID`, `/live/ID`. Ids are exactly 11 characters.
    const m = host === "youtu.be" ? path.match(/^\/([A-Za-z0-9_-]{11})\/?$/) : path.match(/^\/(?:shorts|embed|live)\/([A-Za-z0-9_-]{11})\/?$/);
    const id = m?.[1] ?? (host !== "youtu.be" && path === "/watch" && /^[A-Za-z0-9_-]{11}$/.test(u.searchParams.get("v") ?? "") ? u.searchParams.get("v") : null);
    if (!id) return null;
    return { platform: "youtube", url, id, canonicalUrl: `https://www.youtube-nocookie.com/embed/${id}`, isVideo: true, isShort: /^\/shorts\//.test(path) };
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    // `/ID`, `/ID/HASH` (unlisted), `/channels/x/ID`, `/groups/x/videos/ID`; player: `/video/ID?h=HASH`.
    const m = host === "player.vimeo.com"
      ? path.match(/^\/video\/(\d+)\/?$/)
      : path.match(/^\/(?:channels\/[\w-]+\/|groups\/[\w-]+\/videos\/)?(\d+)(?:\/([A-Za-z0-9]+))?\/?$/);
    if (!m) return null;
    const hash = host === "player.vimeo.com" ? u.searchParams.get("h") : m[2];
    const h = hash && /^[A-Za-z0-9]+$/.test(hash) ? hash : "";
    // `dnt=1`: Vimeo's do-not-track, no session cookies.
    return { platform: "vimeo", url, id: m[1], canonicalUrl: `https://player.vimeo.com/video/${m[1]}?${h ? `h=${h}&` : ""}dnt=1`, isVideo: true };
  }
  return null;
}

const KEY = "social-post-verdicts-v1";
const TTL_MS = 24 * 60 * 60 * 1000;
type Store = Record<string, { v: PostVerdict; t: number }>;

const read = (): Store => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Store; } catch { return {}; }
};
const write = (s: Store) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable */ } };

/** `knownGone`: optional site-owned seed list of URLs already confirmed unavailable. */
export function cachedVerdict(url: string, knownGone?: ReadonlySet<string>): PostVerdict | undefined {
  if (knownGone?.has(url)) return "gone";
  const hit = read()[url];
  return hit && Date.now() - hit.t < TTL_MS ? hit.v : undefined;
}

export function rememberVerdict(url: string, v: PostVerdict) {
  const s = read();
  s[url] = { v, t: Date.now() };
  write(s);
}

const noopSubscribe = () => () => undefined;

/** Verdict already known without any network call (seed list or a cached verdict from the last day).
 * The server snapshot is undefined so prerendered HTML and the first client render agree. */
export function useCachedSocialVerdict(url: string | undefined, knownGone?: ReadonlySet<string>): PostVerdict | undefined {
  return useSyncExternalStore(noopSubscribe, () => (url ? cachedVerdict(url, knownGone) : undefined), () => undefined);
}
