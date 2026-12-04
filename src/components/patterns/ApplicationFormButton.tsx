/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/ApplicationFormButton.tsx
 * Change it there, then sync it to every site.
 */
import { useEffect, useState, type ReactNode } from "react";
import FormEmbedModal from "./FormEmbedModal";
import { resolveText, type ContentLocale } from "@/lib/localized-content";
import type { JourneyForm } from "@/lib/application-process";
import { APPLICATION_CLOSE_MESSAGE } from "@/lib/application-messages";

type ApplicationFormButtonProps = {
  /** The journey's form, from the site's journeys registry. */
  form: JourneyForm;
  /** Button content; defaults to the form's button label. */
  children?: ReactNode;
  triggerSize?: "default" | "sm" | "lg" | "icon";
  triggerClassName?: string;
  locale?: ContentLocale;
  /** The "Having trouble?" link under the button. Pass the visitor's language. */
  fallbackLink?: string;
  /** "Open in new tab" link text in the modal. */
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
  triggerSize,
  triggerClassName,
  locale = "en",
  fallbackLink = "Having trouble? Open the application in a new tab",
  openInNewTab,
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
      triggerSize={triggerSize}
      triggerClassName={triggerClassName}
      labels={{ fallbackLink, ...(openInNewTab ? { openInNewTab } : {}) }}
    >
      {children ?? resolveText(form.buttonLabel, locale)}
    </FormEmbedModal>
  );
};

export default ApplicationFormButton;
