import { useTranslation } from "react-i18next";
import CollapsibleSection from "@/components/standards/CollapsibleSection";
import patternFiles from "@/data/generated/pattern-files.json";

type Manifest = {
  files: Record<"patterns" | "ui" | "lib" | "types" | "other", string[]>;
  tools: string[];
  packages: string[];
  csp: Record<string, string[]>;
  env: string[];
  config: string[];
  scripts: string[];
  data: string[];
};

const manifests = patternFiles as Record<string, Manifest>;
const fileGroups = ["patterns", "ui", "lib", "types", "other"] as const;
const cspKinds = ["scriptSrc", "connectSrc", "frameSrc", "imgSrc"] as const;

const List = ({ title, items }: { title: string; items: string[] }) =>
  items.length ? (
    <div className="space-y-1">
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="space-y-0.5 text-xs text-muted-foreground">
        {items.map((item) => (
          <li key={item}>
            <code className="break-all">{item}</code>
          </li>
        ))}
      </ul>
    </div>
  ) : null;

/**
 * The "Files to install" card on a `/standards/*` page. Template-only. Reads
 * `src/data/generated/pattern-files.json` (made by `tools/gen-pattern-files.mjs` from the import graph and the CSP registry).
 */
const StandardFiles = ({ id }: { id: string }) => {
  const { t } = useTranslation("common");
  const manifest = manifests[id];
  if (!manifest) throw new Error(`StandardFiles: no manifest for "${id}" (run npm run gen:pattern-files)`);
  const hasCsp = cspKinds.some((kind) => manifest.csp[kind]?.length);

  return (
    <CollapsibleSection card title={t("files.title")}>
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">{t("files.description")}</p>
        <div className="grid gap-4 md:grid-cols-2">
          {fileGroups.map((group) => (
            <List key={group} title={t(`files.${group}`)} items={manifest.files[group]} />
          ))}
          <List title={t("files.tools")} items={manifest.tools} />
          <List title={t("files.packages")} items={manifest.packages} />
          <List title={t("files.env")} items={manifest.env} />
          <List title={t("files.config")} items={manifest.config} />
          <List title={t("files.scripts")} items={manifest.scripts} />
          <List title={t("files.data")} items={manifest.data} />
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">{t("files.csp")}</h3>
          {hasCsp ? (
            <div className="grid gap-4 md:grid-cols-2">
              {cspKinds.map((kind) => (
                <List key={kind} title={t(`files.${kind}`)} items={manifest.csp[kind] ?? []} />
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">{t("files.none")}</p>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{t("files.staticNote")}</p>
      </div>
    </CollapsibleSection>
  );
};

export default StandardFiles;
