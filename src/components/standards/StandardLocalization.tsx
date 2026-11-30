import { useTranslation } from "react-i18next";
import CollapsibleSection from "@/components/standards/CollapsibleSection";

/**
 * The "Localization" card on a `/standards/*` page: what a bilingual site must do with this pattern, as plain rules from
 * `<ns>:localization.items`. Template-only. Collapsed like Snippet, Requirements and Usage rules.
 */
const StandardLocalization = ({ ns }: { ns: string }) => {
  const { t } = useTranslation([ns, "common"]);
  const items = t(`${ns}:localization.items`, { returnObjects: true }) as string[];

  return (
    <CollapsibleSection card title={t("common:localization.title")}>
      <div className="space-y-3 break-words text-sm text-muted-foreground">
        <p>{t("common:localization.description")}</p>
        <div className="space-y-2">
          {items.map((item) => (
            <p key={item}>- {item}</p>
          ))}
        </div>
      </div>
    </CollapsibleSection>
  );
};

export default StandardLocalization;
