/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/lib/application-process.ts
 * Change it there, then sync it to every site.
 */
import type { LocalizedText } from "./localized-content";

/**
 * Data model for application "journeys": the open, per-site set of forms a rescue runs (adoption, foster,
 * volunteer, surrender, donor, vet aid, ...). A site keeps ONE registry of journeys and everything that
 * mentions a journey (its steps section, its form button, its confirmation page, the sitemap exclusions,
 * the prerender list, the "Redirect after submit" URLs set at the form provider) reads that registry.
 *
 * This file has no runtime imports, so a site's build config (plain Node) can import its registry.
 * Rule: no form, no confirmation page.
 */

/** Sets the confirmation page's icon and default wording. */
export type JourneyTone = "celebratory" | "warm" | "supportive";

/** before = leads up to the form; apply = the form itself; after = happens once it is submitted. */
export type StepPhase = "before" | "apply" | "after";

export type JourneyStep = {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  phase: StepPhase;
  /** Shorter or fee-free wording for the confirmation page when the process-page text does not fit there. */
  confirmationDescription?: LocalizedText;
  /** false keeps an "after" step off the confirmation page. */
  showOnConfirmation?: boolean;
  /** A link shown under the step on the process page, e.g. "View adoptable pets" (a site path or an external address). */
  link?: { label: LocalizedText; to: string };
};

export type JourneyForm = {
  /** The provider's full form page: quick links and "Open in new tab" go here. */
  url: string;
  /** Frameable version for the on-page modal, when the full page refuses framing. Defaults to `url`. */
  embedUrl?: string;
  /** Modal title. */
  title: LocalizedText;
  /** Text of the button that opens the form. */
  buttonLabel: LocalizedText;
  /** true for a form behind a Google sign-in (Google refuses to sign in inside a frame): the button opens it in a new tab instead of the pop-up. */
  requiresGoogleAccount?: boolean;
  /** true to skip the pop-up for any form: the button is a plain link that opens `url` in a new tab. */
  newTabOnly?: boolean;
  /** true to leave the "Having trouble?" link off this form's pop-up buttons. New-tab forms never show it. */
  hideFallbackLink?: boolean;
};

export type JourneyConfirmation = {
  /** Page title and meta description source; the site's page component passes them to its SEO component. */
  seoTitle: LocalizedText;
  heading: LocalizedText;
  intro: LocalizedText;
  /** A button on the full page (not in the modal). Omit for journeys that should not push the visitor onward. */
  primary?: { label: LocalizedText; to: string };
  /** A person to reach, shown under the buttons. Supportive journeys lead with it. */
  contact?: { text: LocalizedText; href: string; label: LocalizedText };
};

export type Journey = {
  tone: JourneyTone;
  /** No form (or a placeholder URL) means no confirmation page. */
  form?: JourneyForm;
  steps: JourneyStep[];
  confirmation: JourneyConfirmation;
};

export type JourneyRegistry = Record<string, Journey>;

export const CONFIRMATION_BASE_PATH = "/received";

export const confirmationPath = (id: string) => `${CONFIRMATION_BASE_PATH}/${id}`;

const isHttpUrl = (value?: string) => !!value && /^https?:\/\//i.test(value);
/** A same-site path such as "/examples/received/adoption" (not a protocol-relative "//host" URL). */
const isSitePath = (value?: string) => !!value && /^\/(?!\/)/.test(value);

/** Placeholder values ("TBD", "") count as no form. The embed URL may also be a same-site path. */
export const hasRealForm = (form?: JourneyForm): form is JourneyForm =>
  !!form && isHttpUrl(form.url) && (form.embedUrl === undefined || isHttpUrl(form.embedUrl) || isSitePath(form.embedUrl));

/** Journeys that have a form, and therefore a confirmation page. */
export function journeysWithForm(registry: JourneyRegistry): string[] {
  return Object.keys(registry).filter((id) => hasRealForm(registry[id].form));
}

/** "What happens next": the steps after the application step, minus any the rescue hides. */
export function confirmationSteps(journey: Journey): JourneyStep[] {
  const applyIndex = journey.steps.findIndex((step) => step.phase === "apply");
  return journey.steps
    .slice(applyIndex === -1 ? 0 : applyIndex + 1)
    .filter((step) => step.phase === "after" && step.showOnConfirmation !== false)
    .map((step) => (step.confirmationDescription ? { ...step, description: step.confirmationDescription } : step));
}

/** The URL to set as the form's "Redirect after submit" at the provider. */
export const confirmationUrl = (siteUrl: string, id: string) => `${siteUrl.replace(/\/+$/, "")}${confirmationPath(id)}`;
