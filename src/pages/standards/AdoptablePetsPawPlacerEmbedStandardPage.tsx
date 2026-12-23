import { useTranslation } from "react-i18next";
import AdoptablePetsSection from "@/components/patterns/AdoptablePetsSection";
import StandardSnippet from "@/components/StandardSnippet";
import StandardFiles from "@/components/standards/StandardFiles";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import { buildExampleSnippet } from "@/lib/example-snippet";
import CollapsibleSection from "@/components/standards/CollapsibleSection";
import { FPS_ADOPT_A_PET_URL, FPS_GETBUDDY_URL, FPS_PAWPLACER_ORG_ID, FPS_PETFINDER_URL } from "@/data/fps-example-org";

const AdoptablePetsPawPlacerEmbedStandardPage = () => {
  const { t } = useTranslation(["adoptablePetsPawPlacerEmbed", "common"]);

  const snippetExample = buildExampleSnippet({
    component: "AdoptablePetsSection",
    props: {
      mode: "pawplacer-embed",
      pawPlacer: {
        organizationId: FPS_PAWPLACER_ORG_ID,
        petfinderUrl: FPS_PETFINDER_URL,
        adoptAPetUrl: FPS_ADOPT_A_PET_URL,
        getbuddyUrl: FPS_GETBUDDY_URL,
      },
    },
  });

  return (
    <>
      <SEOHead
        title="Adoptable Pets — PawPlacer embed"
        canonicalPath="/standards/adoptable-pets/pawplacer-embed"
        description="AdoptablePetsSection in pawplacer mode: PawPlacer's live listings widget, keyed off an organization ID."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("adoptablePetsPawPlacerEmbed:hero.title")}
        description={t("adoptablePetsPawPlacerEmbed:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("adoptablePetsPawPlacerEmbed:breadcrumb.parent"), href: "/standards/adoptable-pets" },
          { label: t("adoptablePetsPawPlacerEmbed:breadcrumb.current") },
        ]}
      />

      <section className="container space-y-10 px-4 py-10">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("adoptablePetsPawPlacerEmbed:example.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("adoptablePetsPawPlacerEmbed:example.description")}</p>
          <p className="text-sm text-muted-foreground">{t("adoptablePetsPawPlacerEmbed:disclosure")}</p>
          <AdoptablePetsSection
            mode="pawplacer-embed"
            pawPlacer={{
              organizationId: FPS_PAWPLACER_ORG_ID,
              petfinderUrl: FPS_PETFINDER_URL,
              adoptAPetUrl: FPS_ADOPT_A_PET_URL,
              getbuddyUrl: FPS_GETBUDDY_URL,
            }}
            footerCta={{ label: t("adoptablePetsPawPlacerEmbed:footerCta.label"), href: "https://example.org/forms/adopt", external: true }}
          />
        </div>

        <StandardSnippet code={snippetExample} />

        <StandardFiles id="adoptable-pets-pawplacer-embed" />

        <CollapsibleSection card title={t("adoptablePetsPawPlacerEmbed:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            {(t("adoptablePetsPawPlacerEmbed:standard.items", { returnObjects: true }) as string[]).map((item) => (
              <p key={item}>- {item}</p>
            ))}
          </div>
        </CollapsibleSection>
      </section>
    </>
  );
};

export default AdoptablePetsPawPlacerEmbedStandardPage;
