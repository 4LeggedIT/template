/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/PetMedicalRecordSection.tsx
 * Change it there, then sync it to every site.
 */
import "@/styles/documents.css";
import type { PrintableDocConfig } from "@/components/patterns/printable-doc-config";
import DocumentToolbar from "@/components/patterns/DocumentToolbar";

const Field = ({ label, wide = false }: { label: string; wide?: boolean }) => (
  <div className={wide ? "med-field med-field-wide" : "med-field"}>
    <div className="med-line"></div>
    <div className="med-label">{label}</div>
  </div>
);

const Check = ({ label }: { label: string }) => (
  <label className="med-check"><span></span>{label}</label>
);

const Panel = ({ title, children, cover = false }: { title?: string; children: React.ReactNode; cover?: boolean }) => (
  <section className={cover ? "med-panel med-cover-panel" : "med-panel"}>
    {title ? <div className="med-panel-title">{title}</div> : null}
    {children}
  </section>
);

const MedicalTable = ({ headers, rows }: { headers: string[]; rows: number }) => (
  <table className="med-table">
    <thead>
      <tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr>
    </thead>
    <tbody>
      {Array.from({ length: rows }).map((_, index) => (
        <tr key={index}>{headers.map((header) => <td key={header}></td>)}</tr>
      ))}
    </tbody>
  </table>
);

