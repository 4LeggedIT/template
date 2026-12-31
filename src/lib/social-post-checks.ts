/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/lib/social-post-checks.ts
 * Change it there, then sync it to every site.
 */
// Live "is this post still there?" checks, one per platform. Each resolves a PostVerdict and only ever
// returns "gone" on a definite answer from the platform: a rate limit, a network error or an unexpected
// reply resolves "ok" (show it) and is not cached.
//
//  - Facebook: Meta's tokenless `oembed_post` answers HTTP 400 / code 100 for a deleted or non-public post.
//    Never use `oembed_video`: it succeeds for any URL. Facebook can also refuse to embed an existing post
//    (the "Unavailable... content owned by someone else" box); oEmbed cannot see that and the box is drawn
//    in a cross-origin iframe, so detectBlockedEmbed() recognises it by its fixed size.
//  - Instagram: Meta's tokenless `instagram_oembed` answers HTTP 400 with error_subcode 2207045 (media not
//    found) or 2207046 (private media; only public media can be embedded).
//  - YouTube: its oEmbed (CORS-enabled) answers 404 for a deleted video, 400 for an id that never existed and
//    401 for a private video or one whose owner disabled embedding.
//  - Vimeo: its oEmbed (CORS-enabled) answers 404 for a deleted video, an id that never existed or an unlisted
//    video linked without its hash; 403, or `domain_status_code: 403` in the reply, means the owner does not
//    allow this site to embed it. The request carries the unlisted hash when there is one.
//  - TikTok: its oEmbed answers 200 even for an invented video id, so it cannot be used as a check. The
//    player iframe reports a missing video itself (`onPlayerError`, code 1001), handled in SocialPostEmbed.
import { rememberVerdict, type PostVerdict, type SocialPost } from "@/lib/social-post";

const GRAPH = "https://graph.facebook.com/v26.0";
// Meta's limit tripped after roughly 90 calls in a few minutes from one IP, so Graph calls are serialised ~1.2 s apart.
let queue: Promise<unknown> = Promise.resolve();

type Graph = { status: number; ok: boolean; body: { html?: string; error?: { code?: number; error_subcode?: number } } };

async function graph(endpoint: string, url: string): Promise<Graph | null> {
  try {
    const res = await fetch(`${GRAPH}/${endpoint}?url=${encodeURIComponent(url)}&omitscript=true`);
    const body = await res.json().catch(() => ({}));
    return { status: res.status, ok: res.ok, body };
  } catch {
    return null;
  }
}

async function facebook(post: SocialPost): Promise<[PostVerdict, boolean]> {
  const r = await graph("oembed_post", post.url);
  if (r?.ok && r.body.html) return ["ok", true];
  if (r?.status === 400 && r.body.error?.code === 100) return ["gone", true];
  return ["ok", false];
}

async function instagram(post: SocialPost): Promise<[PostVerdict, boolean]> {
  const r = await graph("instagram_oembed", post.canonicalUrl);
  if (r?.ok && r.body.html) return ["ok", true];
  const sub = r?.body.error?.error_subcode;
  if (r?.status === 400 && (sub === 2207045 || sub === 2207046)) return ["gone", true];
  return ["ok", false];
}

async function youtube(post: SocialPost): Promise<[PostVerdict, boolean]> {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${post.id}`)}&format=json`);
    if (res.ok) return ["ok", true];
    if (res.status === 400 || res.status === 404) return ["gone", true];
    if (res.status === 401) return ["blocked", true];
  } catch { /* network error: not a verdict */ }
  return ["ok", false];
}

async function vimeo(post: SocialPost): Promise<[PostVerdict, boolean]> {
  const hash = new URL(post.canonicalUrl).searchParams.get("h");
  const page = `https://vimeo.com/${post.id}${hash ? `/${hash}` : ""}`;
  try {
    const res = await fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(page)}`);
    if (res.status === 404) return ["gone", true];
    if (res.status === 403) return ["blocked", true];
    if (res.ok) {
      const body = (await res.json().catch(() => ({}))) as { domain_status_code?: number };
      return [body.domain_status_code === 403 ? "blocked" : "ok", true];
    }
  } catch { /* network error: not a verdict */ }
  return ["ok", false];
}

/** Asks the platform whether the post still exists. Platforms with no usable live check resolve "ok". */
export function checkExists(post: SocialPost): Promise<PostVerdict> {
  if (post.platform === "tiktok") return Promise.resolve("ok");
  if (post.platform === "youtube" || post.platform === "vimeo") {
    return (post.platform === "youtube" ? youtube : vimeo)(post).then(([verdict, definite]) => {
      if (definite) rememberVerdict(post.url, verdict);
      return verdict;
    });
  }
  const run = queue.then(async (): Promise<PostVerdict> => {
    const [verdict, definite] = await (post.platform === "facebook" ? facebook(post) : instagram(post));
    if (definite) rememberVerdict(post.url, verdict);
    return verdict;
  });
  // The spacing delays the next call, never this answer.
  queue = run.then(() => new Promise((r) => setTimeout(r, 1200)));
  return run;
}

/** Facebook only. Resolves with the size the platform's own iframe inside `box` settles at (stable for ~1.5 s),
 * or null if no iframe appears or it never settles within ~15 s. */
export function measureEmbed(box: HTMLElement): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    let last = "";
    let stable = 0;
    let ticks = 0;
    const id = window.setInterval(() => {
      ticks += 1;
      const f = box.querySelector("iframe");
      const r = f?.getBoundingClientRect();
      const key = r ? `${Math.round(r.width)}x${Math.round(r.height)}` : "";
      if (key && key === last) stable += 1; else stable = 0;
      last = key;
      if (r && stable >= 3) {
        window.clearInterval(id);
        resolve({ width: Math.round(r.width), height: Math.round(r.height) });
      } else if (ticks > 30) {
        window.clearInterval(id);
        resolve(null);
      }
    }, 500);
  });
}

/** True when a measured Facebook embed is the fixed-size blocked-embed box (width 360-460 x height 200-250).
 * A genuine 16:9 landscape video embeds at the same size and would be dropped, so check a sample before
 * relying on this for landscape-heavy content. */
export const isBlockedEmbedSize = (size: { width: number; height: number } | null): boolean =>
  !!size && size.width >= 360 && size.width <= 460 && size.height >= 200 && size.height <= 250;

/** Facebook only: measureEmbed() + isBlockedEmbedSize(). */
export const detectBlockedEmbed = async (box: HTMLElement): Promise<boolean> => isBlockedEmbedSize(await measureEmbed(box));
