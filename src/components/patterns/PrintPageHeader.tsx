/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/PrintPageHeader.tsx
 * Change it there, then sync it to every site.
 */
import DocumentToolbar from "@/components/patterns/DocumentToolbar";

type PrintPageHeaderProps = {
  buttonLabel: string;
  instructions: string;
  /** Page title. New pages should use `DocumentToolbar` directly; this is the old two-prop header, kept so existing callers still work. */
  title?: string;
  description?: string;
  onPrint?: () => void;
  disabled?: boolean;
};

/** The original print header (an instruction line and a Print button). Now a thin wrapper over `DocumentToolbar`, so it matches every other document header. */
const PrintPageHeader = ({ buttonLabel, instructions, title = "", description, onPrint, disabled = false }: PrintPageHeaderProps) => (
  <DocumentToolbar title={title} description={description} printLabel={buttonLabel} onPrint={onPrint} printDisabled={disabled} note={instructions} />
);

export default PrintPageHeader;
