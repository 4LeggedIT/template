/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/PetProfileSection.tsx
 * Change it there, then sync it to every site.
 */
import { useEffect, useState } from "react";
import { ArrowLeft, Calendar, Check, CircleDollarSign, Home, Link2, Mail, Palette, PawPrint, Ruler, Scale, Scissors } from "lucide-react";
import { Button } from "@/components/ui/button";
import ContentLink from "@/components/patterns/ContentLink";
import type { PetCardItem } from "@/components/patterns/PetCard";
import { resolvePetAgeLabel } from "@/lib/pet-age";
import { petParagraphs } from "@/lib/pet-profile";
import { statusPillClass } from "@/lib/pet-status";
import { cn } from "@/lib/utils";

export type PetProfileLabels = {
  back?: string;
  age?: string;
  sex?: string;
  size?: string;
  weight?: string;
  coat?: string;
  adoptionFee?: string;
  color?: string;
  about?: string;
  goodWith?: string;
  badWith?: string;
  specialNeeds?: string;
  tags?: string;
  temperament?: string;
  kids?: string;
  dogs?: string;
  cats?: string;
  health?: string;
  houseTrained?: string;
  spayNeuter?: string;
  vaccinated?: string;
  microchipped?: string;
  yes?: string;
  no?: string;
  apply?: string;
  share?: string;
  copyLink?: string;
  linkCopied?: string;
  email?: string;
  /** Share email subject (no `emailTo`). Use {name}. */
  emailSubject?: string;
  /** Button text when the email goes to the organization (`emailTo`). Use {name}. */
  emailInquiry?: string;
  /** Inquiry subject. Use {name}; the breed and sex are appended in parentheses when known. */
  emailInquirySubject?: string;
  /** Inquiry body. Use {name} and {details} (the Name/Breed/Age/Sex lines). */
  emailInquiryBody?: string;
  /** Share body. Use {name}, {details} and {url}. */
  emailShareBody?: string;
  nameLabel?: string;
  breedLabel?: string;
  photoOf?: string;
};

/** A second button beside "Apply to adopt": a link (`href`, same-site path or full address) or a handler (`onClick`). The site decides what it is. */
export type PetProfileSecondaryAction = { label: string } & ({ href: string; onClick?: never } | { onClick: () => void; href?: never });

type PetProfileSectionProps = {
  pet: PetCardItem;
  backHref: string;
  className?: string;
  /** Address the Email button writes to (the organization's contact email). Without it the button opens a blank "to". */
  emailTo?: string;
  labels?: PetProfileLabels;
  /** Shows the pet's adoption fee (`adoptionFeeLabel`) in the details grid. Default true; pass false to leave it off this site. */
  showAdoptionFee?: boolean;
  /** Shows the pet's alias (other name) in small type after the name. On by default; pass `false` to hide it. */
  showAlias?: boolean;
  /** Called on a plain left-click of the apply button. Return false to follow the link as usual; otherwise the click is handled (for example a modal opens). */
  onApply?: (pet: PetCardItem) => boolean | void;
  /** Optional outline button beside "Apply to adopt" (its own row on narrow screens). The pattern does not decide what it is: pass a link (`href`) or a handler (`onClick`). Off unless set. Not the same as a pet's `secondaryAction`, which is the quiet link on its card. */
  secondaryAction?: PetProfileSecondaryAction;
};

