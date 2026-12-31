/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/KennelCardFlyerSection.tsx
 * Change it there, then sync it to every site.
 */
import { useState } from "react";
import DocumentToolbar, { ToolbarField } from "@/components/patterns/DocumentToolbar";
import PetSheet, { PetSheetStyles, type PetSheetLabels } from "@/components/patterns/PetSheet";
import type { PetCardItem } from "@/components/patterns/PetCard";

export type KennelCardFlyerSectionLabels = {
  pageTitle?: string;
  pageSubtitle?: string;
  selectDogLabel?: string;
  allDogsOption?: string;
  loadingPets?: string;
  noPets?: string;
  printButton?: string;
  printAllButton?: string;
  printNote?: string;
  sheet?: PetSheetLabels;
};

type KennelCardFlyerSectionProps = {
  pets: PetCardItem[];
  isLoading?: boolean;
  orgName: string;
  orgLogoSrc?: string;
  /** Used for the QR code when `profileUrl` returns nothing for a pet. */
  adoptUrl: string;
  /** Address of one pet's own page, for its QR code. Return undefined to fall back to `adoptUrl`. */
  profileUrl?: (pet: PetCardItem) => string | undefined;
  contactLine?: string;
  showAdoptionFee?: boolean;
  labels?: KennelCardFlyerSectionLabels;
};

const ALL = "__all__";

/** A one-page flyer per animal for people to take home. Pick a pet and print it, or print one flyer per page for every pet. */
const KennelCardFlyerSection = ({
  pets,
  isLoading = false,
  orgName,
  orgLogoSrc,
  adoptUrl,
  profileUrl,
  contactLine,
  showAdoptionFee = true,
  labels = {},
}: KennelCardFlyerSectionProps) => {
  const {
    pageTitle = "Kennel Card Flyer",
    pageSubtitle = "One page about one animal, to hand to visitors. Pick a pet and print it, or print every pet, one per page.",
    selectDogLabel = "Pet",
    allDogsOption = "All pets (one flyer per page)",
    loadingPets = "Loading pets…",
    noPets = "No adoptable pets found yet.",
    printButton = "Print flyer",
    printAllButton = "Print all flyers",
    printNote = "Print on Letter paper in portrait orientation.",
    sheet = {},
  } = labels;

  const [choice, setChoice] = useState<string>("");
  const selected = choice === ALL ? pets : pets.filter((pet) => pet.id === (choice || pets[0]?.id));

  return (
    <div className="kf-root" style={{ minHeight: "100vh", background: "#fff", fontFamily: "'Segoe UI', system-ui, Arial, sans-serif" }}>
      <PetSheetStyles />
      <style>{`
        @page { size: letter portrait; margin: 0; }
        .kf-page { width: 8in; height: 10.5in; margin: 0 auto 24px; box-shadow: 0 1px 6px rgba(0,0,0,.18); }
        @media print {
          body, html { margin: 0; padding: 0; }
          .kf-root { background: #fff !important; min-height: 0 !important; }
          .kf-controls { display: none !important; }
          .kf-pages { padding: 0 !important; }
          .kf-page { margin: 0.25in auto 0 !important; box-shadow: none !important; break-after: page; page-break-after: always; }
          .kf-page:last-child { break-after: auto; page-break-after: auto; }
          .kf-page .ps-box { border: 0 !important; }
          .kf-page .ps-box { height: 10.5in !important; }
        }
      `}</style>

      <DocumentToolbar
        title={pageTitle}
        description={pageSubtitle}
        printLabel={choice === ALL ? printAllButton : printButton}
        printDisabled={selected.length === 0}
        note={printNote}
      >
        <ToolbarField label={selectDogLabel}>
          <select
            value={choice || pets[0]?.id || ""}
            disabled={isLoading || pets.length === 0}
            onChange={(event) => setChoice(event.target.value)}
          >
            {isLoading ? <option value="">{loadingPets}</option> : null}
            {pets.map((pet) => (
              <option key={pet.id} value={pet.id}>{pet.name}</option>
            ))}
            {pets.length > 1 ? <option value={ALL}>{allDogsOption}</option> : null}
          </select>
        </ToolbarField>
      </DocumentToolbar>

      <main className="kf-pages" style={{ padding: "24px 16px", overflowX: "auto" }}>
        {!isLoading && pets.length === 0 ? <p style={{ textAlign: "center", color: "#6b7280" }}>{noPets}</p> : null}
        {selected.map((pet) => (
          <div key={pet.id} className="kf-page">
            <PetSheet
              pet={pet}
              variant="flyer"
              orgName={orgName}
              orgLogoSrc={orgLogoSrc}
              qrUrl={profileUrl?.(pet) ?? adoptUrl}
              showAdoptionFee={showAdoptionFee}
              contactLine={contactLine}
              labels={sheet}
            />
          </div>
        ))}
      </main>
    </div>
  );
};

export default KennelCardFlyerSection;
