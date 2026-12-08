/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/PetApplyModal.tsx
 * Change it there, then sync it to every site.
 */
import { useCallback, useEffect, useState, type ReactNode } from "react";
import FormEmbedModal from "@/components/patterns/FormEmbedModal";
import type { PetCardItem } from "@/components/patterns/PetCard";
import { APPLICATION_CLOSE_MESSAGE } from "@/lib/application-messages";
import { safeContentUrl } from "@/lib/safe-url";

/**
 * PawPlacer's full application pages refuse to be framed; the same form is served for iframes at
 * `/embed/component/<kind>/<org>`. Turns a per-pet `applyUrl` (`/adopter/<org>?petId=<id>`) into that
 * embed URL (keeping `petId` so the dog is preselected). Returns null for any other URL.
 */
export const pawPlacerEmbedUrl = (applyUrl: string | undefined): string | null => {
  const safe = safeContentUrl(applyUrl);
  if (!safe) return null;
  try {
    const url = new URL(safe);
    if (url.hostname !== "www.pawplacer.com" && url.hostname !== "pawplacer.com") return null;
    const match = url.pathname.match(/^\/(?:embed\/component\/)?(adopter|foster|volunteer)\/([^/]+)\/?$/);
    if (!match) return null;
    const embed = new URL(`https://www.pawplacer.com/embed/component/${match[1]}/${match[2]}`);
    embed.searchParams.set("theme", "light");
    const petId = url.searchParams.get("petId");
    if (petId) embed.searchParams.set("petId", petId);
    return embed.toString();
  } catch {
    return null;
  }
};

type UsePetApplyModalOptions = {
  /** Modal title (for example "Adoption application"). */
  title: string;
  /** Override the default PawPlacer embed derivation. Return null to let the link open normally. */
  embedUrlFor?: (pet: PetCardItem) => string | null;
  labels?: { openInNewTab?: string; fallbackLink?: string; formDescription?: string };
  /** true to skip the pop-up: the pet's apply link opens the PawPlacer page in a new tab. */
  newTabOnly?: boolean;
};

/**
 * Opens a pet's "Apply to adopt" form in a modal instead of leaving the page.
 * Pass `onApply` to `AdoptablePetsSection` / `PetCard` / `PetProfileSection` and render `modal` once.
 * Plain left-clicks open the modal; modified clicks and non-embeddable URLs keep the normal link.
 */
export const usePetApplyModal = ({ title, embedUrlFor, labels, newTabOnly = false }: UsePetApplyModalOptions) => {
  const [active, setActive] = useState<{ embedUrl: string; pageUrl: string } | null>(null);

  const onApply = useCallback(
    (pet: PetCardItem): boolean => {
      if (newTabOnly) return false;
      const embedUrl = embedUrlFor ? embedUrlFor(pet) : pawPlacerEmbedUrl(pet.applyUrl);
      if (!embedUrl || !pet.applyUrl) return false;
      setActive({ embedUrl, pageUrl: pet.applyUrl });
      return true;
    },
    [embedUrlFor, newTabOnly],
  );

  useEffect(() => {
    if (!active) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if ((event.data as { type?: string } | null)?.type === APPLICATION_CLOSE_MESSAGE) setActive(null);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [active]);

  const modal: ReactNode = active ? (
    <FormEmbedModal
      open
      onOpenChange={(next) => {
        if (!next) setActive(null);
      }}
      formUrl={active.embedUrl}
      newTabUrl={active.pageUrl}
      title={title}
      labels={labels}
    />
  ) : null;

  return { onApply, modal };
};
