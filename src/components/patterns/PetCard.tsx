/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/PetCard.tsx
 * Change it there, then sync it to every site.
 */
import { useEffect, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, PawPrint } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ContentLink from "@/components/patterns/ContentLink";
import { resolvePetAgeLabel } from "@/lib/pet-age";
import { statusPillClass } from "@/lib/pet-status";
import { cn } from "@/lib/utils";
import { safeContentUrl } from "@/lib/safe-url";

export type PetCardItem = {
  id: string;
  /** URL-safe profile slug (animal-sync fills it); used with `profilePath` on the section. */
  slug?: string;
  species?: string;
  name?: string;
  alias?: string;
  imageSrc: string;
  images?: string[];
  imageAlt?: string;
  imageFit?: "cover" | "contain";
  breed?: string;
  secondaryBreed?: string;
  ageLabel?: string;
  ageLabelOverride?: string;
  birthDate?: string;
  ageAtReferenceMonths?: number;
  ageReferenceDate?: string;
  gender?: string;
  size?: string;
  color?: string;
  weightLabel?: string;
  /** Coat length as text, for example "Short coat". Shown as a chip on the card and in the profile details (Petfinder requires it for every dog). */
  coatLength?: string;
  /** Adoption fee as text, for example "$475". Shown on the profile page (PetProfileSection `showAdoptionFee`), not on the card. */
  adoptionFeeLabel?: string;
  /** The rescue's own ID for the pet (PawPlacer "Custom ID"). Data only: no component shows it. */
  customId?: string;
  summary?: string;
  description?: string;
  statusLabel?: string;
  featured?: boolean;
  locationLabel?: string;
  temperament?: string;
  goodWithDogs?: boolean;
  goodWithKids?: boolean;
  goodWithCats?: boolean;
  /** Comma-separated extra Good with / Bad with labels (House trained, Families, ...). Shown on the card and the profile. */
  goodWithOther?: string;
  badWithOther?: string;
  /** Comma-separated PawPlacer Special needs and Tags labels. Shown on the profile only. */
  specialNeeds?: string;
  tags?: string;
  urgency?: "low" | "high" | "critical";
  postedAt?: string;
  expiresAt?: string;
  isHouseTrained?: boolean;
  isSpayedNeutered?: boolean;
  isVaccinated?: boolean;
  isMicrochipped?: boolean;
  placementType?: "owner-surrender" | "shelter-transfer" | "stray-hold" | "courtesy-listing";
  inquiryMailto?: string;
  /** Adoption application for this pet (adoptable variant renders an "apply" button). */
  applyUrl?: string;
  shortDescription?: string;
  /** Link to this pet's own profile page; the adoptable card then shows "View profile". */
  profileHref?: string;
  /** Optional quiet link under the buttons (for example a sponsor page). Off unless set. */
  secondaryAction?: { label: string; href: string; external?: boolean };
};

export type PetCardLabels = {
  featured?: string;
  galleryPrev?: string;
  galleryNext?: string;
  descriptionSummary?: string;
  descriptionExpand?: string;
  descriptionCollapse?: string;
  goodWith?: string;
  badWith?: string;
  temperament?: string;
  goodWithDogs?: string;
  goodWithKids?: string;
  goodWithCats?: string;
  urgencyPrefix?: string;
  statusPrefix?: string;
  expiredLabel?: string;
  houseTrainedLabel?: string;
  spayNeuterLabel?: string;
  vaccinatedLabel?: string;
  microchippedLabel?: string;
  postedPrefix?: string;
  expiresPrefix?: string;
  defaultExpiryPrefix?: string;
  monthsLabel?: string;
  yesLabel?: string;
  noLabel?: string;
  applyLabel?: string;
  viewProfileLabel?: string;
  readFullBioLabel?: string;
};

