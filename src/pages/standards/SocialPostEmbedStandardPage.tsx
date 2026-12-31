import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import SocialPostEmbed, { SocialPostWarningProvider } from "@/components/patterns/SocialPostEmbed";
import StandardSnippet from "@/components/StandardSnippet";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import CollapsibleSection from "@/components/standards/CollapsibleSection";
import StandardFiles from "@/components/standards/StandardFiles";
import StandardLocalization from "@/components/standards/StandardLocalization";

// Public posts from one real rescue (Rovers Return Dog Rescue), used only as examples; swap for the site's own
// when copying this example. Each is an evergreen, non-graphic post that passes the live checks. The pattern drops
// any of them if it later goes away.
const EXAMPLES = [
  { key: "facebook", url: "https://www.facebook.com/Roversreturndogrescue/posts/pfbid032fZNmcmcYVGBhniaVwLWXTY88Xs6pVXShS3MPmmy6hf3offGa3MxXRLhtks1tERRl" },
  { key: "instagram", url: "https://www.instagram.com/roversreturndogrescue/p/DfxJmHmti3u/" },
  { key: "tiktok", url: "https://www.tiktok.com/@rovers.return2/video/7707420017977085197" },
  { key: "youtube", url: "https://www.youtube.com/watch?v=mK8wrjqIoBk" },
  { key: "warning", url: "https://www.youtube.com/watch?v=mK8wrjqIoBk", graphic: true },
] as const;

const snippetExample = `import { useCallback, useState } from "react";
import SocialPostEmbed, { SocialPostWarningProvider } from "@/components/patterns/SocialPostEmbed";

// Any public Facebook, Instagram, TikTok, YouTube or Vimeo post, photo, reel, video or Short URL.
const [shown, setShown] = useState(true);
const hide = useCallback(() => setShown(false), []); // keep this stable

{shown ? (
  <SocialPostEmbed
    url="https://www.instagram.com/roversreturndogrescue/p/DfxJmHmti3u/"
    linkLabel={t("viewOriginalPost")} // plain no-JS link under the embed; localize it
    onUnavailable={hide}              // post deleted, private, or the platform refuses to embed it
    knownGone={confirmedGoneUrls}     // optional ReadonlySet<string> seed list, no network call
    graphic                           // optional: cover this one post behind a content warning
  />
) : null}

// Content warning for many posts: wrap the app once (AppProviders); every SocialPostEmbed inherits it.
<SocialPostWarningProvider graphicPosts={graphicSocialPosts} labels={{ title: t("warning.title"), note: t("warning.note"), show: t("warning.show") }}>
  {children}
</SocialPostWarningProvider>

// In a JourneyTimeline stage: { label, description, embedUrl: "<any URL above>" }
// and <JourneyTimeline stages={...} embedLinkLabel={t("viewOriginalPost")} />`;

const Example = ({ url, title, linkLabel, dropped, graphic }: { url: string; title: string; linkLabel: string; dropped: string; graphic?: boolean }) => {
  const [gone, setGone] = useState(false);
  const onUnavailable = useCallback(() => setGone(true), []);
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {gone ? <p className="text-sm text-muted-foreground">{dropped}</p> : <SocialPostEmbed url={url} linkLabel={linkLabel} onUnavailable={onUnavailable} graphic={graphic} />}
    </div>
  );
};

const SocialPostEmbedStandardPage = () => {
  const { t } = useTranslation(["socialPostEmbed", "common"]);
  // The wording of the cover card is given once for the whole app; here it is scoped to this page.
  const warningLabels = useMemo(
    () => ({ title: t("socialPostEmbed:warning.title"), note: t("socialPostEmbed:warning.note"), show: t("socialPostEmbed:warning.show") }),
    [t],
  );

  return (
    <>
      <SEOHead
        title="Social Post Embed Pattern"
        canonicalPath="/standards/social-post-embed"
        description="Pattern for showing a public Facebook, Instagram, TikTok, YouTube or Vimeo post, reel or video, with live detection of deleted, private or un-embeddable posts."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("socialPostEmbed:hero.title")}
        description={t("socialPostEmbed:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("socialPostEmbed:breadcrumb") },
        ]}
      />

      <SocialPostWarningProvider labels={warningLabels}>
      <section className="container space-y-10 px-4 py-10">
        <p className="text-sm text-muted-foreground">{t("socialPostEmbed:example.disclosure")}</p>
        <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-3">
          {EXAMPLES.map((example) => (
            <Example
              key={example.key}
              url={example.url}
              title={t(`socialPostEmbed:example.${example.key}Title`)}
              linkLabel={t("socialPostEmbed:example.linkLabel")}
              dropped={t("socialPostEmbed:example.dropped")}
              graphic={"graphic" in example ? example.graphic : undefined}
            />
          ))}
        </div>

        <StandardSnippet code={snippetExample} />

        <StandardFiles id="social-post-embed" />

        <CollapsibleSection card title={t("socialPostEmbed:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            {(t("socialPostEmbed:standard.items", { returnObjects: true }) as string[]).map((item) => (
              <p key={item}>- {item}</p>
            ))}
          </div>
        </CollapsibleSection>

        <StandardLocalization ns="socialPostEmbed" />
      </section>
      </SocialPostWarningProvider>
    </>
  );
};

export default SocialPostEmbedStandardPage;
