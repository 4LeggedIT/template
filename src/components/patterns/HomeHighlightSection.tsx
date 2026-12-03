/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/HomeHighlightSection.tsx
 * Change it there, then sync it to every site.
 */
import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import ContentLink from "./ContentLink";

export const MAX_HOME_HIGHLIGHT_ITEMS = 3;

/**
 * Generic homepage-highlight shape, produced by a source module's own selector
 * (`getEventsNewsHighlightItems` in `EventsNewsSection.tsx`, `getBlogHighlightItems` in
 * `BlogSection.tsx`) rather than by this component itself — `HomeHighlightSection` only
 * renders the already-selected items. `sortMs` lets a page merge items from more than one
 * source module (e.g. events/news + blog) and re-sort the combined list newest-first before
 * slicing to `MAX_HOME_HIGHLIGHT_ITEMS`.
 */
export type HomeHighlightItem = {
  id: string;
  title: string;
  summary?: string;
  href?: string;
  imageSrc?: string;
  imageAlt?: string;
  badgeLabel: string;
  badgeIcon: ReactNode;
  sortMs: number;
};

export type HomeHighlightSectionLabels = {
  eyebrow?: string;
  ctaLabel?: string;
};

/**
 * A "see all" button rendered under the cards (e.g. "All news and events", "Read the blog").
 * The page decides which to pass, so a link to a section that has no content yet is simply omitted.
 */
export type HomeHighlightLink = {
  href: string;
  label: string;
};

type HomeHighlightSectionProps = {
  /**
   * Pre-selected via one or more source modules' `get*HighlightItems()` selectors — merge and
   * sort by `sortMs` (descending) before passing in if combining more than one source. An empty
   * array renders nothing (no empty-state card). Only the first `MAX_HOME_HIGHLIGHT_ITEMS` (3)
   * are rendered; pass an already-capped list if you need fewer.
   */
  items: HomeHighlightItem[];
  title?: string;
  description?: string;
  className?: string;
  labels?: HomeHighlightSectionLabels;
  /**
   * Optional buttons centered under the cards, linking to the site's News and/or Blog listing
   * pages. Pass only the ones whose section has published content; an empty or omitted list
   * renders no buttons. The first is the filled primary button, the rest are outlined.
   */
  links?: HomeHighlightLink[];
};

const FeaturedHighlightCard = ({
  item,
  eyebrow,
  ctaLabel,
}: {
  item: HomeHighlightItem;
  eyebrow: string;
  ctaLabel: string;
}) => (
  <Card className="overflow-hidden border-border/80">
    <div className={cn("grid gap-0", item.imageSrc ? "sm:grid-cols-[200px_1fr]" : undefined)}>
      {item.imageSrc ? (
        <img
          src={item.imageSrc}
          alt={item.imageAlt ?? item.title}
          className="h-40 w-full bg-muted object-contain sm:h-full sm:max-h-48"
        />
      ) : null}
      <div>
        <CardHeader>
          <div className="mb-2 inline-flex w-fit items-center gap-2 rounded-full border px-2.5 py-1 text-xs text-muted-foreground">
            {item.badgeIcon}
            <span>{eyebrow}</span>
            <span aria-hidden="true">&middot;</span>
            <span>{item.badgeLabel}</span>
          </div>
          <CardTitle className="text-xl">
            {item.href ? (
              <ContentLink href={item.href} external={false} className="hover:underline">
                {item.title}
              </ContentLink>
            ) : (
              item.title
            )}
          </CardTitle>
          {item.summary ? <CardDescription>{item.summary}</CardDescription> : null}
        </CardHeader>
        {item.href ? (
          <CardContent className="pt-0">
            <Button asChild variant="link" className="px-0">
              <ContentLink href={item.href} external={false} aria-label={`${ctaLabel}: ${item.title}`}>
                {ctaLabel}
              </ContentLink>
            </Button>
          </CardContent>
        ) : null}
      </div>
    </div>
  </Card>
);

const CompactHighlightCard = ({
  item,
  eyebrow,
  ctaLabel,
}: {
  item: HomeHighlightItem;
  eyebrow: string;
  ctaLabel: string;
}) => (
  <Card className="flex h-full flex-col overflow-hidden border-border/80">
    {item.imageSrc ? (
      <img
        src={item.imageSrc}
        alt={item.imageAlt ?? item.title}
        className="h-36 w-full bg-muted object-contain"
      />
    ) : null}
    <CardHeader className="flex-1">
      <div className="mb-2 inline-flex w-fit items-center gap-2 rounded-full border px-2.5 py-1 text-xs text-muted-foreground">
        {item.badgeIcon}
        <span>{eyebrow}</span>
        <span aria-hidden="true">&middot;</span>
        <span>{item.badgeLabel}</span>
      </div>
      <CardTitle className="text-base">
        {item.href ? (
          <ContentLink href={item.href} external={false} className="hover:underline">
            {item.title}
          </ContentLink>
        ) : (
          item.title
        )}
      </CardTitle>
      {item.summary ? <CardDescription className="line-clamp-3">{item.summary}</CardDescription> : null}
    </CardHeader>
    {item.href ? (
      <CardContent className="pt-0">
        <Button asChild variant="link" className="px-0">
          <ContentLink href={item.href} external={false} aria-label={`${ctaLabel}: ${item.title}`}>
            {ctaLabel}
          </ContentLink>
        </Button>
      </CardContent>
    ) : null}
  </Card>
);

const HomeHighlightSection = ({ items, title, description, className, labels = {}, links = [] }: HomeHighlightSectionProps) => {
  const { eyebrow = "Featured update", ctaLabel = "Read more" } = labels;
  const visibleItems = items.slice(0, MAX_HOME_HIGHLIGHT_ITEMS);

  if (visibleItems.length === 0) return null;

  return (
    <section className={cn("rounded-2xl border border-border bg-card/40 p-6", className)}>
      {title || description ? (
        <div className="mb-6">
          {title ? <h3 className="text-xl font-semibold tracking-tight">{title}</h3> : null}
          {description ? <p className="mt-2 text-sm text-muted-foreground">{description}</p> : null}
        </div>
      ) : null}

      {visibleItems.length === 1 ? (
        <FeaturedHighlightCard item={visibleItems[0]} eyebrow={eyebrow} ctaLabel={ctaLabel} />
      ) : (
        <div className={cn("grid gap-4 sm:grid-cols-2", visibleItems.length >= 3 ? "lg:grid-cols-3" : undefined)}>
          {visibleItems.map((item) => (
            <CompactHighlightCard key={item.id} item={item} eyebrow={eyebrow} ctaLabel={ctaLabel} />
          ))}
        </div>
      )}

      {links.length > 0 ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {links.map((link, index) => (
            <Button key={link.href} asChild size="lg" variant={index === 0 ? "default" : "outline"} className="rounded-full">
              <ContentLink href={link.href} external={false}>
                {link.label}
              </ContentLink>
            </Button>
          ))}
        </div>
      ) : null}
    </section>
  );
};

export default HomeHighlightSection;
