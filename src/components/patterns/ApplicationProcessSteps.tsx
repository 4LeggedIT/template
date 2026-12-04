/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/ApplicationProcessSteps.tsx
 * Change it there, then sync it to every site.
 */
import ApplicationFormButton from "./ApplicationFormButton";
import ContentLink from "./ContentLink";
import { Fragment, type ReactNode } from "react";
import { resolveText, type ContentLocale } from "@/lib/localized-content";
import type { JourneyForm, JourneyStep } from "@/lib/application-process";
import { cn } from "@/lib/utils";

type ApplicationProcessStepsProps = {
  /** The journey's steps, from the site's journeys registry. */
  steps: JourneyStep[];
  /** When given, the step marked `apply` ends with a link that opens this form in the pop-up (text: the form's button label). */
  form?: JourneyForm;
  /** Classes for the links row under a step (default `mt-3 flex flex-wrap items-center gap-x-4 gap-y-1`). */
  linksClassName?: string;
  /** list = stacked cards with large numbers; grid = two-column cards. */
  layout?: "list" | "grid";
  /**
   * Draws each step with the site's own markup, so the standard never dictates the look. The pattern supplies the
   * resolved text, the step's links (its own `link` and the pop-up form link on the `apply` step) and the numbering
   * position; `layout` is ignored and `className` is the only wrapper styling.
   */
  renderStep?: (context: StepRenderContext) => ReactNode;
  locale?: ContentLocale;
  className?: string;
};

export type StepRenderContext = {
  step: JourneyStep;
  /** Zero-based position among the shown steps. */
  index: number;
  title: string;
  description: string;
  /** The step's links, or null when it has none. Render it where the links belong. */
  links: ReactNode;
};

/** Numbered process steps for one journey (adoption, foster, ...). Renders nothing when there are no steps. */
const LINK_CLASS = "inline-flex items-center text-sm font-semibold text-primary hover:underline";

/** The links under a step: the step's own `link`, and the pop-up form link on the `apply` step. */
const StepLinks = ({
  step,
  form,
  locale,
  className,
}: {
  step: JourneyStep;
  form?: JourneyForm;
  locale: ContentLocale;
  className?: string;
}) => {
  const showForm = !!form && step.phase === "apply";
  if (!step.link && !showForm) return null;
  return (
    <div className={className ?? "mt-3 flex flex-wrap items-center gap-x-4 gap-y-1"}>
      {step.link ? (
        <ContentLink href={step.link.to} className={LINK_CLASS}>
          {resolveText(step.link.label, locale)}
        </ContentLink>
      ) : null}
      {showForm ? (
        <ApplicationFormButton form={form} asButton={false} fallbackLink="" locale={locale} triggerClassName={LINK_CLASS} />
      ) : null}
    </div>
  );
};

const ApplicationProcessSteps = ({
  steps,
  form,
  linksClassName,
  layout = "list",
  renderStep,
  locale = "en",
  className,
}: ApplicationProcessStepsProps) => {
  if (steps.length === 0) return null;

  if (renderStep) {
    return (
      <div className={className}>
        {steps.map((step, index) => (
          <Fragment key={step.id}>
            {renderStep({
              step,
              index,
              title: resolveText(step.title, locale),
              description: resolveText(step.description, locale),
              links: <StepLinks step={step} form={form} locale={locale} className={linksClassName} />,
            })}
          </Fragment>
        ))}
      </div>
    );
  }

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
            <StepLinks step={step} form={form} locale={locale} className={linksClassName} />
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
            <StepLinks step={step} form={form} locale={locale} className={linksClassName} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default ApplicationProcessSteps;
