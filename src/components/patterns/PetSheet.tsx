/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/PetSheet.tsx
 * Change it there, then sync it to every site.
 */
import { resolvePetAgeLabel } from "@/lib/pet-age";
import { petParagraphs } from "@/lib/pet-profile";
import type { PetCardItem } from "@/components/patterns/PetCard";

/**
 * One animal's "sheet": photo, name, key facts, description, QR code. The same layout is used three ways:
 * - `flyer`: a letter page people take home (Kennel Card Flyer)
 * - `card`: a landscape card for the crate, two to a letter page (Kennel Cards)
 * - `slide`: a 16:9 slide for a screen at an event (Slideshow)
 * Everything is sized in `em` from the sheet's own width, so the three look alike at any size and print the same as on screen.
 */
export type PetSheetVariant = "flyer" | "card" | "slide";

export type PetSheetLabels = {
  meet?: string;
  adoptionFee?: string;
  goodWith?: string;
  notGoodWith?: string;
  dob?: string;
  size?: string;
  coatLength?: string;
  color?: string;
  houseTrained?: string;
  neutered?: string;
  vaccinated?: string;
  microchipped?: string;
  yes?: string;
  no?: string;
  kids?: string;
  dogs?: string;
  cats?: string;
  /** Under the QR code. Use {name}. */
  scanToMeet?: string;
  noPhoto?: string;
};

export type PetSheetAction = { heading: string; description?: string; url: string };

export type PetSheetProps = {
  pet: PetCardItem;
  variant: PetSheetVariant;
  orgName: string;
  orgLogoSrc?: string;
  /** Address the QR code opens (the pet's own profile page when the site has one, otherwise the adoption page). */
  qrUrl: string;
  /** Shows the adoption fee pill when the pet has `adoptionFeeLabel`. Default true. */
  showAdoptionFee?: boolean;
  /** One line under the organization name, for example a phone number or web address. */
  contactLine?: string;
  /** Flyer only: boxes above the footer, each with a heading, a line of text and a QR code (for example "Ready to adopt?" and "Can you foster?"). */
  actions?: PetSheetAction[];
  labels?: PetSheetLabels;
};

const splitList = (list?: string) => (list ?? "").split(",").map((item) => item.trim()).filter(Boolean);

/** "$10000000" becomes "$10,000,000"; anything that is not a plain amount is shown as written. */
const formatFee = (fee: string) => {
  const match = /^([^\d\s]*)\s*(\d+)(\.\d+)?$/.exec(fee.trim());
  if (!match) return fee;
  return `${match[1]}${Number(match[2]).toLocaleString("en-US")}${match[3] ?? ""}`;
};

const formatDob = (iso?: string) => {
  const match = iso ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso) : null;
  if (!match) return undefined;
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
};

