/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/KennelCards2UpSection.tsx
 * Change it there, then sync it to every site.
 */
import { useEffect, useState } from "react";
import DocumentToolbar, { ToolbarButton, ToolbarField } from "@/components/patterns/DocumentToolbar";
import PetSheet, { PetSheetStyles, type PetSheetLabels } from "@/components/patterns/PetSheet";
import type { PetCardItem } from "@/components/patterns/PetCard";

export type KennelCards2UpSectionLabels = {
  pageTitle?: string;
  pageSubtitle?: string;
  card1Label?: string;
  card2Label?: string;
  loadingPets?: string;
  blankOption?: string;
  noPets?: string;
  printButton?: string;
  printAllButton?: string;
  printNote?: string;
  /** Wording on the card itself (the same labels the flyer, binder pages and slideshow use). */
  sheet?: PetSheetLabels;
};

type KennelCards2UpSectionProps = {
  pets: PetCardItem[];
  isLoading?: boolean;
  orgName: string;
  orgLogoSrc?: string;
  /** Used for the QR code when `profileUrl` returns nothing for a pet. */
  adoptUrl: string;
  /** Address of one pet's own page, for its QR code. Return undefined to use `adoptUrl`. */
  profileUrl?: (pet: PetCardItem) => string | undefined;
  contactLine?: string;
  /** Shows the adoption fee on the card when the pet has one. Default true. */
  showAdoptionFee?: boolean;
  labels?: KennelCards2UpSectionLabels;
};

const BLANK = "";

/** Two crate cards per letter page. Pick a pet for each card and print, or print every pet, two to a page. */
const KennelCards2UpSection = ({
  pets,
  isLoading = false,
  orgName,
  orgLogoSrc,
  adoptUrl,
  profileUrl,
  contactLine,
  showAdoptionFee = true,
  labels = {},
}: KennelCards2UpSectionProps) => {
  const {
    pageTitle = "Kennel Cards (2 per page)",
    pageSubtitle = "A card for the crate, two to a letter page. Pick a pet for each card and print, or print every pet, two per page.",
    card1Label = "Card #1",
    card2Label = "Card #2",
    loadingPets = "Loading pets…",
    blankOption = "Leave blank",
    noPets = "No adoptable pets found yet.",
    printButton = "Print cards",
    printAllButton = "Print all pets (2 per page)",
    printNote = "Print on Letter paper in portrait orientation. Cut along the dashed line.",
    sheet = {},
  } = labels;

  const [firstId, setFirstId] = useState<string | undefined>(undefined);
  const [secondId, setSecondId] = useState<string | undefined>(undefined);
  const [printAll, setPrintAll] = useState(false);

  useEffect(() => {
    if (!printAll) return;
    const done = () => setPrintAll(false);
    window.addEventListener("afterprint", done);
    window.print();
    return () => window.removeEventListener("afterprint", done);
  }, [printAll]);

  // Until the volunteer picks, the first two pets fill the cards.
  const first = pets.find((pet) => pet.id === (firstId ?? pets[0]?.id));
  const second = pets.find((pet) => pet.id === (secondId ?? pets[1]?.id));

  const pages: Array<[PetCardItem | undefined, PetCardItem | undefined]> = printAll
    ? Array.from({ length: Math.ceil(pets.length / 2) }, (_, i) => [pets[i * 2], pets[i * 2 + 1]])
    : [[first, second]];

  const card = (pet?: PetCardItem) => (
    <div className="kc-card-wrap">
      {pet ? (
        <PetSheet
          pet={pet}
          variant="card"
          orgName={orgName}
          orgLogoSrc={orgLogoSrc}
          qrUrl={profileUrl?.(pet) ?? adoptUrl}
          showAdoptionFee={showAdoptionFee}
          contactLine={contactLine}
          labels={sheet}
        />
      ) : null}
    </div>
  );

  const picker = (label: string, value: string, onChange: (id: string) => void) => (
    <ToolbarField label={label}>
      <select value={value} disabled={isLoading || pets.length === 0} onChange={(event) => onChange(event.target.value)}>
        {isLoading ? <option value="">{loadingPets}</option> : null}
        <option value={BLANK}>{blankOption}</option>
        {pets.map((pet) => (
          <option key={pet.id} value={pet.id}>{pet.name}</option>
        ))}
      </select>
    </ToolbarField>
  );

  return (
    <div className="kc-root" style={{ minHeight: "100vh", background: "#fff", fontFamily: "'Segoe UI', system-ui, Arial, sans-serif" }}>
      <PetSheetStyles />
      <style>{`
        @page { size: letter portrait; margin: 0.25in; }
        .kc-page { width: 8in; height: 10.45in; margin: 0 auto 24px; display: flex; flex-direction: column; box-shadow: 0 1px 6px rgba(0,0,0,.18); background: #fff; }
        .kc-card-wrap { flex: 0 0 5in; height: 5in; }
        .kc-separator { flex: 0 0 0.45in; height: 0.45in; display: flex; flex-direction: column; justify-content: space-between; }
        .kc-sep-line { border-top: 1.5px dashed #bbb; width: 100%; }
        @media print {
          body, html { margin: 0; padding: 0; }
          .kc-root { min-height: 0 !important; background: #fff !important; }
          .kc-controls { display: none !important; }
          .kc-pages { padding: 0 !important; overflow: visible !important; }
          .kc-page { margin: 0 !important; box-shadow: none !important; overflow: hidden; break-after: page; page-break-after: always; }
          .kc-page:last-child { break-after: auto; page-break-after: auto; }
          .kc-sep-line { border-top: 1.5px solid #555 !important; }
          .kc-page .ps-box { border: 0 !important; }
        }
      `}</style>

      <DocumentToolbar
        title={pageTitle}
        description={pageSubtitle}
        printLabel={printButton}
        printDisabled={!first && !second}
        note={printNote}
        actions={pets.length > 2 ? <ToolbarButton onClick={() => setPrintAll(true)}>{printAllButton}</ToolbarButton> : undefined}
      >
        {picker(card1Label, firstId ?? pets[0]?.id ?? BLANK, setFirstId)}
        {picker(card2Label, secondId ?? pets[1]?.id ?? BLANK, setSecondId)}
      </DocumentToolbar>

      <main className="kc-pages" style={{ padding: "24px 16px", overflowX: "auto" }}>
        {!isLoading && pets.length === 0 ? <p className="kc-controls" style={{ textAlign: "center", color: "#6b7280" }}>{noPets}</p> : null}
        {pages.map(([a, b], index) => (
          <div key={`${a?.id ?? "blank"}-${b?.id ?? "blank"}-${index}`} className="kc-page">
            {card(a)}
            <div className="kc-separator">
              <div className="kc-sep-line" />
              <div className="kc-sep-line" />
            </div>
            {card(b)}
          </div>
        ))}
      </main>
    </div>
  );
};

export default KennelCards2UpSection;
