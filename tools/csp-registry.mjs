// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/csp-registry.mjs
// Change it there, then sync it to every site.
/**
 * Single source of truth for which third-party origins each shared pattern
 * component needs allowed in Content-Security-Policy. Consumed by
 * gen-csp-headers.mjs (build-time CSP generation) and check-csp-registry.mjs
 * (governance check that new patterns register their needs).
 *
 * Rule: any shared pattern in templates-sources/patterns/ that loads a
 * third-party <script src>, <iframe src>, fetch()/XHR call, or <img src>
 * MUST have an entry here in the same change. Plain <a href> links (maps,
 * calendar, share links) never need an entry — CSP doesn't restrict
 * top-level navigation.
 *
 * Plain JS (not .ts): this file is imported directly by plain-Node build
 * scripts (tools/build.mjs) that don't run through a TypeScript loader —
 * same reason tools/build.mjs itself reads src/config/site.ts as text
 * instead of importing it.
 */

// Always-on, independent of which patterns a site uses — fonts are loaded
// via a <link> in index.html, not from a pattern component.
//
// Cloudflare Web Analytics (static.cloudflareinsights.com/beacon.min.js +
// its cloudflareinsights.com/cdn-cgi/rum connect) is auto-injected by
// Cloudflare Pages itself at the CDN edge on every deploy — it's not
// referenced anywhere in our source, so no pattern-usage scan could ever
// find it. Confirmed live via the browser console
// after the first real CSP deploy.
export const cspBaseline = {
  fontSrc: ["https://fonts.gstatic.com"],
  styleSrc: ["https://fonts.googleapis.com"],
  scriptSrc: ["https://static.cloudflareinsights.com"],
  connectSrc: ["https://cloudflareinsights.com", "https://static.cloudflareinsights.com"],
};

// NOT needed: the site's own <StructuredData> component renders an inline
// <script type="application/ld+json"> block. That is a data block, not
// executable script, so script-src does not apply to it and it needs no hash
// or 'unsafe-inline'. Verified in Chrome 2026-12-05 against a built site's
// enforcing header (unhashed JSON-LD parsed with zero violations; a control
// inline JS script was blocked). The earlier per-route hashing was removed.

// media-src is NOT registered here: the fleet video host
// (https://media.4leggedit.com) is a fixed directive owned by
// gen-csp-headers.mjs FIXED_DIRECTIVES, since every video-rendering pattern
// takes a `src` from the site and the host is the same for all of them.
// A `mediaSrc` key is still accepted for any future pattern that loads
// media from somewhere else.

