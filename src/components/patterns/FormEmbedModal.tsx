/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/FormEmbedModal.tsx
 * Change it there, then sync it to every site.
 */
import { useState, type ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { safeContentUrl } from "@/lib/safe-url";

type ButtonVariant = "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
type ButtonSize = "default" | "sm" | "lg" | "icon";

type FormEmbedModalProps = {
  /** URL loaded in the modal's iframe. */
  formUrl: string;
  /** Page opened by the trigger link, the fallback link and "Open in new tab" when it differs from `formUrl` (for example a provider's full branded page when the iframe needs its embed page). */
  newTabUrl?: string;
  title: string;
  children?: ReactNode;
  triggerClassName?: string;
  triggerVariant?: ButtonVariant;
  triggerSize?: ButtonSize;
  triggerAriaLabel?: string;
  /** Classes for the wrapper around the trigger and its fallback link (default: a left-aligned inline column). */
  wrapperClassName?: string;
  /** Classes added to the "Having trouble?" fallback link. */
  fallbackClassName?: string;
  asButton?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  isOpen?: boolean;
  onClose?: () => void;
  requiresGoogleAccount?: boolean;
  /** true to skip the modal: the trigger is a plain new-tab link to the provider's full page. */
  newTabOnly?: boolean;
  /** `fallbackLink` shows only under a trigger that opens the pop-up, never with `newTabOnly` or `requiresGoogleAccount`. */
  /** true to leave out the fallback link under a pop-up trigger. */
  hideFallbackLink?: boolean;
  labels?: {
    openInNewTab?: string;
    fallbackLink?: string;
    formDescription?: string;
    googleAccountNotice?: string;
  };
};

const FormEmbedModal = ({
  formUrl: rawFormUrl,
  newTabUrl: rawNewTabUrl,
  title,
  children,
  triggerClassName,
  triggerVariant = "default",
  triggerSize = "default",
  triggerAriaLabel,
  wrapperClassName,
  fallbackClassName,
  asButton = true,
  open,
  onOpenChange,
  isOpen,
  onClose,
  requiresGoogleAccount = false,
  newTabOnly = false,
  hideFallbackLink = false,
  labels = {},
}: FormEmbedModalProps) => {
  const {
    openInNewTab = "Open in new tab",
    fallbackLink,
    formDescription = "Complete the form below.",
    googleAccountNotice = "This form requires a Google account to submit. It opens in a new tab.",
  } = labels;
  // Unsafe schemes (javascript:, data:) fall back to an inert blank target.
  const formUrl = safeContentUrl(rawFormUrl) ?? "about:blank";
  const linkUrl = (rawNewTabUrl ? safeContentUrl(rawNewTabUrl) : null) ?? formUrl;
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = typeof open === "boolean" && typeof onOpenChange === "function";
  const isLegacyControlled = typeof isOpen === "boolean";
  const resolvedOpen = isControlled ? open : isLegacyControlled ? isOpen : internalOpen;

  const setOpen = (next: boolean) => {
    if (isControlled && onOpenChange) {
      onOpenChange(next);
      return;
    }

    if (isLegacyControlled) {
      if (!next) onClose?.();
      return;
    }

    setInternalOpen(next);
    if (!next) onClose?.();
  };

  const onTriggerClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    // Google refuses to complete sign-in inside a third-party iframe (an anti-phishing
    // restriction on accounts.google.com, not something CSP/cookie settings can fix), so a
    // form that requires a Google account must open as a normal new-tab link, never the modal.
    if (requiresGoogleAccount || newTabOnly) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    setOpen(true);
  };

  const trigger = children ? (asButton ? (
      <Button variant={triggerVariant} size={triggerSize} className={triggerClassName} asChild>
        <a href={linkUrl} target="_blank" rel="noopener noreferrer" aria-label={triggerAriaLabel} onClick={onTriggerClick}>
          {children}
        </a>
      </Button>
    ) : (
      <a
        href={linkUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={triggerAriaLabel}
        className={cn("cursor-pointer", triggerClassName)}
        onClick={onTriggerClick}
      >
        {children}
      </a>
    )) : null;

  // When the trigger itself opens a new tab, a fallback link to the same page adds nothing.
  const showFallback = !!fallbackLink && !hideFallbackLink && !newTabOnly && !requiresGoogleAccount;

  const triggerWithFallback = trigger ? (
    showFallback || requiresGoogleAccount || wrapperClassName ? (
      <div className={cn("inline-flex flex-col items-start gap-1.5", wrapperClassName)}>
        {trigger}
        {showFallback && (
          <a
            href={linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn("text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground", fallbackClassName)}
          >
            {fallbackLink}
          </a>
        )}
        {requiresGoogleAccount && <p className="text-xs text-muted-foreground">{googleAccountNotice}</p>}
      </div>
    ) : trigger
  ) : null;

  return (
    <>
      {triggerWithFallback}
      <Dialog open={resolvedOpen} onOpenChange={setOpen}>
        <DialogContent className="h-[90vh] w-[95vw] max-w-4xl overflow-hidden p-0">
          <DialogHeader className="flex flex-row items-center justify-between gap-4 border-b bg-background px-5 py-4 pr-12">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription className="sr-only">{formDescription}</DialogDescription>
            <a
              href={linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              {openInNewTab}
              <ExternalLink className="h-4 w-4" />
            </a>
          </DialogHeader>
          <div className="h-full min-h-0">
            <iframe
              src={formUrl}
              title={title}
              className="h-full min-h-[calc(90vh-84px)] w-full border-0"
              allow="geolocation; microphone; camera"
              allowFullScreen
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default FormEmbedModal;