type PetCardProps = {
  pet: PetCardItem;
  variant: "adoptable" | "placement";
  className?: string;
  imageHref?: string;
  imageFit?: "cover" | "contain";
  isExpired?: boolean;
  defaultExpiryMonths?: number;
  labels?: PetCardLabels;
  /**
   * Called on a plain left-click of "Apply to adopt". Return true (or nothing) to handle it
   * yourself (for example open a modal); return false to follow the link as usual.
   */
  onApply?: (pet: PetCardItem) => boolean | void;
  /** Shows the pet's alias (other name) in small type after the name, for example "Echo (Econo)". On by default; pass `false` to hide it. */
  showAlias?: boolean;
};

const toBooleanLabel = (label: string, value: boolean | undefined, yesLabel: string, noLabel: string) =>
  typeof value === "boolean" ? `${label}: ${value ? yesLabel : noLabel}` : null;

const urgencyBadgeClass = (urgency: "low" | "high" | "critical") =>
  urgency === "critical"
    ? "bg-destructive text-destructive-foreground"
    : urgency === "high"
      ? "bg-orange-500 text-white"
      : "bg-muted text-muted-foreground";

const hasHealthData = (pet: PetCardItem) =>
  typeof pet.isSpayedNeutered === "boolean" ||
  typeof pet.isVaccinated === "boolean" ||
  typeof pet.isMicrochipped === "boolean";

