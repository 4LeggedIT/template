/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/DogSpotlightSection.tsx
 * Change it there, then sync it to every site.
 */
import type { LocalAdoptableManifestItem } from "@/components/patterns/adoptable-local-manifest";
import { resolvePetAgeLabel } from "@/lib/pet-age";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import ContentLink from "./ContentLink";

export type DogSpotlightItem = LocalAdoptableManifestItem & {
  /** Optional quiet text link under the button, e.g. to the dog's story page. */
  secondaryAction?: { label: string; href: string; external?: boolean };
};

export type DogSpotlightSectionLabels = {
  ctaPrefix?: string; // rendered as "{ctaPrefix} {dog.name}", e.g. "Meet Molly"
};

type DogSpotlightSectionProps = {
  title?: string;
  description?: string;
  dogs: DogSpotlightItem[];
  className?: string;
  labels?: DogSpotlightSectionLabels;
};

const DogSpotlightSection = ({
  title,
  description,
  dogs,
  className,
  labels = {},
}: DogSpotlightSectionProps) => {
  const { ctaPrefix = "Meet" } = labels;

  if (!dogs.length) return null;

  // Cards without a second link keep its space, so the buttons stay in line across the row.
  const hasSecondary = dogs.some((dog) => dog.secondaryAction);

  return (
    <section className={cn("rounded-2xl border border-border bg-card/40 p-6", className)}>
      {title || description ? (
        <div className="mb-6 text-center">
          {title ? <h2 className="text-3xl font-bold tracking-tight">{title}</h2> : null}
          {description ? (
            <p className="mx-auto mt-2 max-w-2xl text-muted-foreground">{description}</p>
          ) : null}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {dogs.map((dog) => {
          const imageSrc = dog.images?.[0] ?? dog.image;
          const ageLabel = resolvePetAgeLabel({ ageLabel: dog.age, birthDate: dog.birthDate });
          const metaLine = [ageLabel, dog.gender].filter(Boolean).join(" • ");

          return (
            <div
              key={dog.id}
              className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs"
            >
              {imageSrc ? (
                <img
                  src={imageSrc}
                  alt={`Meet ${dog.name}`}
                  className="aspect-3/4 w-full bg-muted object-contain"
                />
              ) : null}
              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-xl font-bold">{dog.name}</h3>
                {dog.breed ? <p className="text-muted-foreground">{dog.breed}</p> : null}
                {metaLine ? <p className="text-sm text-muted-foreground">{metaLine}</p> : null}
                <div className="flex-1" />
                {dog.detailsUrl ? (
                  <Button asChild className="mt-4 w-full">
                    <ContentLink href={dog.detailsUrl}>
                      {ctaPrefix} {dog.name}
                    </ContentLink>
                  </Button>
                ) : null}
                {dog.secondaryAction ? (
                  <ContentLink
                    href={dog.secondaryAction.href}
                    external={Boolean(dog.secondaryAction.external)}
                    className="mt-2 block text-center text-sm font-medium text-primary hover:underline"
                  >
                    {dog.secondaryAction.label}
                  </ContentLink>
                ) : hasSecondary ? (
                  <span aria-hidden="true" className="mt-2 block text-sm">
                    &nbsp;
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default DogSpotlightSection;
