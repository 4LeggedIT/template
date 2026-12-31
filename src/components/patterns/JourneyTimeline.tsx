/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/JourneyTimeline.tsx
 * Change it there, then sync it to every site.
 */
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useCallback, useState } from "react";
import SocialPostEmbed from "@/components/patterns/SocialPostEmbed";
import { parseSocialPost, useCachedSocialVerdict } from "@/lib/social-post";
import ContentLink from "./ContentLink";

export type JourneyTimelineStage = {
  label: string;
  date?: string;
  description: string;
  imageSrc?: string;
  imageAlt?: string;
  /** When set, renders a native <video> (poster={imageSrc}) instead of a plain image. */
  videoSrc?: string;
  /** Optional credit links rendered below the description — e.g. partner rescues named in the
   * stage's own text (`description` is plain text, so it can't carry inline links itself). */
  partnerLinks?: { label: string; href: string }[];
  /** Optional "read more" links to related content — e.g. the news post or blog entry that
   * announced what this stage describes. Distinct from `partnerLinks`, which credits outside
   * organizations named in the stage's text: these are follow-the-story actions, so an internal
   * href (starting with "/") renders as a client-side <Link> rather than a new tab. */
  relatedLinks?: { label: string; href: string }[];
  /** Original public Facebook, Instagram, TikTok, YouTube or Vimeo post; when set the stage shows the post instead of the stored copy, and the whole stage is dropped if the post is gone or the platform refuses to embed it (see lib/social-post-checks.ts). A URL that cannot be embedded (an Instagram story, a TikTok short link) is ignored and the stored copy is shown. */
  embedUrl?: string;
};


export type JourneyTimelineOrder = "oldest" | "newest";

/** Localized text of the sort toggle. Passing it is what turns the toggle on. */
export type JourneyTimelineSortLabels = {
  /** Accessible name of the two-button group, e.g. "Sort the journey". */
  group: string;
  oldest: string;
  newest: string;
};

type JourneyTimelineProps = {
  stages: JourneyTimelineStage[];
  className?: string;
  /** Site-owned seed list of `embedUrl`s already confirmed deleted; those stages are dropped without any
   * live check. Optional: without it every stage is still verified live (see lib/social-post-checks.ts). */
  knownUnavailableEmbeds?: ReadonlySet<string>;
  /** Localized text of the link under an embedded post; defaults to the English "View original post". */
  embedLinkLabel?: string;
  /** Stage order. `stages` is written oldest first; `"newest"` shows it reversed. Omit it and the timeline keeps its
   * own state (starting at `defaultOrder`); pass it, with `onOrderChange`, to share one order across several timelines. */
  order?: JourneyTimelineOrder;
  defaultOrder?: JourneyTimelineOrder;
  onOrderChange?: (order: JourneyTimelineOrder) => void;
  /** When set, a "Oldest first / Newest first" toggle shows above the list (only with two or more stages). */
  sortLabels?: JourneyTimelineSortLabels;
};

const JourneyTimeline = ({
  stages,
  className,
  knownUnavailableEmbeds,
  embedLinkLabel,
  order,
  defaultOrder = "oldest",
  onOrderChange,
  sortLabels,
}: JourneyTimelineProps) => {
  const [ownOrder, setOwnOrder] = useState<JourneyTimelineOrder>(defaultOrder);
  if (!stages.length) return null;

  const current = order ?? ownOrder;
  const change = (next: JourneyTimelineOrder) => {
    setOwnOrder(next);
    onOrderChange?.(next);
  };
  // Keyed by the stage's position in the written (oldest-first) array, so flipping the order moves the
  // existing embeds instead of remounting and reloading each one.
  const entries = stages.map((stage, index) => ({ stage, index }));
  if (current === "newest") entries.reverse();

  return (
    <>
      {sortLabels && stages.length > 1 ? <JourneyOrderToggle order={current} onOrderChange={change} labels={sortLabels} /> : null}
      <ol className={cn("relative space-y-8 border-l border-border pl-8", className)}>
        {entries.map(({ stage, index }) => (
          <Stage key={`${stage.label}-${index}`} stage={stage} knownUnavailableEmbeds={knownUnavailableEmbeds} embedLinkLabel={embedLinkLabel} />
        ))}
      </ol>
    </>
  );
};

