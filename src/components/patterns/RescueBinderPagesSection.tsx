/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/RescueBinderPagesSection.tsx
 * Change it there, then sync it to every site.
 */
import PetSheet, { PetSheetStyles, type PetSheetLabels } from "@/components/patterns/PetSheet";
import type { PetCardItem } from "@/components/patterns/PetCard";
import DocumentToolbar from "@/components/patterns/DocumentToolbar";

export type RescueBinderPagesSectionLabels = {
  loadingPets?: string;
  printButton?: string;
  /** Shown when the pet has no `adoptionFeeLabel` of its own (for example "Dogs $350 / Cats $150"). */
  defaultFee?: string;
  adoptHeading?: string;
  adoptDescription?: string;
  fosterHeading?: string;
  fosterDescription?: string;
  screenTitle?: string;
  screenDescription?: string;
  noPets?: string;
  instructions?: string;
  /** Wording on each page (the same labels the flyer, kennel cards and slideshow use). */
  sheet?: PetSheetLabels;
};

type RescueBinderPagesSectionProps = {
  pets: PetCardItem[];
  isLoading?: boolean;
  orgName: string;
  orgLogoSrc?: string;
  adoptUrl: string;
  fosterUrl: string;
  /** Address of one pet's own page, for its QR code. Return undefined to use `adoptUrl`. */
  profileUrl?: (pet: PetCardItem) => string | undefined;
  contactLine?: string;
  /** Shows the adoption fee on each page when the pet (or `labels.defaultFee`) has one. Default true. */
  showAdoptionFee?: boolean;
  /** Set false when a page supplies its own header above this section (the manual page does). Default true. */
  showToolbar?: boolean;
  labels?: RescueBinderPagesSectionLabels;
};

/** One full page per animal, in the Kennel Card Flyer format, with "Ready to adopt?" and "Can you foster?" QR boxes for binder readers. */
const RescueBinderPagesSection = ({
  pets,
  isLoading = false,
  orgName,
  orgLogoSrc,
  adoptUrl,
  fosterUrl,
  profileUrl,
  contactLine,
  showAdoptionFee = true,
  showToolbar = true,
  labels = {},
}: RescueBinderPagesSectionProps) => {
  const {
    loadingPets = "Loading pets...",
    printButton = "Print Rescue Binder Pages",
    defaultFee = "",
    adoptHeading = "Ready to adopt?",
    adoptDescription = "Complete the adoption application so our team can review fit and next steps.",
    fosterHeading = "Can you foster?",
    fosterDescription = "Apply to provide temporary care while pets wait for placement or adoption.",
    screenTitle = "Rescue Binder Pages",
    screenDescription = "Print one full-page profile for each adoptable pet. Each page has the pet's details, photo, description and application links.",
    noPets = "No adoptable pets found yet.",
    instructions = "Print on Letter paper in portrait orientation.",
    sheet = {},
  } = labels;

  const actions = [
    { heading: adoptHeading, description: adoptDescription, url: adoptUrl },
    { heading: fosterHeading, description: fosterDescription, url: fosterUrl },
  ];

  return (
    <div className="binder-root" style={{ minHeight: "100vh", background: "#fff", fontFamily: "'Segoe UI', system-ui, Arial, sans-serif" }}>
      <PetSheetStyles />
      <style>{`
        @page { size: letter portrait; margin: 0; }
        .kb-page { width: 8in; height: 10.5in; margin: 0 auto 24px; box-shadow: 0 1px 6px rgba(0,0,0,.18); }
        @media print {
          body, html { margin: 0; padding: 0; }
          .binder-root { min-height: 0 !important; background: #fff !important; }
          .binder-section { padding: 0 !important; }
          .kb-page { margin: 0.25in auto 0 !important; box-shadow: none !important; break-after: page; page-break-after: always; }
          .kb-page:last-child { break-after: auto; page-break-after: auto; }
          .kb-page .ps-box { border: 0 !important; }
        }
      `}</style>

      {showToolbar ? (
        <DocumentToolbar
          title={screenTitle}
          description={screenDescription}
          printLabel={isLoading ? loadingPets : printButton}
          printDisabled={isLoading || pets.length === 0}
          note={instructions}
        />
      ) : null}

      <section className="binder-section" style={{ padding: "24px 16px", overflowX: "auto" }}>
        {!isLoading && pets.length === 0 ? <p className="no-print" style={{ textAlign: "center", color: "#6b7280" }}>{noPets}</p> : null}
        {pets.map((pet) => (
          <div key={pet.id} className="kb-page">
            <PetSheet
              pet={!pet.adoptionFeeLabel && defaultFee ? { ...pet, adoptionFeeLabel: defaultFee } : pet}
              variant="flyer"
              orgName={orgName}
              orgLogoSrc={orgLogoSrc}
              qrUrl={profileUrl?.(pet) ?? adoptUrl}
              showAdoptionFee={showAdoptionFee}
              contactLine={contactLine}
              actions={actions}
              labels={sheet}
            />
          </div>
        ))}
      </section>
    </div>
  );
};

export default RescueBinderPagesSection;
