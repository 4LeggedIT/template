/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/AdoptablePetsSection.tsx
 * Change it there, then sync it to every site.
 */
import { useEffect, useState } from "react";
import { Heart, MessageCircle, SearchX } from "lucide-react";
import AdoptAPetEmbed from "@/components/patterns/AdoptAPetEmbed";
import GetBuddyEmbed from "@/components/patterns/GetBuddyEmbed";
import PawPlacerEmbed from "@/components/patterns/PawPlacerEmbed";
import PetCard, { type PetCardItem, type PetCardLabels } from "@/components/patterns/PetCard";
import PetFilterBar, { type PetFilterBarLabels } from "@/components/patterns/PetFilterBar";
import PetfinderScrollerEmbed from "@/components/patterns/PetfinderScrollerEmbed";
import { parseYmdUtc, toExpiryMs } from "@/lib/pet-expiry";
import {
  emptyPetFilters,
  matchesPetFilters,
  sortPets,
  type PetFilterState,
  type PetSort,
} from "@/lib/pet-filters";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import ContentLink from "./ContentLink";

export type AdoptablePetLocalItem = PetCardItem;

export type AdoptablePetsSectionLabels = PetCardLabels & {
  noLocalListings?: string;
  noMatchingListings?: string;
  clearFilters?: string;
  filterBar?: PetFilterBarLabels;
  petfinderFeed?: string;
  adoptAPetFeed?: string;
  pawPlacerFeed?: string;
};

type AdoptablePetsSectionProps = {
  title?: string;
  description?: string;
  mode: "petfinder-embed" | "adoptapet-embed" | "getbuddy-embed" | "pawplacer-embed" | "local" | "hybrid";
  className?: string;
  localPets?: AdoptablePetLocalItem[];
  localSort?: "name_asc" | "urgency" | "none";
  localImageFit?: "cover" | "contain";
  /**
   * Adds a search box, filters and a sort menu above the local list. Off by default.
   * The bar stays hidden while the list has fewer than `minPets` pets (default 8): a short list needs no search.
   */
  localFilters?: boolean | { defaultSort?: PetSort; minPets?: number };
  /** Site path of the profile pages (for example "/adopt"); each pet with a `slug` then links to `<profilePath>/<slug>`. */
  profilePath?: string;
  headless?: boolean;
  petVariant?: "adoptable" | "placement";
  showExpiredListings?: boolean;
  defaultExpiryMonths?: number;
  labels?: AdoptablePetsSectionLabels;
  /** Passed to each local pet card's "Apply to adopt" link (see `usePetApplyModal`). Return false to follow the link. */
  onApply?: (pet: AdoptablePetLocalItem) => boolean | void;
  /** Shows each pet's alias in small type after its name, for example "Echo (Econo)". On by default; pass `false` to hide it. */
  showAlias?: boolean;
  petfinder?: {
    organizationIds: string[];
    title?: string;
    limit?: number;
    hideBreed?: boolean;
    petListTitle?: string;
    petfinderUrl?: string;
    adoptAPetUrl?: string;
    getbuddyUrl?: string;
    pawPlacerUrl?: string;
    rescueMeUrl?: string;
    rockyKanakaUrl?: string;
    labels?: {
      viewAllPrefix?: string;
      viewAllLink?: string;
      availableBadge?: string;
      viewOnLink?: string;
      listConjunction?: string;
    };
  };
  adoptAPet?: {
    title?: string;
    listingsUrl: string;
    shelterId?: string;
    scrollerWidth?: number;
    scrollerHeight?: number;
    iframeUrl?: string;
    iframeHeight?: number;
    showIframe?: boolean;
    petfinderUrl?: string;
    getbuddyUrl?: string;
    pawPlacerUrl?: string;
    rescueMeUrl?: string;
    rockyKanakaUrl?: string;
    labels?: {
      viewAllPrefix?: string;
      viewAllLink?: string;
      fallbackBadge?: string;
      viewOnLink?: string;
      listConjunction?: string;
    };
  };
  getBuddy?: {
    title?: string;
    organizationId: string;
    species?: string;
    embedUrl?: string;
    listingsUrl?: string;
    iframeHeight?: number;
    showIframe?: boolean;
    petfinderUrl?: string;
    adoptAPetUrl?: string;
    pawPlacerUrl?: string;
    rescueMeUrl?: string;
    rockyKanakaUrl?: string;
    labels?: {
      viewAllPrefix?: string;
      viewAllLink?: string;
      listConjunction?: string;
    };
  };
  pawPlacer?: {
    title?: string;
    organizationId: string;
    species?: string;
    limit?: number;
    sortBy?: string;
    sortDir?: "asc" | "desc";
    listingsUrl?: string;
    showEmbed?: boolean;
    petfinderUrl?: string;
    adoptAPetUrl?: string;
    getbuddyUrl?: string;
    rescueMeUrl?: string;
    rockyKanakaUrl?: string;
    labels?: {
      viewAllPrefix?: string;
      viewAllLink?: string;
      listConjunction?: string;
    };
  };
  /**
   * "Or view all pets on X, Y or Z." line for sources with no native cross-platform line (`mode="local"`): list
   * every other place the rescue's animals are listed. Only the URLs you pass appear, sorted by name.
   */
  externalRegistries?: {
    petfinderProfileUrl?: string;
    adoptAPetProfileUrl?: string;
    getBuddyProfileUrl?: string;
    pawPlacerProfileUrl?: string;
    rescueMeProfileUrl?: string;
    rockyKanakaProfileUrl?: string;
    /** Text before the list. Default "Or view all pets on". */
    label?: string;
    /** Joins the last two names. Default " or ". */
    listConjunction?: string;
  };
  ctas?: Array<{
    label: string;
    href: string;
    variant?: "default" | "secondary" | "outline";
    external?: boolean;
  }>;
  footerCta?: {
    label: string;
    href: string;
    variant?: "default" | "secondary" | "outline";
    external?: boolean;
  };
};