const StickerTable = ({ rows }: { rows: number }) => (
  <table className="med-table med-sticker-table">
    <thead>
      <tr>
        <th>Vaccine sticker</th>
        <th>Given / next due</th>
      </tr>
    </thead>
    <tbody>
      {Array.from({ length: rows }).map((_, index) => (
        <tr key={index}>
          <td></td>
          <td>
            <div className="med-sticker-date">Given</div>
            <div className="med-sticker-date">Due</div>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

/** One row per treatment: its own date and its own product, since the product can change from one date to the next. */
const TreatmentLog = ({ rows }: { rows: number }) => (
  <div className="med-treatment-log">
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="med-treatment-row">
        <div className="med-date-cell">Date</div>
        <div className="med-date-cell">Product</div>
      </div>
    ))}
  </div>
);

const Page = ({ children }: { children: React.ReactNode }) => (
  <section className="doc-page med-trifold-page">
    <div className="med-trifold-grid">{children}</div>
  </section>
);

type PetMedicalRecordSectionProps = {
  config: PrintableDocConfig;
  revisionDate?: string;
};

const PetMedicalRecordSection = ({ config, revisionDate }: PetMedicalRecordSectionProps) => {
  const { orgName, logoSrc, contact } = config;
  const cleanUrl = contact.website.replace(/^https?:\/\//, "");

  return (
    <div className="doc-body pet-medical-record-doc">
      {/* Raw, not text children: React HTML-escapes text in SSR ('"' -> &quot;), and browsers do not decode entities inside <style>, so the client text never matches (hydration #425). */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @page { size: letter landscape; margin: 0.28in; }

        .pet-medical-record-doc {
          background: #fff;
          color: var(--doc-dark, hsl(212,30%,20%));
          font-family: 'Segoe UI', system-ui, Arial, sans-serif;
        }

        .med-print-actions {
          align-items: center;
          color: var(--doc-gray, hsl(212,15%,45%));
          display: flex;
          font-size: 9pt;
          gap: 10px;
          margin: 20px auto -8px;
          max-width: 11in;
        }

        .med-trifold-page {
          box-sizing: border-box;
          height: 8in;
          max-width: 11in;
          padding: 0.24in 0.28in;
          position: relative;
          width: 11in;
        }

        .med-trifold-page {
          break-after: page;
          page-break-after: always;
        }

        .med-trifold-page:last-child {
          break-after: auto;
          page-break-after: auto;
        }

        .med-trifold-grid {
          display: grid;
          gap: 0;
          /* Folds are thirds of the 11in sheet, not of the printable area: the outer columns give up the 0.28in page margin so each dashed line lands exactly on a fold. */
          grid-template-columns: calc(11in / 3 - 0.28in) calc(11in / 3) calc(11in / 3 - 0.28in);
          height: 100%;
        }

        .med-panel {
          border-left: 1px dashed var(--doc-border, hsl(30,20%,84%));
          display: flex;
          flex-direction: column;
          gap: 0.08in;
          min-width: 0;
          padding: 0.12in 0.28in 0.08in;
          position: relative;
        }

        /* The page margin already supplies the outer edge, so all three panels keep the same content width. */
        .med-panel:first-child { border-left: 0; padding-left: 0; }
        .med-panel:last-child { padding-right: 0; }

        .med-cover-panel {
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .med-logo {
          height: 1.5in;
          max-width: 100%;
          object-fit: contain;
          width: auto;
        }

        .med-cover-title {
          color: var(--doc-dark, hsl(212,30%,20%));
          font-size: 25pt;
          font-weight: 850;
          letter-spacing: 0;
          line-height: 1.05;
          margin: 0.08in 0 0;
        }

        .med-cover-copy {
          color: var(--doc-gray, hsl(212,15%,45%));
          font-size: 8.3pt;
          line-height: 1.35;
          margin: 0;
        }

        .med-panel-title {
          -webkit-print-color-adjust: exact;
          background: var(--doc-dark, hsl(212,30%,20%));
          color: #fff;
          print-color-adjust: exact;
          font-size: 7.2pt;
          font-weight: 850;
          letter-spacing: 0.08em;
          line-height: 1.2;
          padding: 4px 7px;
          text-transform: uppercase;
        }

        .med-field-grid {
          display: grid;
          gap: 0.07in 0.09in;
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .med-field-grid-single {
          display: grid;
          gap: 0.07in;
        }

        .med-field-wide { grid-column: 1 / -1; }

        .med-line {
          border-bottom: 1.4px solid var(--doc-dark, hsl(212,30%,20%));
          height: 0.18in;
        }

        .med-label {
          color: var(--doc-gray, hsl(212,15%,45%));
          font-size: 6.8pt;
          font-weight: 800;
          letter-spacing: 0.03em;
          margin-top: 2px;
          text-transform: uppercase;
        }

        .med-check-row {
          display: flex;
          flex-wrap: wrap;
          gap: 0.05in 0.1in;
          justify-content: center;
        }

        .med-check {
          align-items: center;
          color: var(--doc-dark, hsl(212,30%,20%));
          display: inline-flex;
          font-size: 8pt;
          font-weight: 700;
          gap: 4px;
          white-space: nowrap;
        }

        .med-check span {
          border: 1.2px solid var(--doc-dark, hsl(212,30%,20%));
          display: inline-block;
          height: 10px;
          width: 10px;
        }

        .med-contact-card {
          background: var(--doc-primary-light, hsl(30, 45%, 97%));
          border: 1px solid var(--doc-border, hsl(30,20%,84%));
          border-radius: 4px;
          color: var(--doc-dark, hsl(212,30%,20%));
          font-size: 8pt;
          line-height: 1.35;
          padding: 0.08in;
        }

        .med-contact-card strong {
          color: var(--doc-dark, hsl(212,30%,20%));
          display: block;
          font-size: 8.2pt;
          margin-bottom: 2px;
        }

        .med-emergency-note {
          background: var(--doc-primary-light, hsl(30, 55%, 96%));
          border-left: 4px solid var(--doc-accent, hsl(30,50%,64%));
          color: var(--doc-dark, hsl(212,30%,20%));
          font-size: 8pt;
          font-weight: 700;
          line-height: 1.35;
          padding: 0.08in;
          text-align: left;
        }

        .med-emergency-contact {
          border-top: 1px solid var(--doc-border, hsl(30,20%,84%));
          color: var(--doc-dark, hsl(212,30%,20%));
          font-size: 7.8pt;
          font-weight: 700;
          line-height: 1.35;
          margin-top: 0.07in;
          padding-top: 0.06in;
        }

        .med-emergency-contact strong {
          color: var(--doc-dark, hsl(212,30%,20%));
          display: block;
          font-size: 8.2pt;
        }

        .med-table {
          border-collapse: collapse;
          table-layout: fixed;
          width: 100%;
        }

        .med-table th {
          background: var(--doc-primary-light, hsl(30,45%,90%));
          border: 1px solid var(--doc-border, hsl(30,20%,84%));
          color: var(--doc-dark, hsl(212,30%,20%));
          font-size: 6.4pt;
          line-height: 1.15;
          padding: 3px;
          text-align: left;
        }

        .med-table td {
          border: 1px solid var(--doc-border, hsl(30,20%,84%));
          height: 0.25in;
        }

        .med-sticker-table { table-layout: fixed; }
        .med-sticker-table th:first-child { width: 2.05in; }
        .med-sticker-table tr { break-inside: avoid; page-break-inside: avoid; }
        .med-sticker-table td { height: 1.05in; padding: 0; vertical-align: top; }
        .med-sticker-date {
          border-bottom: 1px dotted var(--doc-gray, hsl(212,15%,45%));
          color: var(--doc-gray, hsl(212,15%,45%));
          font-size: 6.4pt;
          height: 0.5in;
          padding: 3px;
        }

        .med-treatment-log { display: grid; }

        .med-treatment-row {
          break-inside: avoid;
          display: grid;
          gap: 0 0.1in;
          grid-template-columns: 0.95in minmax(0, 1fr);
        }

        .med-date-cell {
          border-bottom: 1px dotted var(--doc-gray, hsl(212,15%,45%));
          color: var(--doc-gray, hsl(212,15%,45%));
          font-size: 6.8pt;
          font-weight: 800;
          height: 0.36in;
          line-height: 0.2in;
        }

        .med-note-box {
          border: 1px solid var(--doc-border, hsl(30,20%,84%));
          border-radius: 4px;
          flex: 1;
          /* Size containment keeps the surplus rules from stretching the panel. */
          contain: size;
          min-height: 0.48in;
          overflow: hidden;
        }

        /* Real borders, not a repeating gradient: Chrome's PDF output drops a band of gradient lines. */
        .med-note-rule {
          border-bottom: 1px solid var(--doc-border, hsl(30,20%,84%));
          box-sizing: border-box;
          height: 0.32in;
        }

        .med-small-copy {
          color: var(--doc-gray, hsl(212,15%,45%));
          font-size: 7pt;
          line-height: 1.3;
          margin: 0;
        }

        .med-footer {
          border-top: 1px solid var(--doc-border, hsl(30,20%,84%));
          color: var(--doc-gray, hsl(212,15%,45%));
          font-size: 6.8pt;
          margin-top: auto;
          padding-top: 0.05in;
        }

        @media print {
          .pet-medical-record-doc {
            background: #fff;
            min-height: 0;
          }

          .pet-medical-record-doc .doc-page {
            box-shadow: none;
            margin: 0;
            max-width: 100%;
          }

          .med-trifold-page {
            height: 7.94in;
            padding-left: 0;
            padding-right: 0;
            width: 10.44in;
          }

          /* Double-sided landscape: printers flip the sheet on its long edge by default, which leaves the back side upside down. Turning page 2 half a turn makes the default come out upright, with each back panel still behind its intended front panel. */
          .med-trifold-page:last-of-type {
            transform: rotate(180deg);
          }
        }
      `,
        }}
      />

      <DocumentToolbar
        title="Pet Medical Record"
        description="A fold-out record where adopters keep their pet's vaccines and medical history."
        printLabel="Print Medical Record"
        note="Print double-sided on Letter landscape, flipping on the long edge (the usual default), then fold into thirds."
      />

      <Page>
        <Panel title="Pets Information">
          <div className="med-field-grid">
            <Field label="Breed / mix" wide />
            <Field label="Color / markings" wide />
            <Field label="DOB / age" />
            <Field label="Weight" />
            <Field label="Gender" />
            <Field label="License / tag #" />
            <Field label="Microchip #" wide />
          </div>
          <div className="med-check-row" style={{ justifyContent: "flex-start" }}>
            <Check label="Spayed / neutered" />
          </div>
          <div className="med-panel-title" style={{ marginTop: "0.02in" }}>Contact Info</div>
          <div className="med-field-grid">
            <Field label="Name" wide />
            <Field label="Primary phone" />
            <Field label="Alternate phone" />
            <Field label="Email" wide />
          </div>
          <div className="med-panel-title" style={{ marginTop: "0.02in" }}>Vet Info</div>
          <div className="med-field-grid">
            <Field label="Primary vet / clinic" wide />
            <Field label="Clinic address" wide />
            <Field label="Vet phone" />
            <Field label="Emergency vet phone" />
            <Field label="Emergency vet" wide />
          </div>
        </Panel>

        <Panel title="Notes">
          <div className="med-note-box">
            {Array.from({ length: 24 }).map((_, index) => <div key={index} className="med-note-rule"></div>)}
          </div>
          <p className="med-small-copy">
            Keep this record with adoption paperwork, vaccine receipts, and medication instructions.
          </p>
          {revisionDate ? <div className="med-footer">Pet Medical Record - Rev. {revisionDate}</div> : null}
        </Panel>

        <Panel cover>
          <img src={logoSrc} alt={orgName} className="med-logo" />
          <h1 className="med-cover-title">Pet Medical Record</h1>
          <div className="med-field-grid-single" style={{ width: "100%", marginTop: "0.08in" }}>
            <Field label="Pet name" />
          </div>
          <div className="med-emergency-note">
            In an emergency, contact the pet's veterinary clinic first. If this pet is in foster care, notify {orgName} as soon as possible.
            <div className="med-emergency-contact">
              <strong>{orgName}</strong>
              {contact.phoneDisplay ? <>{contact.phoneDisplay}<br /></> : null}
              {contact.email ? <>{contact.email}<br /></> : null}
              {cleanUrl}
            </div>
          </div>
        </Panel>
      </Page>

      <Page>
        <Panel title="Vaccination Record">
          <StickerTable rows={6} />
          <p className="med-small-copy">Affix each vial label and write the dates.</p>
        </Panel>

        <Panel title="Vaccination Record (cont.)">
          <StickerTable rows={6} />
        </Panel>

        <Panel title="Flea & Tick Treatment">
          <TreatmentLog rows={12} />
          <div className="med-panel-title" style={{ marginTop: "0.04in" }}>Deworming</div>
          <TreatmentLog rows={5} />
        </Panel>
      </Page>
    </div>
  );
};

export default PetMedicalRecordSection;
