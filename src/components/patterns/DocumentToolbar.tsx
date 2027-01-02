/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/DocumentToolbar.tsx
 * Change it there, then sync it to every site.
 */
import type { ReactNode } from "react";

/**
 * The one header every printable document and tool page (/documents/...) starts with, so they all look alike:
 *
 *   Title
 *   One-line description
 *   [controls: pickers, fields]  [Primary action]  [secondary actions]
 *   Print note (paper, orientation, how to feed the sheet)
 *
 * White, bottom border only, and it never prints. Wording comes from the page (props / labels).
 */
export type DocumentToolbarProps = {
  title: string;
  /** One line under the title. */
  description?: string;
  /** Pickers and fields (wrap each in `ToolbarField`). They sit left of the actions and wrap on narrow screens. */
  children?: ReactNode;
  /** The primary button's text, for example "Print flyer". Leave out for a page whose action is not printing. */
  printLabel?: string;
  onPrint?: () => void;
  printDisabled?: boolean;
  /** Extra buttons after the primary one (wrap each in `ToolbarButton variant="secondary"`). */
  actions?: ReactNode;
  /** Small gray line last, for example "Print on Letter paper in portrait orientation." */
  note?: string;
};

const TOOLBAR_CSS = `
.dt-root{background:#fff;border-bottom:1px solid #e5e7eb;font-family:'Segoe UI',system-ui,Arial,sans-serif;padding:24px 16px}
.dt-inner{max-width:960px;margin:0 auto}
.dt-title{font-size:28px;font-weight:800;line-height:1.2;margin:0 0 4px;color:#111827}
.dt-desc{font-size:14px;color:#6b7280;margin:0}
.dt-row{display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px;margin-top:16px}
.dt-field{display:block;font-size:13px;min-width:200px}
.dt-field>span{display:block;margin-bottom:4px;color:#6b7280}
.dt-field-wide{flex:1 1 100%}
.dt-field textarea{width:100%;border:1px solid #d1d5db;border-radius:6px;padding:8px 10px;font-size:14px;font-family:inherit;background:#fff;color:#111827;min-height:96px;resize:vertical}
.dt-checks{display:flex;flex-wrap:wrap;gap:6px 18px;flex:1 1 100%;font-size:13px;font-weight:600;color:#111827}
.dt-checks label{display:inline-flex;align-items:center;gap:6px}
.dt-field select,.dt-field input[type=text],.dt-field input[type=email],.dt-field input[type=file],.dt-field input:not([type]){width:100%;border:1px solid #d1d5db;border-radius:6px;padding:8px 10px;font-size:14px;font-family:inherit;background:#fff;color:#111827}
.dt-btn{border-radius:6px;cursor:pointer;font-size:14px;font-weight:700;padding:10px 20px;font-family:inherit;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.dt-btn[disabled]{opacity:.5;cursor:not-allowed}
.dt-btn-primary{background:hsl(var(--primary,199 89% 35%));color:#fff;border:1px solid transparent}
.dt-btn-secondary{background:#fff;color:#111827;border:1px solid #d1d5db;font-weight:600}
.dt-note{font-size:12.5px;color:#6b7280;margin:12px 0 0;line-height:1.45}
@media print{.dt-root{display:none!important}}
`;

export const ToolbarField = ({ label, children, wide = false }: { label: string; children: ReactNode; wide?: boolean }) => (
  <label className={wide ? "dt-field dt-field-wide" : "dt-field"}>
    <span>{label}</span>
    {children}
  </label>
);

export const ToolbarButton = ({
  children,
  onClick,
  disabled,
  variant = "secondary",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary";
}) => (
  <button type="button" className={`dt-btn dt-btn-${variant}`} onClick={onClick} disabled={disabled}>
    {children}
  </button>
);

const DocumentToolbar = ({ title, description, children, printLabel, onPrint = () => window.print(), printDisabled = false, actions, note }: DocumentToolbarProps) => (
  <header className="dt-root no-print">
    {/* Raw, not a text child: React escapes quotes in the built HTML, which breaks hydration. */}
    <style dangerouslySetInnerHTML={{ __html: TOOLBAR_CSS }} />
    <div className="dt-inner">
      {title ? <h1 className="dt-title">{title}</h1> : null}
      {description ? <p className="dt-desc">{description}</p> : null}
      {children || printLabel || actions ? (
        <div className="dt-row">
          {children}
          {printLabel ? (
            <ToolbarButton variant="primary" onClick={onPrint} disabled={printDisabled}>
              {printLabel}
            </ToolbarButton>
          ) : null}
          {actions}
        </div>
      ) : null}
      {note ? <p className="dt-note">{note}</p> : null}
    </div>
  </header>
);

export default DocumentToolbar;