const PetProfileSection = ({ pet, backHref, className, emailTo, labels = {}, onApply, secondaryAction, showAdoptionFee = true, showAlias = true }: PetProfileSectionProps) => {
  const {
    back = "Back to all pets",
    age: ageLabelText = "Age",
    sex: sexLabelText = "Sex",
    size: sizeLabelText = "Size",
    weight: weightLabelText = "Weight",
    coat: coatLabelText = "Coat",
    adoptionFee: adoptionFeeLabelText = "Adoption fee",
    color: colorLabelText = "Color",
    about = "About",
    goodWith = "Good with",
    badWith = "Bad with",
    specialNeeds = "Special needs",
    tags = "Tags",
    temperament: temperamentLabel = "Temperament",
    kids = "Kids",
    dogs = "Dogs",
    cats = "Cats",
    health = "Health",
    houseTrained = "House trained",
    spayNeuter = "Spayed or neutered",
    vaccinated = "Vaccinated",
    microchipped = "Microchipped",
    yes = "Yes",
    no = "No",
    apply = "Apply to adopt",
    share = "Share",
    copyLink = "Copy link",
    linkCopied = "Link copied",
    email = "Email",
    emailSubject = "Meet {name}",
    emailInquiry = "Ask about {name}",
    emailInquirySubject = "Question about {name}",
    emailInquiryBody = "Hello,\n\nI'm interested in adopting {name} and would like to know more about the adoption process.\n\n{details}\n\nMy name:\nMy phone number:\n\nThank you!",
    emailShareBody = "I found {name} and thought of you!\n\n{details}\n\n{url}",
    nameLabel: nameLabelText = "Name",
    breedLabel: breedLabelText = "Breed",
    photoOf = "Photo {n} of {total}",
  } = labels;

  const gallery = pet.images?.filter(Boolean).length ? (pet.images.filter(Boolean) as string[]) : [pet.imageSrc];
  const [active, setActive] = useState(0);
  const [pageUrl, setPageUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // The address is only known in the browser, so the share links are filled in after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPageUrl(window.location.href);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActive(0);
  }, [pet.id]);

  const name = pet.name ?? "";
  const breed = [pet.breed, pet.secondaryBreed].filter(Boolean).join(" / ");
  const currentImage = gallery[Math.min(active, gallery.length - 1)] ?? pet.imageSrc;
  const fit = pet.imageFit ?? "contain";
  const stats = [
    { icon: Calendar, label: ageLabelText, value: resolvePetAgeLabel(pet) },
    { icon: PawPrint, label: sexLabelText, value: pet.gender },
    { icon: Ruler, label: sizeLabelText, value: pet.size },
    { icon: Scale, label: weightLabelText, value: pet.weightLabel },
    { icon: Scissors, label: coatLabelText, value: pet.coatLength },
    { icon: CircleDollarSign, label: adoptionFeeLabelText, value: showAdoptionFee ? pet.adoptionFeeLabel : undefined },
    { icon: Palette, label: colorLabelText, value: pet.color },
    { icon: Home, label: houseTrained, value: typeof pet.isHouseTrained === "boolean" ? (pet.isHouseTrained ? yes : no) : undefined },
  ].filter((stat): stat is typeof stat & { value: string } => Boolean(stat.value));
  const goodWithItems = [
    pet.goodWithKids ? kids : null,
    pet.goodWithDogs ? dogs : null,
    pet.goodWithCats ? cats : null,
  ].filter(Boolean) as string[];
  const splitList = (list?: string) => (list ?? "").split(",").map((item) => item.trim()).filter(Boolean);
  goodWithItems.push(...splitList(pet.goodWithOther));
  // `false` is PawPlacer's "bad with" (the sync leaves an unknown as undefined).
  const badWithItems = [
    pet.goodWithKids === false ? kids : null,
    pet.goodWithDogs === false ? dogs : null,
    pet.goodWithCats === false ? cats : null,
  ].filter(Boolean) as string[];
  badWithItems.push(...splitList(pet.badWithOther));
  const temperamentItems = (pet.temperament ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => item.charAt(0).toUpperCase() + item.slice(1));
  const pillRows: Array<[string, string[]]> = [
    [temperamentLabel, temperamentItems],
    [goodWith, goodWithItems],
    [badWith, badWithItems],
    [specialNeeds, splitList(pet.specialNeeds)],
    [tags, splitList(pet.tags)],
  ];
  const healthItems = [
    [spayNeuter, pet.isSpayedNeutered],
    [vaccinated, pet.isVaccinated],
    [microchipped, pet.isMicrochipped],
  ].filter((entry): entry is [string, boolean] => typeof entry[1] === "boolean");
  const paragraphs = petParagraphs(pet.description ?? pet.summary);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  // Email text comes from the pet's own data. With `emailTo` it is an inquiry to the organization (no link: they
  // know their own page); without it, a share email whose body carries the link for the friend.
  const fill = (template: string, extra: Record<string, string> = {}) =>
    Object.entries({ name, details: detailLines, ...extra }).reduce((text, [key, value]) => text.split(`{${key}}`).join(value), template);
  const detailLines = [
    [nameLabelText, name],
    [breedLabelText, breed],
    [ageLabelText, resolvePetAgeLabel(pet)],
    [sexLabelText, pet.gender],
  ]
    .filter((entry): entry is [string, string] => Boolean(entry[1]))
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");
  const subjectDetail = [breed, pet.gender].filter(Boolean).join(", ");
  const subject = emailTo
    ? `${fill(emailInquirySubject)}${subjectDetail ? ` (${subjectDetail})` : ""}`
    : fill(emailSubject);
  const emailBody = emailTo ? fill(emailInquiryBody) : pageUrl ? fill(emailShareBody, { url: pageUrl }) : "";
  const mailto = `mailto:${emailTo ? encodeURIComponent(emailTo).replace(/%40/g, "@") : ""}?subject=${encodeURIComponent(subject)}${
    emailBody ? `&body=${encodeURIComponent(emailBody.replace(/\n/g, "\r\n"))}` : ""
  }`;

  return (
    <article className={cn("space-y-6", className)}>
      <ContentLink href={backHref} className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {back}
      </ContentLink>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-muted">
            {fit === "contain" ? (
              <img src={currentImage} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl" />
            ) : null}
            <img
              src={currentImage}
              alt={pet.imageAlt ?? `Meet ${name || "this pet"}`}
              className={cn("relative h-full w-full", fit === "contain" ? "object-contain" : "object-cover")}
            />
            {pet.statusLabel ? (
              <span className={cn("absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-medium shadow-sm", statusPillClass(pet.statusLabel))}>
                {pet.statusLabel}
              </span>
            ) : null}
          </div>
          {gallery.length > 1 ? (
            <ul className="flex flex-wrap gap-2">
              {gallery.map((src, index) => (
                <li key={src}>
                  <button
                    type="button"
                    onClick={() => setActive(index)}
                    aria-label={photoOf.replace("{n}", String(index + 1)).replace("{total}", String(gallery.length))}
                    aria-current={index === active}
                    className={cn(
                      "h-16 w-16 overflow-hidden rounded-lg border-2 bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      index === active ? "border-primary" : "border-transparent opacity-80 hover:opacity-100",
                    )}
                  >
                    <img src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" className="h-full w-full object-contain" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h1 className="text-3xl font-semibold tracking-tight">{name}{showAlias && pet.alias ? <span className="ml-2 text-lg font-normal text-muted-foreground">({pet.alias})</span> : null}</h1>
              {breed ? <p className="text-muted-foreground">{breed}</p> : null}
            </div>
            <div className="flex items-center gap-2" aria-label={share}>
              <button
                type="button"
                onClick={copy}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
              >
                {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Link2 className="h-3.5 w-3.5" aria-hidden="true" />}
                <span aria-live="polite">{copied ? linkCopied : copyLink}</span>
              </button>
              <ContentLink
                href={mailto}
                external
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                {emailTo ? emailInquiry.replace("{name}", name) : email}
              </ContentLink>
            </div>
          </div>

          {stats.length ? (
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {stats.map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-xl border border-border bg-card p-3 text-center">
                  <Icon className="mx-auto h-4 w-4 text-primary" aria-hidden="true" />
                  <dt className="mt-1 text-xs text-muted-foreground">{label}</dt>
                  <dd className="text-sm font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {pet.applyUrl || secondaryAction ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {pet.applyUrl ? (
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <ContentLink
                    href={pet.applyUrl}
                    external
                    onClick={(event) => {
                      if (!onApply || event.defaultPrevented || event.button !== 0) return;
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                      if (onApply(pet) !== false) event.preventDefault();
                    }}
                  >
                    {apply}
                  </ContentLink>
                </Button>
              ) : null}
              {secondaryAction?.href ? (
                <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                  <ContentLink href={secondaryAction.href}>{secondaryAction.label}</ContentLink>
                </Button>
              ) : secondaryAction?.onClick ? (
                <Button type="button" size="lg" variant="outline" className="w-full sm:w-auto" onClick={secondaryAction.onClick}>
                  {secondaryAction.label}
                </Button>
              ) : null}
            </div>
          ) : null}

          {paragraphs.length ? (
            <section className="space-y-3 rounded-xl border border-border bg-card p-5">
              <h2 className="text-lg font-semibold">
                {about} {name}
              </h2>
              <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                {paragraphs.map((paragraph, index) => (
                  <p key={`${pet.id}-${index}`}>{paragraph}</p>
                ))}
              </div>
            </section>
          ) : null}

          {healthItems.length ? (
            <div className="space-y-1">
              <h2 className="text-sm font-medium">{health}</h2>
              <ul className="space-y-0.5 text-sm text-muted-foreground">
                {healthItems.map(([label, value]) => (
                  <li key={label}>{`${label}: ${value ? yes : no}`}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {pillRows.some(([, items]) => items.length) ? (
            <div className="space-y-3">
              {pillRows.map(([label, items]) =>
                items.length ? (
                  <div key={label} className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium">{label}</span>
                    {items.map((item) => (
                      <span key={item} className="rounded-full bg-muted px-3 py-0.5 text-xs font-medium text-muted-foreground">
                        {item}
                      </span>
                    ))}
                  </div>
                ) : null,
              )}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
};

export default PetProfileSection;
