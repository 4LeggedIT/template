import { useTranslation } from "react-i18next";
import AdoptablePetsSection from "@/components/patterns/AdoptablePetsSection";
import { usePetApplyModal } from "@/components/patterns/PetApplyModal";
import StandardSnippet from "@/components/StandardSnippet";
import StandardFiles from "@/components/standards/StandardFiles";
import StandardLocalization from "@/components/standards/StandardLocalization";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import ExampleBlock from "@/components/standards/ExampleBlock";
import CollapsibleSection from "@/components/standards/CollapsibleSection";
import { pawPlacerFeedExample } from "@/data/examples/pawplacer-feed";
import { buildExampleSnippet, rawCode } from "@/lib/example-snippet";

const AdoptablePetsPawPlacerSdkStandardPage = () => {
  const { t } = useTranslation(["adoptablePetsPawPlacerSdk", "adoptablePetsPawPlacerApi", "common"]);
  const title = t("adoptablePetsPawPlacerApi:listings.title");
  const { onApply, modal } = usePetApplyModal({ title: t("adoptablePetsPawPlacerApi:listings.applyTitle") });

  // The cards and their code are the same as the REST feed page; only the source adapter in the sync config differs.
  const snippetExample = buildExampleSnippet({
    component: "AdoptablePetsSection",
    props: { mode: "local", title, localFilters: true, profilePath: "/examples/adoptable-pets", localPets: pawPlacerFeedExample, onApply: rawCode("onApply") },
    imports: ['import { usePetApplyModal } from "@/components/patterns/PetApplyModal";'],
    beforeTag: ['const { onApply, modal } = usePetApplyModal({ title: "Adoption application" });', "{modal}"],
  });

  return (
    <>
      <SEOHead
        title="Adoptable Pets — PawPlacer SDK feed"
        canonicalPath="/standards/adoptable-pets/pawplacer-sdk"
        description="PawPlacer's animals read through PawPlacer's SDK instead of its REST API: the same build-time tool, the same cards, a different source adapter."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("adoptablePetsPawPlacerSdk:hero.title")}
        description={t("adoptablePetsPawPlacerSdk:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("adoptablePetsPawPlacerSdk:breadcrumb.parent"), href: "/standards/adoptable-pets" },
          { label: t("adoptablePetsPawPlacerSdk:breadcrumb.current") },
        ]}
      />

      <section className="container space-y-10 px-4 py-10">
        <ExampleBlock title={t("adoptablePetsPawPlacerSdk:example.title")} description={t("adoptablePetsPawPlacerSdk:example.description")}>
          <AdoptablePetsSection mode="local" title={title} localFilters profilePath="/examples/adoptable-pets" localPets={pawPlacerFeedExample} onApply={onApply} />
          {modal}
        </ExampleBlock>

        <StandardSnippet code={snippetExample} />

        <StandardFiles id="adoptable-pets-pawplacer-sdk" />

        <CollapsibleSection card title={t("adoptablePetsPawPlacerSdk:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            {(t("adoptablePetsPawPlacerSdk:standard.items", { returnObjects: true }) as string[]).map((item) => (
              <p key={item}>- {item}</p>
            ))}
          </div>
        </CollapsibleSection>

        <StandardLocalization ns="adoptablePetsPawPlacerSdk" />
      </section>
    </>
  );
};

export default AdoptablePetsPawPlacerSdkStandardPage;