const urgencyRank = (urgency?: "low" | "high" | "critical") =>
  urgency === "critical" ? 0 : urgency === "high" ? 1 : 2;

const AdoptablePetsSection = ({
  title = "Adoptable Pets",
  description,
  mode,
  className,
  localPets = [],
  localSort = "name_asc",
  localImageFit = "contain",
  localFilters = false,
  profilePath,
  headless = false,
  petVariant = "adoptable",
  showExpiredListings = false,
  defaultExpiryMonths = 3,
  labels = {},
  onApply,
  showAlias = true,
  petfinder,
  adoptAPet,
  getBuddy,
  pawPlacer,
  externalRegistries,
  ctas = [],
  footerCta,
}: AdoptablePetsSectionProps) => {
  const {
    noLocalListings = "No local adoptable listings are posted right now.",
    noMatchingListings = "No pets match your search.",
    clearFilters = "Clear filters",
    filterBar: filterBarLabels,
    petfinderFeed = "Petfinder feed",
    adoptAPetFeed = "Adopt-a-Pet feed",
    pawPlacerFeed = "PawPlacer feed",
    ...petCardLabels
  } = labels;

  const registryLinks = [
    { name: "Petfinder", url: externalRegistries?.petfinderProfileUrl },
    { name: "Adopt-a-Pet", url: externalRegistries?.adoptAPetProfileUrl },
    { name: "GetBuddy", url: externalRegistries?.getBuddyProfileUrl },
    { name: "PawPlacer", url: externalRegistries?.pawPlacerProfileUrl },
    { name: "Rescue Me", url: externalRegistries?.rescueMeProfileUrl },
    { name: "Rocky Kanaka", url: externalRegistries?.rockyKanakaProfileUrl },
  ]
    .filter((platform): platform is { name: string; url: string } => Boolean(platform.url))
    .sort((a, b) => a.name.localeCompare(b.name));

  const showLocal = mode === "local" || mode === "hybrid";
  const showPetfinder = !headless && (mode === "petfinder-embed" || mode === "hybrid");
  const showAdoptAPet = !headless && (mode === "adoptapet-embed" || mode === "hybrid");
  const showGetBuddy = !headless && (mode === "getbuddy-embed" || mode === "hybrid");
  const showPawPlacer = !headless && (mode === "pawplacer-embed" || mode === "hybrid");

  const getBuddyEmbedUrl = (() => {
    if (!getBuddy) return null;
    if (getBuddy.embedUrl?.trim()) return getBuddy.embedUrl.trim();
    const orgId = getBuddy.organizationId?.trim();
    if (!orgId) return null;
    const baseUrl = `https://www.getbuddy.com/embed/${encodeURIComponent(orgId)}`;
    if (!getBuddy.species?.trim()) return baseUrl;
    const params = new URLSearchParams({ species: getBuddy.species.trim() });
    return `${baseUrl}?${params.toString()}`;
  })();

  const getBuddyListingsUrl = (() => {
    if (!getBuddy) return undefined;
    if (getBuddy.listingsUrl?.trim()) return getBuddy.listingsUrl.trim();
    const orgId = getBuddy.organizationId?.trim();
    if (!orgId) return undefined;
    return `https://www.getbuddy.com/adoption-center/${encodeURIComponent(orgId)}`;
  })();

  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    // Deliberately deferred to post-hydration: this page is statically
    // prerendered, so computing expiry from Date.now() during render would
    // compare the build-time snapshot against the client's real time at
    // view, desyncing server and client output.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
  }, []);
  // Until mounted, treat every listing as not-yet-expired so the first
  // render (server and client) always agrees — real expiry is applied
  // right after hydration.
  const nowMs = now ?? Number.NEGATIVE_INFINITY;

  const minPetsForFilters = typeof localFilters === "object" && typeof localFilters.minPets === "number" ? localFilters.minPets : 8;
  const filtersOn = showLocal && petVariant === "adoptable" && Boolean(localFilters) && localPets.length >= minPetsForFilters;
  const defaultSort: PetSort = typeof localFilters === "object" && localFilters.defaultSort ? localFilters.defaultSort : "name";
  const [filters, setFilters] = useState<PetFilterState>(() => emptyPetFilters(defaultSort));
  const [filtersReady, setFiltersReady] = useState(false);

  useEffect(() => {
    // Restored after hydration only, so the prerendered list is always the unfiltered one.
    if (!filtersOn) return;
    const params = new URLSearchParams(window.location.search);
    const list = (key: string) => params.get(key)?.split(",").filter(Boolean) ?? [];
    const sort = params.get("sort") as PetSort | null;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilters((current) => ({
      ...current,
      query: params.get("q") ?? "",
      status: list("status"),
      sex: list("sex"),
      size: list("size"),
      age: list("age") as PetFilterState["age"],
      goodWith: list("with") as PetFilterState["goodWith"],
      sort: sort && ["longest", "newest", "name", "youngest", "oldest"].includes(sort) ? sort : current.sort,
    }));
    setFiltersReady(true);
  }, [filtersOn]);

  useEffect(() => {
    if (!filtersOn || !filtersReady) return;
    const params = new URLSearchParams(window.location.search);
    const put = (key: string, value: string) => (value ? params.set(key, value) : params.delete(key));
    put("q", filters.query.trim());
    put("status", filters.status.join(","));
    put("sex", filters.sex.join(","));
    put("size", filters.size.join(","));
    put("age", filters.age.join(","));
    put("with", filters.goodWith.join(","));
    put("sort", filters.sort === defaultSort ? "" : filters.sort);
    const query = params.toString();
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
  }, [filters, filtersOn, filtersReady, defaultSort]);

  const processedLocalPets = (() => {
    const withExpiry = localPets.map((pet) => {
      const expiryMs = toExpiryMs(pet, defaultExpiryMonths);
      const isExpired = typeof expiryMs === "number" ? nowMs >= expiryMs : false;
      return { pet, isExpired };
    });

    const filtered = showExpiredListings
      ? withExpiry
      : withExpiry.filter((item) => !item.isExpired);

    if (localSort === "urgency") {
      return [...filtered].sort((a, b) => {
        const rankDiff = urgencyRank(a.pet.urgency) - urgencyRank(b.pet.urgency);
        if (rankDiff !== 0) return rankDiff;
        const aPosted = parseYmdUtc(a.pet.postedAt)?.getTime() ?? 0;
        const bPosted = parseYmdUtc(b.pet.postedAt)?.getTime() ?? 0;
        return bPosted - aPosted;
      });
    }
    if (localSort === "name_asc") {
      return [...filtered].sort((a, b) =>
        (a.pet.name ?? "").localeCompare(b.pet.name ?? "", undefined, { sensitivity: "base" }),
      );
    }
    return filtered;
  })();

  const visibleLocalPets = (() => {
    if (!filtersOn) return processedLocalPets;
    const today = new Date();
    const kept = processedLocalPets.filter(({ pet }) => matchesPetFilters(pet, filters, today));
    const order = new Map(sortPets(kept.map(({ pet }) => pet), filters.sort, today).map((pet, index) => [pet.id, index]));
    return [...kept].sort((a, b) => (order.get(a.pet.id) ?? 0) - (order.get(b.pet.id) ?? 0));
  })();

  const localGrid = showLocal ? (
    <div className="space-y-4">
      {/* Shown only once the page is interactive: without JavaScript a search box would do nothing. */}
      {filtersOn && filtersReady && processedLocalPets.length ? (
        <PetFilterBar
          pets={processedLocalPets.map(({ pet }) => pet)}
          state={filters}
          onChange={setFilters}
          shown={visibleLocalPets.length}
          labels={filterBarLabels}
        />
      ) : null}
      {visibleLocalPets.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleLocalPets.map(({ pet, isExpired }) => (
            <PetCard
              key={pet.id}
              pet={profilePath && pet.slug && !pet.profileHref ? { ...pet, profileHref: `${profilePath.replace(/\/+$/, "")}/${pet.slug}` } : pet}
              variant={petVariant}
              imageFit={localImageFit}
              imageHref={pet.imageSrc}
              isExpired={isExpired}
              defaultExpiryMonths={defaultExpiryMonths}
              labels={petCardLabels}
              onApply={onApply}
              showAlias={showAlias}
            />
          ))}
        </div>
      ) : processedLocalPets.length ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-8 text-center text-sm text-muted-foreground">
            <SearchX className="h-6 w-6" aria-hidden="true" />
            <p>{noMatchingListings}</p>
            <Button type="button" variant="outline" size="sm" onClick={() => setFilters(emptyPetFilters(filters.sort))}>
              {clearFilters}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-dashed">
          <CardContent className="py-6 text-sm text-muted-foreground">
            {noLocalListings}
          </CardContent>
        </Card>
      )}
    </div>
  ) : null;

  if (headless) {
    return <>{localGrid}</>;
  }

  return (
    <section className={cn("rounded-2xl border border-border bg-card/40 p-6", className)}>
      <div className="mb-6">
        {title ? <h3 className="text-xl font-semibold tracking-tight">{title}</h3> : null}
        {description ? <p className="mt-2 text-sm text-muted-foreground">{description}</p> : null}
      </div>

      {ctas.length ? (
        <div className="mb-6 flex flex-wrap gap-3">
          {ctas.map((cta) =>
            <Button key={`${cta.label}-${cta.href}`} asChild variant={cta.variant ?? "default"} size="sm">
              <ContentLink href={cta.href} external={Boolean(cta.external)}>
                {cta.label}
              </ContentLink>
            </Button>,
          )}
        </div>
      ) : null}

      <div className="space-y-6">
        {localGrid}

        {showPetfinder && petfinder ? (
          <div className="space-y-4">
            {mode === "hybrid" ? (
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-primary" />
                <h4 className="font-medium">{petfinderFeed}</h4>
              </div>
            ) : null}
            <PetfinderScrollerEmbed
              title={petfinder.title ?? ""}
              organizationIds={petfinder.organizationIds}
              limit={petfinder.limit}
              hideBreed={petfinder.hideBreed}
              petfinderUrl={petfinder.petfinderUrl}
              adoptAPetUrl={petfinder.adoptAPetUrl}
              getbuddyUrl={petfinder.getbuddyUrl}
              pawPlacerUrl={petfinder.pawPlacerUrl}
              rescueMeUrl={petfinder.rescueMeUrl}
              rockyKanakaUrl={petfinder.rockyKanakaUrl}
              petListTitle={petfinder.petListTitle}
              labels={petfinder.labels}
            />
          </div>
        ) : null}

        {showAdoptAPet && adoptAPet ? (
          <div className="space-y-4">
            {mode === "hybrid" ? (
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-primary" />
                <h4 className="font-medium">{adoptAPetFeed}</h4>
              </div>
            ) : null}
            <AdoptAPetEmbed
              title={adoptAPet.title ?? (mode === "hybrid" ? "Adopt-a-Pet Listings" : "")}
              listingsUrl={adoptAPet.listingsUrl}
              shelterId={adoptAPet.shelterId}
              scrollerWidth={adoptAPet.scrollerWidth}
              scrollerHeight={adoptAPet.scrollerHeight}
              iframeUrl={adoptAPet.iframeUrl}
              iframeHeight={adoptAPet.iframeHeight}
              showIframe={adoptAPet.showIframe}
              petfinderUrl={adoptAPet.petfinderUrl}
              getbuddyUrl={adoptAPet.getbuddyUrl}
              pawPlacerUrl={adoptAPet.pawPlacerUrl}
              rescueMeUrl={adoptAPet.rescueMeUrl}
              rockyKanakaUrl={adoptAPet.rockyKanakaUrl}
              labels={adoptAPet.labels}
            />
          </div>
        ) : null}

        {showGetBuddy && getBuddy && getBuddyEmbedUrl ? (
          <GetBuddyEmbed
            title={getBuddy.title ?? "GetBuddy Listings"}
            embedUrl={getBuddyEmbedUrl}
            listingsUrl={getBuddyListingsUrl}
            iframeHeight={getBuddy.iframeHeight}
            showIframe={getBuddy.showIframe}
            petfinderUrl={getBuddy.petfinderUrl}
            adoptAPetUrl={getBuddy.adoptAPetUrl}
            pawPlacerUrl={getBuddy.pawPlacerUrl}
            rescueMeUrl={getBuddy.rescueMeUrl}
            rockyKanakaUrl={getBuddy.rockyKanakaUrl}
            labels={getBuddy.labels}
          />
        ) : null}

        {showPawPlacer && pawPlacer ? (
          <div className="space-y-4">
            {mode === "hybrid" ? (
              <div className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-primary" />
                <h4 className="font-medium">{pawPlacerFeed}</h4>
              </div>
            ) : null}
            <PawPlacerEmbed
              title={pawPlacer.title ?? ""}
              organizationId={pawPlacer.organizationId}
              species={pawPlacer.species}
              limit={pawPlacer.limit}
              sortBy={pawPlacer.sortBy}
              sortDir={pawPlacer.sortDir}
              listingsUrl={pawPlacer.listingsUrl}
              showEmbed={pawPlacer.showEmbed}
              petfinderUrl={pawPlacer.petfinderUrl}
              adoptAPetUrl={pawPlacer.adoptAPetUrl}
              getbuddyUrl={pawPlacer.getbuddyUrl}
              rescueMeUrl={pawPlacer.rescueMeUrl}
              rockyKanakaUrl={pawPlacer.rockyKanakaUrl}
              labels={pawPlacer.labels}
            />
          </div>
        ) : null}

        {registryLinks.length ? (
          <p className="text-sm text-muted-foreground">
            {externalRegistries?.label ?? "Or view all pets on"}{" "}
            {registryLinks.map((platform, idx) => (
              <span key={platform.name}>
                <ContentLink href={platform.url} external className="underline underline-offset-4 hover:text-foreground">
                  {platform.name}
                </ContentLink>
                {idx < registryLinks.length - 2
                  ? ", "
                  : idx < registryLinks.length - 1
                    ? (externalRegistries?.listConjunction ?? " or ")
                    : ""}
              </span>
            ))}
            .
          </p>
        ) : null}
      </div>

      {footerCta ? (
        <div className="mt-8 flex justify-center">
          <Button asChild variant={footerCta.variant ?? "default"} size="lg">
            <ContentLink href={footerCta.href} external={Boolean(footerCta.external)}>
              <Heart className="mr-2 h-5 w-5" />
              {footerCta.label}
            </ContentLink>
          </Button>
        </div>
      ) : null}
    </section>
  );
};

export default AdoptablePetsSection;