const PET_SHEET_CSS = `
.ps-box{container-type:inline-size;position:relative;overflow:hidden;box-sizing:border-box;background:#fff;color:#0f172a;font-family:'Segoe UI',system-ui,Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.ps-box *{box-sizing:border-box}
.ps-box h2,.ps-box p,.ps-box dl,.ps-box dd{margin:0}
.ps-flyer{width:8in;height:10.5in}
.ps-card{width:100%;aspect-ratio:8/5;border:1px solid #e5e7eb;border-radius:0.75em}
.ps-slide{width:100%;aspect-ratio:16/9;border:1px solid #e5e7eb;border-radius:0.75em}
.ps-sheet{height:100%;display:flex;flex-direction:column}
.ps-flyer .ps-sheet{font-size:calc(100cqw/50)}
.ps-card .ps-sheet{font-size:calc(100cqw/60);flex-direction:row}
.ps-slide .ps-sheet{font-size:calc(100cqw/62);flex-direction:row}
.ps-photo{position:relative;overflow:hidden;background:#f3f4f6;display:flex;align-items:center;justify-content:center}
.ps-flyer .ps-photo{flex:0 0 38%}
.ps-has-actions.ps-flyer .ps-photo{flex:0 0 31%}
.ps-has-actions .ps-desc{font-size:.9em;line-height:1.4;gap:.6em}
.ps-has-actions .ps-qr img{height:4.6em;width:4.6em}
.ps-flyer .ps-desc{display:block;flex:1 1 0;column-count:1;column-gap:4em;column-fill:auto}
.ps-flyer .ps-desc p+p{margin-top:.8em}
.ps-has-actions.ps-flyer .ps-desc p+p{margin-top:.6em}
.ps-card .ps-photo{flex:0 0 40%}
.ps-slide .ps-photo{flex:0 0 46%}
.ps-photo-blur{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(1.1);filter:blur(1.6em);opacity:.5}
.ps-photo-img{position:relative;width:100%;height:100%;object-fit:contain;display:block}
.ps-nophoto{color:#6b7280;font-size:1em}
.ps-body{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;padding:1.6em 2.2em 1.2em}
.ps-card .ps-body{padding:1.1em 1.4em .8em}
.ps-slide .ps-body{padding:1.6em 2em 1.2em}
.ps-head{display:flex;align-items:flex-start;justify-content:space-between;gap:1em}
.ps-kicker{font-size:.8em;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:hsl(var(--primary,199 89% 35%))}
.ps-name{font-size:3.2em;font-weight:800;line-height:1.05;letter-spacing:-.01em;overflow-wrap:anywhere}
.ps-card .ps-name{font-size:2.6em}
.ps-slide .ps-name{font-size:3em}
.ps-fee{flex:none;text-align:right;border-radius:.9em;padding:.6em 1em;background:hsl(var(--primary,199 89% 35%)/.1);color:hsl(var(--primary,199 89% 35%))}
.ps-fee-label{display:block;font-size:.7em;font-weight:700;letter-spacing:.12em;text-transform:uppercase}
.ps-fee-amount{display:block;font-size:1.7em;font-weight:800;line-height:1.15}
.ps-line{font-size:1.25em;font-weight:500;margin-top:.7em}
.ps-breed{font-size:.95em;color:#475569;margin-top:.15em}
.ps-facts{display:grid;grid-template-columns:repeat(3,1fr);gap:.9em 1.2em;margin-top:1em;padding:1em 0;border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb}
.ps-card .ps-facts,.ps-slide .ps-facts{grid-template-columns:repeat(2,1fr);gap:.6em 1em;padding:.7em 0}
.ps-facts dt{font-size:.68em;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#64748b}
.ps-facts dd{font-size:1em;font-weight:600}
.ps-ok{color:#16a34a;font-weight:800}
.ps-desc{margin-top:1em;font-size:.95em;line-height:1.45;color:#1e293b;display:flex;flex-direction:column;gap:.8em;min-height:0;overflow:hidden}
.ps-card .ps-desc{font-size:.95em;margin-top:.7em;line-height:1.45;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:5;gap:0}
.ps-card .ps-desc p+p{display:none}
.ps-slide .ps-desc{font-size:1em;line-height:1.5;flex:1 1 0;-webkit-mask-image:linear-gradient(#000 82%,transparent);mask-image:linear-gradient(#000 82%,transparent)}
.ps-slide .ps-desc p+p{display:none}
.ps-fs .ps-slide{border:0;border-radius:0}
.ps-actions{margin-top:auto;padding-top:1em;display:grid;grid-template-columns:1fr 1fr;gap:.8em}
.ps-action{display:grid;grid-template-columns:1fr auto;gap:.8em;align-items:center;border:1px solid #e5e7eb;border-radius:.5em;padding:.6em .8em}
.ps-action-heading{font-weight:800;font-size:.9em}
.ps-action-text{font-size:.78em;line-height:1.35;color:#475569}
.ps-action-url{display:block;font-size:.78em;font-weight:700;margin-top:.2em;overflow-wrap:anywhere}
.ps-action img{height:4.2em;width:4.2em;display:block}
.ps-actions+.ps-foot{margin-top:.8em}
.ps-foot{flex:none;margin-top:auto;padding-top:.8em;display:flex;align-items:center;justify-content:space-between;gap:1em;border-top:1px solid #e5e7eb}
.ps-card .ps-foot,.ps-slide .ps-foot{border-top:0}
.ps-org{display:flex;align-items:center;gap:.7em;min-width:0}
.ps-org img{height:3.2em;width:3.2em;object-fit:contain;flex:none}
.ps-org-name{font-weight:700;font-size:.95em;line-height:1.2}
.ps-org-contact{font-size:.8em;color:#475569}
.ps-qr{flex:none;text-align:center}
.ps-qr img{height:5.6em;width:5.6em;display:block;margin:0 auto;border:1px solid #e5e7eb;border-radius:.3em;padding:.25em;background:#fff}
.ps-card .ps-qr img{height:4.4em;width:4.4em}
.ps-qr-label{font-size:.7em;line-height:1.3;margin-top:.3em;color:#334155}
@media print{html,body{background:#fff!important}}
`;

/** Render once per page that shows sheets; the sheets themselves only carry class names. */
// Raw, not a text child: React escapes quotes in the built HTML, which breaks hydration.
export const PetSheetStyles = () => <style dangerouslySetInnerHTML={{ __html: PET_SHEET_CSS }} />;

const qrImageSrc = (url: string, size = 240) =>
  `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=0&data=${encodeURIComponent(url)}`;

