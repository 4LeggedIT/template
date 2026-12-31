/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/ApplicationFormButton.tsx
 * Change it there, then sync it to every site.
 */
import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import FormEmbedModal from "./FormEmbedModal";
import { resolveText, type ContentLocale } from "@/lib/localized-content";
import type { JourneyForm } from "@/lib/application-process";
import { APPLICATION_CLOSE_MESSAGE } from "@/lib/application-messages";

const LABELS = {
  fallbackLink: {
    en: "Having trouble? Open the application in a new tab",
    es: "¿Tiene problemas? Abra la solicitud en una pestaña nueva",
  },
  openInNewTab: { en: "Open in new tab", es: "Abrir en pestaña nueva" },
};

type ApplicationFormButtonProps = {
  /** The journey's form, from the site's journeys registry. */
  form: JourneyForm;
  /** Button content; defaults to the form's button label. */
  children?: ReactNode;
  triggerVariant?: ComponentProps<typeof FormEmbedModal>["triggerVariant"];
  triggerSize?: ComponentProps<typeof FormEmbedModal>["triggerSize"];
  triggerClassName?: string;
  /** false renders the trigger as a plain link (for inline use in a sentence or a step) instead of a button. */
  asButton?: boolean;
  /** Classes for the wrapper around the button and its fallback link (e.g. `flex w-full flex-col gap-3` for a full-width button). */
  wrapperClassName?: string;
  /** Classes added to the fallback link (e.g. `self-center` to centre it under a full-width button). */
  fallbackClassName?: string;
  locale?: ContentLocale;
  /**
   * The "Having trouble?" link under a pop-up button, in `locale` by default; an empty string hides it.
   * Forms that open in a new tab (`newTabOnly`, `requiresGoogleAccount`) never show it.
   */
  fallbackLink?: string;
  /** true to leave the fallback link off this button only; set `form.hideFallbackLink` to leave it off every button of a form. */
  hideFallbackLink?: boolean;
  /** "Open in new tab" link text in the modal, in `locale` by default. */
  openInNewTab?: string;
};

/**
 * Opens a journey's form in FormEmbedModal. The modal frames `form.embedUrl` (or `form.url`) while the new-tab
 * links go to `form.url`. When the form's "Redirect after submit" sends the iframe to the site's confirmation
 * page, that page asks to be closed with a same-origin message; this closes the modal when it arrives.
 */
const ApplicationFormButton = ({
  form,
  children,
  triggerVariant,
  triggerSize,
  triggerClassName,
  asButton,
  wrapperClassName,
  fallbackClassName,
  locale = "en",
  fallbackLink,
  openInNewTab,
  hideFallbackLink,
}: ApplicationFormButtonProps) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if ((event.data as { type?: string } | null)?.type === APPLICATION_CLOSE_MESSAGE) setOpen(false);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [open]);

  return (
    <FormEmbedModal
      formUrl={form.embedUrl ?? form.url}
      newTabUrl={form.url}
      title={resolveText(form.title, locale)}
      open={open}
      onOpenChange={setOpen}
      triggerVariant={triggerVariant}
      triggerSize={triggerSize}
      triggerClassName={triggerClassName}
      asButton={asButton}
      requiresGoogleAccount={form.requiresGoogleAccount}
      newTabOnly={form.newTabOnly}
      hideFallbackLink={hideFallbackLink ?? form.hideFallbackLink}
      wrapperClassName={wrapperClassName}
      fallbackClassName={fallbackClassName}
      labels={{
        fallbackLink: fallbackLink ?? resolveText(LABELS.fallbackLink, locale),
        openInNewTab: openInNewTab || resolveText(LABELS.openInNewTab, locale),
      }}
    >
      {children ?? resolveText(form.buttonLabel, locale)}
    </FormEmbedModal>
  );
};

export default ApplicationFormButton;
