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

const AdoptablePetsPawPlacerApiStandardPage = () => {
  const { t } = useTranslation(["adoptablePetsPawPlacerApi", "common"]);
  const title = t("adoptablePetsPawPlacerApi:listings.title");
  // The example links point at example.org, so every click follows the link; a PawPlacer application URL opens the modal.
  const { onApply, modal } = usePetApplyModal({ title: t("adoptablePetsPawPlacerApi:listings.applyTitle") });

  const snippetExample = buildExampleSnippet({
    component: "AdoptablePetsSection",
    props: { mode: "local", title, localFilters: true, showAlias: true, profilePath: "/examples/adoptable-pets", localPets: pawPlacerFeedExample, onApply: rawCode("onApply") },
    imports: ['import { usePetApplyModal } from "@/components/patterns/PetApplyModal";'],
    beforeTag: ['const { onApply, modal } = usePetApplyModal({ title: "Adoption application" });', "{modal}"],
  });

  return (
    <>
      <SEOHead
        title="Adoptable Pets — PawPlacer feed"
        canonicalPath="/standards/adoptable-pets/pawplacer-api"
        description="AdoptablePetsSection in local mode, fed from PawPlacer's API by a build-time tool: the site's own cards, with no PawPlacer embed script."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("adoptablePetsPawPlacerApi:hero.title")}
        description={t("adoptablePetsPawPlacerApi:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("adoptablePetsPawPlacerApi:breadcrumb.parent"), href: "/standards/adoptable-pets" },
          { label: t("adoptablePetsPawPlacerApi:breadcrumb.current") },
        ]}
      />

      <section className="container space-y-10 px-4 py-10">
        <ExampleBlock title={t("adoptablePetsPawPlacerApi:example.title")} description={t("adoptablePetsPawPlacerApi:example.description")}>
          <AdoptablePetsSection mode="local" title={title} localFilters showAlias profilePath="/examples/adoptable-pets" localPets={pawPlacerFeedExample} onApply={onApply} />
          {modal}
        </ExampleBlock>

        <StandardSnippet code={snippetExample} />

        <StandardFiles id="adoptable-pets-pawplacer-api" />

        <CollapsibleSection card title={t("adoptablePetsPawPlacerApi:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            {(t("adoptablePetsPawPlacerApi:standard.items", { returnObjects: true }) as string[]).map((item) => (
              <p key={item}>- {item}</p>
            ))}
          </div>
        </CollapsibleSection>

        <StandardLocalization ns="adoptablePetsPawPlacerApi" />
      </section>
    </>
  );
};

export default AdoptablePetsPawPlacerApiStandardPage;