const PetSheet = ({ pet, variant, orgName, orgLogoSrc, qrUrl, showAdoptionFee = true, contactLine, actions, labels = {} }: PetSheetProps) => {
  const {
    meet = "Meet",
    adoptionFee = "Adoption fee",
    goodWith = "Good with",
    notGoodWith = "Not good with",
    dob = "DOB",
    size = "Size",
    coatLength = "Coat length",
    color = "Color",
    houseTrained = "House trained",
    neutered = "Spayed / neutered",
    vaccinated = "Vaccinated",
    microchipped = "Microchipped",
    yes = "Yes",
    no = "No",
    kids = "Kids",
    dogs = "Dogs",
    cats = "Cats",
    scanToMeet = "Scan to meet {name}",
    noPhoto = "Photo coming soon",
  } = labels;

  const name = pet.name ?? "";
  const breed = [pet.breed, pet.secondaryBreed].filter(Boolean).join(" / ");
  const summary = [pet.gender, resolvePetAgeLabel(pet), pet.weightLabel].filter(Boolean).join(" · ");
  const good = [
    pet.goodWithKids ? kids : null,
    pet.goodWithDogs ? dogs : null,
    pet.goodWithCats ? cats : null,
    ...splitList(pet.goodWithOther),
  ].filter(Boolean) as string[];
  const bad = [
    pet.goodWithKids === false ? kids : null,
    pet.goodWithDogs === false ? dogs : null,
    pet.goodWithCats === false ? cats : null,
    ...splitList(pet.badWithOther),
  ].filter(Boolean) as string[];
  const yn = (value?: boolean) => (typeof value === "boolean" ? (value ? yes : no) : undefined);

  const facts: Array<[string, string | undefined, boolean?]> = [
    [goodWith, good.join(", ") || undefined, good.length > 0],
    [notGoodWith, bad.join(", ") || undefined],
    [dob, formatDob(pet.birthDate)],
    [size, pet.size],
    [coatLength, pet.coatLength],
    [houseTrained, yn(pet.isHouseTrained)],
    [neutered, yn(pet.isSpayedNeutered)],
    [vaccinated, yn(pet.isVaccinated)],
    [microchipped, yn(pet.isMicrochipped)],
    [color, pet.color],
  ];
  // On a slide the photo already shows the coat and color, so those two give their room to the description.
  const hiddenOnSlide = new Set([coatLength, color]);
  const shownFacts = facts.filter(
    (fact): fact is [string, string, boolean | undefined] => Boolean(fact[1]) && !(variant === "slide" && hiddenOnSlide.has(fact[0])),
  );
  const paragraphs = petParagraphs(pet.description ?? pet.summary);
  const fee = showAdoptionFee && pet.adoptionFeeLabel ? formatFee(pet.adoptionFeeLabel) : undefined;

  return (
    <div className={`ps-box ps-${variant}${variant === "flyer" && actions?.length ? " ps-has-actions" : ""}`}>
      <div className="ps-sheet">
        <div className="ps-photo">
          {pet.imageSrc ? (
            <>
              <img src={pet.imageSrc} alt="" aria-hidden="true" className="ps-photo-blur" />
              <img src={pet.imageSrc} alt={pet.imageAlt ?? name} className="ps-photo-img" />
            </>
          ) : (
            <span className="ps-nophoto">{noPhoto}</span>
          )}
        </div>
        <div className="ps-body">
          <div className="ps-head">
            <div style={{ minWidth: 0 }}>
              <p className="ps-kicker">{meet}</p>
              <h2 className="ps-name">{name}</h2>
            </div>
            {fee ? (
              <div className="ps-fee">
                <span className="ps-fee-label">{adoptionFee}</span>
                <span className="ps-fee-amount">{fee}</span>
              </div>
            ) : null}
          </div>
          {summary ? <p className="ps-line">{summary}</p> : null}
          {breed ? <p className="ps-breed">{breed}</p> : null}
          {shownFacts.length ? (
            <dl className="ps-facts">
              {shownFacts.map(([label, value, isGood]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    {isGood ? <span className="ps-ok" aria-hidden="true">✓ </span> : null}
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          {paragraphs.length ? (
            <div className="ps-desc">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          ) : null}
          {variant === "flyer" && actions?.length ? (
            <div className="ps-actions">
              {actions.map((action) => (
                <div key={action.url} className="ps-action">
                  <div>
                    <p className="ps-action-heading">{action.heading}</p>
                    {action.description ? <p className="ps-action-text">{action.description}</p> : null}
                    <span className="ps-action-url">{action.url.replace(/^https?:\/\/(www\.)?/, "")}</span>
                  </div>
                  <img src={qrImageSrc(action.url, 160)} alt={`QR code: ${action.heading}`} />
                </div>
              ))}
            </div>
          ) : null}
          <div className="ps-foot">
            <div className="ps-org">
              {orgLogoSrc ? <img src={orgLogoSrc} alt={`${orgName} logo`} /> : null}
              <div>
                <p className="ps-org-name">{orgName}</p>
                {contactLine ? <p className="ps-org-contact">{contactLine}</p> : null}
              </div>
            </div>
            <div className="ps-qr">
              <img src={qrImageSrc(qrUrl)} alt={`QR code: ${scanToMeet.replace("{name}", name)}`} />
              <p className="ps-qr-label">{scanToMeet.replace("{name}", name)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PetSheet;