const PetCard = ({
  pet,
  variant,
  className,
  imageHref,
  imageFit = "contain",
  isExpired = false,
  defaultExpiryMonths = 3,
  labels = {},
  onApply,
  showAlias = true,
}: PetCardProps) => {
  const {
    featured: featuredLabel = "Featured",
    galleryPrev = "Prev",
    galleryNext = "Next",
    descriptionSummary = "About",
    descriptionExpand = "(expand)",
    descriptionCollapse = "(collapse)",
    goodWith: goodWithLabel = "Good with:",
    badWith: badWithLabel = "Bad with:",
    temperament: temperamentLabel = "Temperament:",
    goodWithDogs: goodWithDogsLabel = "Dogs",
    goodWithKids: goodWithKidsLabel = "Kids",
    goodWithCats: goodWithCatsLabel = "Cats",
    urgencyPrefix = "Urgency:",
    statusPrefix = "Status:",
    expiredLabel = "Expired",
    houseTrainedLabel = "House trained",
    spayNeuterLabel = "Spay/Neuter",
    vaccinatedLabel = "Vaccinated",
    microchippedLabel = "Microchipped",
    postedPrefix = "Posted:",
    expiresPrefix = "Expires:",
    defaultExpiryPrefix = "Default expiry:",
    monthsLabel = "months",
    yesLabel = "Yes",
    noLabel = "No",
    applyLabel = "Apply to adopt",
    viewProfileLabel = "View profile",
    readFullBioLabel = "Read full bio",
  } = labels;

  const ageLabel = resolvePetAgeLabel(pet);
  const aliasText = showAlias && pet.alias ? pet.alias : undefined;
  const aliasNode = aliasText ? <span className="ml-1 text-sm font-normal text-muted-foreground">({aliasText})</span> : null;
  const imageObjectFit = (pet.imageFit ?? imageFit) === "contain" ? "object-contain bg-muted" : "object-cover";
  const gallery = pet.images?.filter(Boolean).length ? (pet.images?.filter(Boolean) as string[]) : [pet.imageSrc];
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const activeImageSrc = gallery[Math.min(activeImageIndex, gallery.length - 1)] ?? pet.imageSrc;
  const hasGallery = gallery.length > 1;
  const safeActiveImageHref = imageHref ? safeContentUrl(activeImageSrc) : undefined;
  const safeImageHref = imageHref ? safeContentUrl(imageHref) : undefined;

  useEffect(() => {
    // Resets to the first photo when the pet identity or gallery changes; callers
    // aren't guaranteed to key this component by pet.id, so a key-remount can't be relied on.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveImageIndex(0);
  }, [pet.id, gallery.length]);

  const breedLine = [pet.breed, pet.secondaryBreed].filter(Boolean).join(" / ");
  const ageGenderLine = [ageLabel, pet.gender].filter(Boolean).join(" • ");

  const goodWithItems = [
    pet.goodWithDogs ? goodWithDogsLabel : null,
    pet.goodWithKids ? goodWithKidsLabel : null,
    pet.goodWithCats ? goodWithCatsLabel : null,
  ].filter(Boolean) as string[];
  const splitList = (list?: string) => (list ?? "").split(",").map((item) => item.trim()).filter(Boolean);
  goodWithItems.push(...splitList(pet.goodWithOther));
  // `false` is "bad with" (PawPlacer's bad_with); undefined is unknown and shows in neither row.
  const badWithItems = [
    pet.goodWithDogs === false ? goodWithDogsLabel : null,
    pet.goodWithKids === false ? goodWithKidsLabel : null,
    pet.goodWithCats === false ? goodWithCatsLabel : null,
  ].filter(Boolean) as string[];
  badWithItems.push(...splitList(pet.badWithOther));
  const temperamentItems = (pet.temperament ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => item.charAt(0).toUpperCase() + item.slice(1));
  const pillRows: Array<[string, string[]]> = [
    [temperamentLabel, temperamentItems],
    [goodWithLabel, goodWithItems],
    [badWithLabel, badWithItems],
  ];

  // Health facts (spayed/neutered, vaccinated, microchipped) belong on the pet's profile page; the adoptable card stays
  // to adoption basics. Placement cards (a pet listed for rescues to pull) have no profile page, so they keep the line.
  const showHealth = variant !== "adoptable";
  const healthLine = showHealth && hasHealthData(pet) ? (
    <ul className="space-y-0.5 text-xs text-muted-foreground">
      {[
        toBooleanLabel(spayNeuterLabel, pet.isSpayedNeutered, yesLabel, noLabel),
        toBooleanLabel(vaccinatedLabel, pet.isVaccinated, yesLabel, noLabel),
        toBooleanLabel(microchippedLabel, pet.isMicrochipped, yesLabel, noLabel),
      ]
        .filter(Boolean)
        .map((line) => (
          <li key={line}>{line}</li>
        ))}
    </ul>
  ) : null;

  // Behaviour, not health: shown on every card variant.
  const houseTrainedText = toBooleanLabel(houseTrainedLabel, pet.isHouseTrained, yesLabel, noLabel);
  const houseTrainedLine = houseTrainedText ? <p className="text-xs text-muted-foreground">{houseTrainedText}</p> : null;

  const descriptionBlock = pet.description ? (
    <details className="group rounded-lg border border-border px-3 py-2">
      <summary className="cursor-pointer list-none text-sm font-medium text-foreground">
        {descriptionSummary} {pet.name ?? "this pet"}
        <span className="ml-2 text-xs text-muted-foreground group-open:hidden">{descriptionExpand}</span>
        <span className="ml-2 hidden text-xs text-muted-foreground group-open:inline">{descriptionCollapse}</span>
      </summary>
      <div className="mt-2 space-y-2 text-sm text-muted-foreground">
        {pet.description
          .split("\n\n")
          .map((paragraph) => paragraph.trim())
          .filter(Boolean)
          .map((paragraph, index) => (
            <p key={`${pet.id}-p-${index}`}>{paragraph}</p>
          ))}
      </div>
    </details>
  ) : null;

  const navButtonClass =
    "absolute top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-background/85 text-foreground shadow-sm transition-opacity hover:bg-background focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100";
  const galleryNav = hasGallery ? (
    <>
      <button
        type="button"
        aria-label={galleryPrev}
        onClick={() => setActiveImageIndex((current) => (current - 1 + gallery.length) % gallery.length)}
        className={cn(navButtonClass, "left-2")}
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={galleryNext}
        onClick={() => setActiveImageIndex((current) => (current + 1) % gallery.length)}
        className={cn(navButtonClass, "right-2")}
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
      <span className="absolute bottom-2 right-2 z-10 rounded-full bg-background/85 px-2 py-0.5 text-[11px] font-medium text-foreground">
        {activeImageIndex + 1}/{gallery.length}
      </span>
    </>
  ) : null;

  const hasPlacementMeta = Boolean(
    pet.name ||
      pet.ageLabel ||
      pet.breed ||
      pet.locationLabel ||
      pet.urgency ||
      pet.statusLabel ||
      pet.gender ||
      pet.size ||
      pet.color ||
      pet.weightLabel ||
      pet.coatLength ||
      pet.temperament ||
      pet.postedAt ||
      pet.expiresAt ||
      typeof pet.isHouseTrained === "boolean" ||
      (showHealth && hasHealthData(pet)),
  );

  return (
    <Card className={cn("overflow-hidden border-border/80", variant === "adoptable" ? "flex h-full flex-col" : "", pet.featured ? "ring-1 ring-primary/30" : "", className)}>
      <CardContent className={cn("p-0", variant === "adoptable" ? "flex flex-1 flex-col space-y-0" : undefined)}>
        {variant === "adoptable" ? (
          <>
            <div className="group relative aspect-[4/3] w-full overflow-hidden bg-muted">
              {(pet.imageFit ?? imageFit) === "contain" ? (
                <img
                  src={activeImageSrc}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl"
                  loading="lazy"
                  decoding="async"
                />
              ) : null}
              {safeActiveImageHref ? (
                <a href={safeActiveImageHref} target="_blank" rel="noreferrer" className="relative block h-full w-full">
                  <img
                    src={activeImageSrc}
                    alt={pet.imageAlt ?? `Meet ${pet.name ?? "this pet"}`}
                    className={cn("h-full w-full", imageObjectFit)}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
              ) : (
                <img
                  src={activeImageSrc}
                  alt={pet.imageAlt ?? `Meet ${pet.name ?? "this pet"}`}
                  className={cn("relative h-full w-full", imageObjectFit)}
                  loading="lazy"
                  decoding="async"
                />
              )}
              {galleryNav}
              <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-2">
                {pet.featured ? (
                  <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground shadow-sm">
                    {featuredLabel}
                  </span>
                ) : null}
                {pet.urgency ? (
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium shadow-sm", urgencyBadgeClass(pet.urgency))}>
                    {pet.urgency}
                  </span>
                ) : null}
              </div>
              {pet.statusLabel ? (
                <span
                  className={cn(
                    "pointer-events-none absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-medium shadow-sm",
                    statusPillClass(pet.statusLabel),
                  )}
                >
                  {pet.statusLabel}
                </span>
              ) : null}
            </div>
            <div className="flex flex-1 flex-col gap-3 p-5">
              <div className="space-y-1.5">
                {pet.name ? <h5 className="text-xl font-semibold leading-tight text-foreground">{pet.name}{aliasNode}</h5> : null}
                {breedLine ? (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <PawPrint className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {breedLine}
                  </p>
                ) : null}
                {ageGenderLine ? (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {ageGenderLine}
                  </p>
                ) : null}
              </div>
              {(pet.color || pet.size || pet.weightLabel || pet.coatLength) ? (
                <div className="flex flex-wrap gap-1.5">
                  {[pet.size, pet.color, pet.weightLabel, pet.coatLength].filter(Boolean).map((chip) => (
                    <span key={chip} className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                      {chip}
                    </span>
                  ))}
                </div>
              ) : null}
              {pet.summary ? <p className="line-clamp-3 text-sm text-muted-foreground">{pet.summary}</p> : null}
              {pet.profileHref && pet.description && !pet.summary ? (
                <p className="line-clamp-3 text-sm text-muted-foreground">{pet.description.split("\n\n")[0]}</p>
              ) : null}
              {pet.profileHref && (pet.summary || pet.description) ? (
                <ContentLink href={pet.profileHref} className="w-fit text-sm font-medium text-primary hover:underline">
                  {readFullBioLabel}
                </ContentLink>
              ) : null}
              {healthLine}
              {houseTrainedLine}
              {pillRows.some(([, items]) => items.length) ? (
                <div className="space-y-1.5">
                  {pillRows.map(([label, items]) =>
                    items.length ? (
                      <div key={label} className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs text-muted-foreground">{label}</span>
                        {items.map((item) => (
                          <span key={item} className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : null,
                  )}
                </div>
              ) : null}
              {pet.profileHref ? null : descriptionBlock}
              {pet.expiresAt ? (
                <p className="text-[11px] text-muted-foreground">{expiresPrefix} {pet.expiresAt}</p>
              ) : null}
              {(pet.profileHref || pet.applyUrl || pet.secondaryAction) ? (
                <div className="mt-auto space-y-2 pt-2">
                  {(pet.profileHref || pet.applyUrl) ? (
                    <div className="flex gap-2">
                      {pet.profileHref ? (
                        <Button asChild size="sm" variant="outline" className="flex-1">
                          <ContentLink href={pet.profileHref}>{viewProfileLabel}</ContentLink>
                        </Button>
                      ) : null}
                      {pet.applyUrl ? (
                        <Button asChild size="sm" className="flex-1">
                          <ContentLink
                            href={pet.applyUrl}
                            external
                            onClick={(event) => {
                              if (!onApply || event.defaultPrevented || event.button !== 0) return;
                              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                              if (onApply(pet) !== false) event.preventDefault();
                            }}
                          >
                            {applyLabel}
                          </ContentLink>
                        </Button>
                      ) : null}
                    </div>
                  ) : null}
                  {pet.secondaryAction ? (
                    <ContentLink
                      href={pet.secondaryAction.href}
                      external={Boolean(pet.secondaryAction.external)}
                      className="block text-center text-sm font-medium text-primary hover:underline"
                    >
                      {pet.secondaryAction.label}
                    </ContentLink>
                  ) : null}
                </div>
              ) : null}
            </div>
          </>
        ) : (
          <>
            <div className="group relative">
              {hasGallery ? (
                <img
                  src={activeImageSrc}
                  alt={pet.imageAlt ?? pet.name ?? "Pet photo"}
                  loading="lazy"
                  decoding="async"
                  className={cn("h-40 w-full", imageObjectFit)}
                />
              ) : safeImageHref ? (
                <a href={safeImageHref} target="_blank" rel="noreferrer" className="block">
                  <img
                    src={activeImageSrc}
                    alt={pet.imageAlt ?? pet.name ?? "Pet photo"}
                    loading="lazy"
                    decoding="async"
                    className={cn("h-40 w-full", imageObjectFit)}
                  />
                </a>
              ) : (
                <img
                  src={activeImageSrc}
                  alt={pet.imageAlt ?? pet.name ?? "Pet photo"}
                  loading="lazy"
                  decoding="async"
                  className={cn("h-40 w-full", imageObjectFit)}
                />
              )}
              {galleryNav}
            </div>
            {hasPlacementMeta ? (
              <div className="space-y-1 p-3">
                {pet.name ? <p className="text-sm font-medium">{pet.name}{aliasNode}</p> : null}
                {(pet.urgency || pet.statusLabel || isExpired) ? (
                  <p className="text-xs text-muted-foreground">
                    {[
                      pet.urgency ? `${urgencyPrefix} ${pet.urgency}` : null,
                      pet.statusLabel ? `${statusPrefix} ${pet.statusLabel}` : null,
                      isExpired ? expiredLabel : null,
                    ]
                      .filter(Boolean)
                      .join(" • ")}
                  </p>
                ) : null}
                <p className="text-xs text-muted-foreground">
                  {[ageLabel, pet.breed, pet.secondaryBreed, pet.locationLabel].filter(Boolean).join(" • ")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {[pet.gender, pet.size, pet.color, pet.weightLabel, pet.coatLength].filter(Boolean).join(" • ")}
                </p>
                {healthLine}
                {houseTrainedLine}
                {pet.temperament ? <p className="line-clamp-2 text-xs text-muted-foreground">{pet.temperament}</p> : null}
                {(pet.postedAt || pet.expiresAt) ? (
                  <p className="text-[11px] text-muted-foreground">
                    {pet.postedAt ? `${postedPrefix} ${pet.postedAt}` : null}
                    {pet.postedAt && pet.expiresAt ? " • " : null}
                    {pet.expiresAt ? `${expiresPrefix} ${pet.expiresAt}` : null}
                    {!pet.expiresAt && pet.postedAt ? ` • ${defaultExpiryPrefix} +${defaultExpiryMonths} ${monthsLabel}` : null}
                  </p>
                ) : null}
                {descriptionBlock}
              </div>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default PetCard;