// Keyed by pattern component name — must match the .tsx filename (minus
// extension) in components/patterns/.
export const patternCspRequirements = {
  PetfinderScrollerEmbed: {
    // DEFAULT_SCRIPT_SRC / DEFAULT_API_BASE / DEFAULT_S3_URL in the component
    scriptSrc: ["https://www.petfinder.com"],
    connectSrc: ["https://psl.petfinder.com"],
    imgSrc: ["https://dbw3zep4prcju.cloudfront.net"],
  },
  RescueBinderPagesSection: { imgSrc: ["https://api.qrserver.com"] },
  AdoptableSlideshowSection: { imgSrc: ["https://api.qrserver.com"] },
  RescueBinder2UpSection: { imgSrc: ["https://api.qrserver.com"] },
  RescueBinderCoverSection: { imgSrc: ["https://api.qrserver.com"] },
  KennelCards2UpSection: { imgSrc: ["https://api.qrserver.com"] },
  KennelCardFlyerSection: { imgSrc: ["https://api.qrserver.com"] },
  PetSheet: { imgSrc: ["https://api.qrserver.com"] },
  BusinessCardGenericSection: { imgSrc: ["https://api.qrserver.com"] },
  PayPalHostedButton: {
    // HOSTED_BUTTONS_SDK_ORIGIN = paypal.com/sdk/js?components=hosted-buttons
    // — a different PayPal product/SDK from PayPalDonateButton's donate-sdk.js.
    scriptSrc: ["https://www.paypal.com", "https://www.paypalobjects.com"],
    imgSrc: ["https://www.paypalobjects.com"],
    connectSrc: ["https://www.paypal.com"],
    frameSrc: ["https://www.paypal.com"],
  },
  BusinessCardTeamSection: { imgSrc: ["https://api.qrserver.com"] },
  AdoptAPetEmbed: {
    // buildScrollerSrcDoc()'s injected <script>/<img> — rendered inside an
    // iframe via srcDoc, which inherits the parent document's CSP. The sha256
    // is of SETTINGS_SCRIPT (static inline script); AdoptAPetEmbed.test.tsx
    // fails if it drifts from the component.
    scriptSrc: ["https://images.adoptapet.com", "'sha256-6xWqCbQkmS360Qo2i531yAtDF22LJu5b7iox6IogIzI='"],
    imgSrc: ["https://images.adoptapet.com"],
    // st-portable-pet-list.js opens the listings as a searchtools.adoptapet.com
    // iframe (found blocked in the Chrome crawl, 2026-11-25).
    // The script requests http:// (the srcDoc document's protocol is
    // about:), and an http:// source also matches https:// URLs.
    frameSrc: ["http://searchtools.adoptapet.com", "https://searchtools.adoptapet.com"],
  },
  PawPlacerEmbed: {
    // PAWPLACER_SCRIPT_SRC, injected the same way Petfinder's bundle is
    scriptSrc: ["https://www.pawplacer.com"],
    // The embed script renders the listings widget as a www.pawplacer.com
    // iframe; found blocked under enforcement (template crawl 2026-11-25).
    frameSrc: ["https://www.pawplacer.com"],
  },
  AdoptablePetsSection: {
    // Builds the GetBuddy embed URL (www.getbuddy.com/embed/...) fed into a
    // child <GetBuddyEmbed>'s iframe — GetBuddyEmbed.tsx itself takes the
    // URL as a plain prop and hardcodes no domain of its own.
    frameSrc: ["https://www.getbuddy.com"],
  },
  FormEmbedModal: {
    // Provider-agnostic iframe — the two real providers in use fleet-wide today.
    // Never add accounts.google.com here: Google itself refuses to complete
    // sign-in inside a third-party iframe (an anti-phishing restriction, not a
    // CSP/cookie issue), so sign-in-gated Google Forms use requiresGoogleAccount
    // to bypass the iframe/modal entirely and open as a plain new-tab link instead.
    // www.zeffy.com: event ticketing, registrationUrl = zeffy.com/embed/ticketing/<slug>.
    // www.pawplacer.com: application forms, framed from /embed/component/<adopter|foster|volunteer>/<orgId>
    // (the full /adopter|foster|volunteer/<orgId> pages send frame-ancestors 'self' and cannot be framed).
    frameSrc: ["https://form.jotform.com", "https://docs.google.com", "https://www.zeffy.com", "https://www.pawplacer.com"],
  },
  SocialPostEmbed: {
    // Facebook: loadScript() -> connect.facebook.net/en_US/sdk.js (renders the .fb-post/.fb-video markup into an
    // iframe on www.facebook.com). Instagram: a plain iframe on www.instagram.com/p/<id>/embed/captioned/ (no
    // script; embed.js is not used because it fails to initialise after the Facebook SDK). TikTok: a plain iframe on
    // www.tiktok.com/player/v1/<id> (no script). YouTube: a plain iframe on
    // www.youtube-nocookie.com/embed/<id> (no script). lib/social-post-checks.ts (outside the patterns scan) calls
    // graph.facebook.com's tokenless oEmbed endpoints (oembed_post, instagram_oembed) with fetch(), and www.youtube.com/oembed for YouTube; TikTok has
    // no fetch. Vimeo: a plain iframe on player.vimeo.com/video/<id> (no script) and a vimeo.com/api/oembed.json fetch. Any pattern that renders <SocialPostEmbed> (e.g. JourneyTimeline via embedUrl) picks this up
    // through the composition scan.
    scriptSrc: ["https://connect.facebook.net"],
    connectSrc: ["https://graph.facebook.com", "https://www.youtube.com", "https://vimeo.com"],
    frameSrc: ["https://www.facebook.com", "https://web.facebook.com", "https://www.instagram.com", "https://www.tiktok.com", "https://www.youtube-nocookie.com", "https://player.vimeo.com"],
  },
  EventsNewsSection: {
    // getFacebookVideoEmbedSrc() -> facebook.com/plugins/video.php iframe
    frameSrc: ["https://www.facebook.com"],
  },
  PayPalDonateButton: {
    // DONATE_SDK_SRC = paypalobjects.com/donate/sdk/donate-sdk.js
    scriptSrc: ["https://www.paypalobjects.com"],
    imgSrc: ["https://www.paypalobjects.com"],
    connectSrc: ["https://www.paypal.com"],
    frameSrc: ["https://www.paypal.com"],
  },
  ZeffyDonateEmbed: {
    // ZEFFY_EMBED_SCRIPT_SRC, populates [data-zeffy-embed]; frameSrc covers
    // both the no-JS-safe fallback iframe and the script's own embedded form.
    scriptSrc: ["https://www.zeffy.com"],
    frameSrc: ["https://www.zeffy.com"],
  },
  GivebutterWidget: {
    // GIVEBUTTER_WIDGETS_ORIGIN: latest.umd.cjs registers <givebutter-widget>.
    // Observed on the live donate page, opening the donate modal:
    // widgets.givebutter.com (script + /ping/<acct> fetch), givebutter.com
    // (checkout iframe embed/c/<campaign> + "Powered by" logo). Payment-step
    // hosts (processor frames) are unverified: widen from the Report-Only
    // console if they show up.
    scriptSrc: ["https://widgets.givebutter.com"],
    frameSrc: ["https://givebutter.com"],
    connectSrc: ["https://givebutter.com", "https://widgets.givebutter.com"],
    imgSrc: ["https://givebutter.com"],
  },
};
