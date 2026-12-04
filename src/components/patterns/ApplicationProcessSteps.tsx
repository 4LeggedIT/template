/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/ApplicationProcessSteps.tsx
 * Change it there, then sync it to every site.
 */
import { resolveText, type ContentLocale } from "@/lib/localized-content";
import type { JourneyStep } from "@/lib/application-process";
import { cn } from "@/lib/utils";

type ApplicationProcessStepsProps = {
  /** The journey's steps, from the site's journeys registry. */
  steps: JourneyStep[];
  /** list = stacked cards with large numbers; grid = two-column cards. */
  layout?: "list" | "grid";
  locale?: ContentLocale;
  className?: string;
};

/** Numbered process steps for one journey (adoption, foster, ...). Renders nothing when there are no steps. */
const ApplicationProcessSteps = ({ steps, layout = "list", locale = "en", className }: ApplicationProcessStepsProps) => {
  if (steps.length === 0) return null;

  if (layout === "grid") {
    return (
      <div className={cn("grid gap-4 sm:grid-cols-2", className)}>
        {steps.map((step, index) => (
          <div key={step.id} className="card-elevated">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-secondary-foreground">
                {index + 1}
              </div>
              <h3 className="font-heading text-lg font-bold text-foreground">{resolveText(step.title, locale)}</h3>
            </div>
            <p className="text-sm text-muted-foreground">{resolveText(step.description, locale)}</p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {steps.map((step, index) => (
        <div key={step.id} className="card-elevated flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
            {index + 1}
          </div>
          <div>
            <h3 className="mb-1 font-heading text-lg font-bold text-foreground">{resolveText(step.title, locale)}</h3>
            <p className="text-muted-foreground">{resolveText(step.description, locale)}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ApplicationProcessSteps;
