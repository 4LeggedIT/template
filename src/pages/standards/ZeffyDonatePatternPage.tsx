import { useTranslation } from "react-i18next";
import StandardSnippet from "@/components/StandardSnippet";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import ZeffyDonateEmbed from "@/components/patterns/ZeffyDonateEmbed";
import CollapsibleSection from "@/components/standards/CollapsibleSection";
import StandardFiles from "@/components/standards/StandardFiles";

const snippetExample = `import ZeffyDonateEmbed from "@/components/patterns/ZeffyDonateEmbed";

<ZeffyDonateEmbed formSlug="your-zeffy-form-slug" title="Donate" height={900} />`;

const ZeffyDonatePatternPage = () => {
  const { t } = useTranslation(["zeffyDonate", "common"]);

  return (
    <>
      <SEOHead
        title="Zeffy Donate Pattern"
        canonicalPath="/standards/zeffy-donate"
        description="Zeffy donation form embed standard and no-JS-safe fallback guidance, so donors always have a working link even if the form cannot load."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("zeffyDonate:hero.title")}
        description={t("zeffyDonate:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("zeffyDonate:breadcrumb") },
        ]}
      />

      <section className="container space-y-10 px-4 py-10">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("zeffyDonate:example.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("zeffyDonate:example.description")}</p>
          <ZeffyDonateEmbed className="max-w-md" formSlug="DUMMY-FORM-SLUG-EXAMPLE-ONLY" />
          <p className="text-sm text-muted-foreground">{t("zeffyDonate:example.configNote")}</p>
        </div>

        <StandardSnippet code={snippetExample} />

        <StandardFiles id="zeffy-donate" />

        <CollapsibleSection card title={t("zeffyDonate:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            {(t("zeffyDonate:standard.items", { returnObjects: true }) as string[]).map((item) => (
              <p key={item}>- {item}</p>
            ))}
          </div>
        </CollapsibleSection>
      </section>
    </>
  );
};

export default ZeffyDonatePatternPage;