/** The "Oldest first / Newest first" switch on its own, for a page that shares one `order` across several timelines
 * and wants a single toggle in a fixed place (see `order` on JourneyTimeline). */
export const JourneyOrderToggle = ({ order, onOrderChange, labels, className }: { order: JourneyTimelineOrder; onOrderChange: (order: JourneyTimelineOrder) => void; labels: JourneyTimelineSortLabels; className?: string }) => (
  <div role="group" aria-label={labels.group} className={cn("mb-6 inline-flex rounded-full border border-border bg-card p-0.5 text-sm", className)}>
    {(["oldest", "newest"] as const).map((value) => (
      <button
        key={value}
        type="button"
        aria-pressed={order === value}
        onClick={() => onOrderChange(value)}
        className={cn(
          "rounded-full px-3 py-1 font-medium transition-colors",
          order === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
        )}
      >
        {labels[value]}
      </button>
    ))}
  </div>
);

const Stage = ({ stage, knownUnavailableEmbeds, embedLinkLabel }: { stage: JourneyTimelineStage; knownUnavailableEmbeds?: ReadonlySet<string>; embedLinkLabel?: string }) => {
  const [dropped, setDropped] = useState(false);
  const drop = useCallback(() => setDropped(true), []);
  const embeddable = stage.embedUrl && parseSocialPost(stage.embedUrl) ? stage.embedUrl : undefined;
  const known = useCachedSocialVerdict(embeddable, knownUnavailableEmbeds);
  const pointer = Boolean(embeddable);
  if (dropped || (known && known !== "ok")) return null;
  return (
        <li className="relative">
          <span className="absolute -left-[calc(2rem+5px)] top-1 flex h-[10px] w-[10px] items-center justify-center rounded-full bg-primary ring-4 ring-background" />
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3 className="text-lg font-semibold tracking-tight">{stage.label}</h3>
            {stage.date ? <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{stage.date}</span> : null}
          </div>
          {pointer ? <SocialPostEmbed url={embeddable!} linkLabel={embedLinkLabel} onUnavailable={drop} knownGone={knownUnavailableEmbeds} /> : <p className="mt-2 text-sm text-muted-foreground">{stage.description}</p>}
          {!pointer && stage.partnerLinks?.length ? (
            <p className="mt-2 flex flex-wrap gap-x-1.5 gap-y-1 text-sm text-muted-foreground">
              {stage.partnerLinks.map((partner, partnerIndex) => (
                <span key={partner.href}>
                  <ContentLink
                    href={partner.href}
                    external
                    className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
                  >
                    {partner.label}
                  </ContentLink>
                  {partnerIndex < stage.partnerLinks!.length - 1 ? "," : ""}
                </span>
              ))}
            </p>
          ) : null}
          {!pointer && stage.relatedLinks?.length ? (
            <ul className="mt-3 space-y-1">
              {stage.relatedLinks.map((related) => {
                const linkClassName = "inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline";
                return (
                  <li key={related.href}>
                    <ContentLink href={related.href} className={linkClassName}>
                      {related.label}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </ContentLink>
                  </li>
                );
              })}
            </ul>
          ) : null}
          {pointer ? null : stage.videoSrc ? (
            <figure className="mt-4 flex justify-center overflow-hidden rounded-2xl border border-border bg-card sm:max-w-sm">
              <video
                controls
                playsInline
                preload="metadata"
                poster={stage.imageSrc}
                className="block max-h-[420px] w-auto max-w-full"
              >
                <source src={stage.videoSrc} type="video/mp4" />
              </video>
            </figure>
          ) : stage.imageSrc ? (
            <figure className="mt-4 overflow-hidden rounded-2xl border border-border bg-card sm:max-w-sm">
              <img
                src={stage.imageSrc}
                alt={stage.imageAlt ?? stage.label}
                loading="lazy"
                className="block h-auto w-full"
              />
            </figure>
          ) : null}
        </li>
  );
};

export default JourneyTimeline;
