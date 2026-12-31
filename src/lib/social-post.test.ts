import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cachedVerdict, parseSocialPost, rememberVerdict } from "@/lib/social-post";
import { checkExists, detectBlockedEmbed } from "@/lib/social-post-checks";

const memoryStorage = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), clear: () => m.clear() };
};

describe("parseSocialPost", () => {
  it("parses Facebook posts, reels and videos", () => {
    expect(parseSocialPost("https://www.facebook.com/reel/1000000000000001")).toMatchObject({ platform: "facebook", isVideo: true });
    expect(parseSocialPost("https://www.facebook.com/permalink.php?story_fbid=pfbid0&id=1000000000000002")).toMatchObject({ platform: "facebook", isVideo: false });
    expect(parseSocialPost("https://web.facebook.com/page/videos/123")).toMatchObject({ platform: "facebook", isVideo: true });
  });

  it("parses Instagram posts and reels, with or without the account prefix, to the canonical form", () => {
    expect(parseSocialPost("https://www.instagram.com/examplerescue/p/AbC123xYz_9/")).toMatchObject({ platform: "instagram", id: "AbC123xYz_9", canonicalUrl: "https://www.instagram.com/p/AbC123xYz_9/", isVideo: false });
    expect(parseSocialPost("https://instagram.com/reel/XyZ987aBc_1")).toMatchObject({ id: "XyZ987aBc_1", canonicalUrl: "https://www.instagram.com/reel/XyZ987aBc_1/", isVideo: true });
    expect(parseSocialPost("https://www.instagram.com/p/AbC123xYz_9/?utm_source=ig_web_copy_link")?.id).toBe("AbC123xYz_9");
  });

  it("parses TikTok videos and photos", () => {
    expect(parseSocialPost("https://www.tiktok.com/@example.rescue/video/7000000000000000001")).toMatchObject({ platform: "tiktok", id: "7000000000000000001", canonicalUrl: "https://www.tiktok.com/player/v1/7000000000000000001", isVideo: true });
    expect(parseSocialPost("https://www.tiktok.com/@example.rescue/photo/7000000000000000001")).toMatchObject({ platform: "tiktok", isVideo: false });
  });

  it("parses YouTube watch, short-link, Shorts, embed and live URLs to the privacy-enhanced embed", () => {
    const embed = "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ";
    for (const url of [
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s",
      "https://m.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://youtu.be/dQw4w9WgXcQ?si=abc",
      "https://www.youtube.com/embed/dQw4w9WgXcQ",
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
      "https://www.youtube.com/live/dQw4w9WgXcQ",
    ]) expect(parseSocialPost(url), url).toMatchObject({ platform: "youtube", id: "dQw4w9WgXcQ", canonicalUrl: embed, isVideo: true, isShort: false });
    expect(parseSocialPost("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toMatchObject({ platform: "youtube", isShort: true });
  });

  it("parses Vimeo page, unlisted, channel, group and player URLs to the do-not-track player", () => {
    const player = "https://player.vimeo.com/video/76979871?dnt=1";
    for (const url of [
      "https://vimeo.com/76979871",
      "https://www.vimeo.com/76979871?share=copy",
      "https://vimeo.com/channels/staffpicks/76979871",
      "https://vimeo.com/groups/shortfilms/videos/76979871",
      "https://player.vimeo.com/video/76979871",
    ]) expect(parseSocialPost(url), url).toMatchObject({ platform: "vimeo", id: "76979871", canonicalUrl: player, isVideo: true });
    for (const url of ["https://vimeo.com/76979871/abc123def0", "https://player.vimeo.com/video/76979871?h=abc123def0"])
      expect(parseSocialPost(url)?.canonicalUrl, url).toBe("https://player.vimeo.com/video/76979871?h=abc123def0&dnt=1");
    expect(parseSocialPost("https://player.vimeo.com/video/76979871?h=a%26autoplay%3D1")?.canonicalUrl).toBe(player);
  });

  it("rejects what cannot be embedded", () => {
    for (const url of [
      "https://www.youtube.com/playlist?list=PL123",
      "https://www.youtube.com/@examplerescue",
      "https://www.youtube.com/watch?v=short",
      "https://youtu.be/",
      "https://www.instagram.com/stories/examplerescue/1000000000000000001?reel_id=1234567890",
      "https://www.instagram.com/examplerescue/",
      "https://vm.tiktok.com/ZMabc123/",
      "https://www.tiktok.com/@example.rescue",
      "https://vimeo.com/examplerescue",
      "https://vimeo.com/showcase/1234567",
      "https://vimeo.com/",
      "https://example.org/p/abc",
      "javascript:alert(1)",
      "not a url",
    ]) expect(parseSocialPost(url), url).toBeNull();
  });
});

describe("verdict cache", () => {
  beforeEach(() => vi.stubGlobal("localStorage", memoryStorage()));
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it("remembers a verdict for a day, then forgets it", () => {
    vi.useFakeTimers();
    rememberVerdict("https://www.facebook.com/reel/1", "blocked");
    expect(cachedVerdict("https://www.facebook.com/reel/1")).toBe("blocked");
    vi.advanceTimersByTime(25 * 60 * 60 * 1000);
    expect(cachedVerdict("https://www.facebook.com/reel/1")).toBeUndefined();
  });

  it("remembers a verdict and honours the seed list first", () => {
    const u = "https://www.instagram.com/p/abc/";
    expect(cachedVerdict(u)).toBeUndefined();
    rememberVerdict(u, "gone");
    expect(cachedVerdict(u)).toBe("gone");
    expect(cachedVerdict("https://x.test/", new Set(["https://x.test/"]))).toBe("gone");
  });
});

describe("checkExists", () => {
  beforeEach(() => { vi.stubGlobal("localStorage", memoryStorage()); vi.useFakeTimers(); });
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

  const reply = (status: number, body: unknown) => vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body });
  const run = async (url: string) => {
    const post = parseSocialPost(url)!;
    const p = checkExists(post);
    await vi.advanceTimersByTimeAsync(1500);
    return p;
  };

  it("Instagram: private (2207046) and not found (2207045) are gone, and cached", async () => {
    for (const sub of [2207046, 2207045]) {
      vi.stubGlobal("fetch", reply(400, { error: { code: 200, error_subcode: sub } }));
      const url = `https://www.instagram.com/p/gone${sub}/`;
      expect(await run(url)).toBe("gone");
      expect(cachedVerdict(url)).toBe("gone");
    }
  });

  it("Instagram: a rate limit or network error is never a verdict", async () => {
    vi.stubGlobal("fetch", reply(403, { error: { code: 4, is_transient: true } }));
    const url = "https://www.instagram.com/p/rate/";
    expect(await run(url)).toBe("ok");
    expect(cachedVerdict(url)).toBeUndefined();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await run(url)).toBe("ok");
  });

  it("Instagram: a successful oEmbed is ok and uses the canonical URL", async () => {
    const f = reply(200, { html: "<blockquote/>" });
    vi.stubGlobal("fetch", f);
    expect(await run("https://www.instagram.com/examplerescue/p/AbC123xYz_9/")).toBe("ok");
    expect(String(f.mock.calls[0][0])).toContain("instagram_oembed?url=https%3A%2F%2Fwww.instagram.com%2Fp%2FAbC123xYz_9%2F");
  });

  it("Facebook: 400 / code 100 is gone; anything else is ok", async () => {
    vi.stubGlobal("fetch", reply(400, { error: { code: 100 } }));
    expect(await run("https://www.facebook.com/reel/1")).toBe("gone");
    vi.stubGlobal("fetch", reply(400, { error: { code: 1 } }));
    expect(await run("https://www.facebook.com/reel/2")).toBe("ok");
  });

  it("YouTube: 404 and 400 are gone, 401 (private or embedding off) is blocked, anything else is ok; no queue delay", async () => {
    for (const [status, verdict] of [[404, "gone"], [400, "gone"], [401, "blocked"], [429, "ok"], [500, "ok"]] as const) {
      vi.stubGlobal("fetch", reply(status, {}));
      expect(await run(`https://www.youtube.com/watch?v=abcdefg${status}x`.slice(0, 43)), String(status)).toBe(verdict);
    }
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await run("https://youtu.be/dQw4w9WgXcQ")).toBe("ok");
    const f = reply(200, { title: "t" });
    vi.stubGlobal("fetch", f);
    expect(await run("https://youtu.be/dQw4w9WgXcQ")).toBe("ok");
    expect(String(f.mock.calls[0][0])).toContain("youtube.com/oembed?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DdQw4w9WgXcQ");
  });

  it("Vimeo: 404 is gone, 403 or a domain refusal is blocked, anything else is ok", async () => {
    const cases = [[404, {}, "gone"], [403, {}, "blocked"], [200, { domain_status_code: 403 }, "blocked"], [200, { video_id: 1 }, "ok"], [429, {}, "ok"], [500, {}, "ok"]] as const;
    for (const [i, [status, body, verdict]] of cases.entries()) {
      vi.stubGlobal("fetch", reply(status, body));
      expect(await run(`https://vimeo.com/10000000${i}`), `${status} ${i}`).toBe(verdict);
    }
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await run("https://vimeo.com/76979871")).toBe("ok");
    expect(cachedVerdict("https://vimeo.com/76979871")).toBeUndefined();
  });

  it("TikTok: makes no network call (its oEmbed answers 200 for any id)", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    expect(await run("https://www.tiktok.com/@a/video/123")).toBe("ok");
    expect(f).not.toHaveBeenCalled();
  });
});

describe("detectBlockedEmbed (Facebook)", () => {
  afterEach(() => vi.useRealTimers());

  it("recognises the 400x225 box, not other sizes, and gives up with no iframe", async () => {
    vi.useFakeTimers();
    const rect = (w: number, h: number) => ({ width: w, height: h }) as DOMRect;
    const box = document.createElement("div");
    const frame = document.createElement("iframe");
    box.appendChild(frame);
    const spy = vi.spyOn(frame, "getBoundingClientRect");

    spy.mockReturnValue(rect(400, 225));
    const blocked = detectBlockedEmbed(box);
    await vi.advanceTimersByTimeAsync(5000);
    await expect(blocked).resolves.toBe(true);

    spy.mockReturnValue(rect(400, 711));
    const fine = detectBlockedEmbed(box);
    await vi.advanceTimersByTimeAsync(5000);
    await expect(fine).resolves.toBe(false);

    const empty = detectBlockedEmbed(document.createElement("div"));
    await vi.advanceTimersByTimeAsync(20000);
    await expect(empty).resolves.toBe(false);
  });
});
