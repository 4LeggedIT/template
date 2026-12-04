/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/ApplicationConfirmation.tsx
 * Change it there, then sync it to every site.
 */
import { CheckCircle2, Heart, LifeBuoy } from "lucide-react";
import { Button } from "@/components/ui/button";
import ContentLink from "./ContentLink";
import { resolveText, type ContentLocale } from "@/lib/localized-content";
import { confirmationSteps, type Journey, type JourneyTone } from "@/lib/application-process";
import { APPLICATION_CLOSE_MESSAGE } from "@/lib/application-messages";
import { useIsFramed } from "@/lib/use-is-framed";
import { cn } from "@/lib/utils";

const TONE_ICON: Record<JourneyTone, typeof CheckCircle2> = {
  celebratory: CheckCircle2,
  warm: Heart,
  supportive: LifeBuoy,
};

type ApplicationConfirmationProps = {
  /** The journey this page confirms, from the site's journeys registry. */
  journey: Journey;
  locale?: ContentLocale;
  /** Force the compact (in-modal) or full layout; by default it follows whether the page is inside an iframe. */
  framed?: boolean;
  homeHref?: string;
  /** Optional "Contact us" page for journeys without their own contact line. */
  contactHref?: string;
  labels?: {
    whatHappensNext?: string;
    close?: string;
    closeTab?: string;
    backToHome?: string;
    questions?: string;
    contactUs?: string;
  };
};

/**
 * The page a form's "Redirect after submit" lands on (/received/<id>). Content only: the site's page wraps it with
 * its SEO component (noindex) and its layout hides the header and footer when the page is framed.
 * Inside the form modal's iframe it is compact with a Close button; on its own (a new tab, or a provider that redirects
 * the whole window) it is the full page with a note that the tab can be closed.
 */
const ApplicationConfirmation = ({
  journey,
  locale = "en",
  framed: framedProp,
  homeHref = "/",
  contactHref,
  labels = {},
}: ApplicationConfirmationProps) => {
  const detectedFramed = useIsFramed();
  const framed = framedProp ?? detectedFramed;
  const {
    whatHappensNext = "What Happens Next",
    close = "Close",
    closeTab = "You can close this tab when you're done.",
    backToHome = "Back to Home",
    questions = "Have questions in the meantime?",
    contactUs = "Contact us",
  } = labels;
  const { confirmation } = journey;
  const steps = confirmationSteps(journey);
  const Icon = TONE_ICON[journey.tone];

  const closeModal = () => window.parent.postMessage({ type: APPLICATION_CLOSE_MESSAGE }, window.location.origin);

  const contact = confirmation.contact ? (
    <p className="mt-6 text-sm text-muted-foreground">
      {resolveText(confirmation.contact.text, locale)}{" "}
      <ContentLink href={confirmation.contact.href} className="link-primary">
        {resolveText(confirmation.contact.label, locale)}
      </ContentLink>
    </p>
  ) : null;

  return (
    <section className={cn(framed ? "px-4 py-10" : "section-padding flex min-h-[60vh] items-center justify-center")}>
      <div className="container-narrow text-center">
        <Icon className={cn("mx-auto mb-6 animate-fade-up text-secondary", framed ? "h-14 w-14" : "h-20 w-20")} />
        <h1 className={cn("mb-4 animate-fade-up font-heading font-bold text-foreground", framed ? "text-3xl" : "text-4xl md:text-5xl")}>
          {resolveText(confirmation.heading, locale)}
        </h1>
        <p className="mx-auto mb-8 max-w-xl animate-fade-up text-lg text-muted-foreground" style={{ animationDelay: "0.1s" }}>
          {resolveText(confirmation.intro, locale)}
        </p>

        {journey.tone === "supportive" ? contact : null}

        {steps.length > 0 && (
          <div className="mx-auto mb-10 mt-6 max-w-xl text-left">
            <h2 className="mb-4 text-center font-heading text-xl font-bold text-foreground">{whatHappensNext}</h2>
            <ol className="space-y-3">
              {steps.map((step, index) => (
                <li key={step.id} className="card-elevated flex items-start gap-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    {index + 1}
                  </div>
                  <div>
                    <h3 className="mb-1 font-heading font-bold text-foreground">{resolveText(step.title, locale)}</h3>
                    <p className="text-sm text-muted-foreground">{resolveText(step.description, locale)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}

        {framed ? (
          <Button size="lg" onClick={closeModal}>
            {close}
          </Button>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {confirmation.primary ? (
                <Button size="lg" asChild>
                  <ContentLink href={confirmation.primary.to}>{resolveText(confirmation.primary.label, locale)}</ContentLink>
                </Button>
              ) : null}
              <Button size="lg" variant={confirmation.primary ? "outline" : "default"} asChild>
                <ContentLink href={homeHref}>{backToHome}</ContentLink>
              </Button>
            </div>
            <p className="mt-8 text-sm text-muted-foreground">{closeTab}</p>
            {confirmation.contact ? (
              journey.tone === "supportive" ? null : contact
            ) : contactHref ? (
              <p className="mt-2 text-sm text-muted-foreground">
                {questions}{" "}
                <ContentLink href={contactHref} className="link-primary">
                  {contactUs}
                </ContentLink>
              </p>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
};

export default ApplicationConfirmation;
