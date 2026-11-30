import { useTranslation } from "react-i18next";
import AdoptablePetsSection from "@/components/patterns/AdoptablePetsSection";
import StandardSnippet from "@/components/StandardSnippet";
import StandardFiles from "@/components/standards/StandardFiles";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import {
  AFV_ADOPT_A_PET_URL,
  AFV_GETBUDDY_URL,
  AFV_PETFINDER_ORG_ID,
  AFV_PETFINDER_URL,
} from "@/data/afv-example-org";
import { buildExampleSnippet } from "@/lib/example-snippet";
import CollapsibleSection from "@/components/standards/CollapsibleSection";

const AdoptablePetsPetfinderEmbedStandardPage = () => {
  const { t } = useTranslation(["adoptablePetsPetfinderEmbed", "common"]);

  const snippetExample = buildExampleSnippet({
    component: "AdoptablePetsSection",
    props: {
      mode: "petfinder-embed",
      petfinder: { organizationIds: [AFV_PETFINDER_ORG_ID], petfinderUrl: AFV_PETFINDER_URL, adoptAPetUrl: AFV_ADOPT_A_PET_URL, getbuddyUrl: AFV_GETBUDDY_URL },
    },
  });

  return (
    <>
      <SEOHead
        title="Adoptable Pets — Petfinder embed"
        canonicalPath="/standards/adoptable-pets/petfinder-embed"
        description="AdoptablePetsSection in petfinder mode: Petfinder's own pet-scroller widget, keyed off an organization ID."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("adoptablePetsPetfinderEmbed:hero.title")}
        description={t("adoptablePetsPetfinderEmbed:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("adoptablePetsPetfinderEmbed:breadcrumb.parent"), href: "/standards/adoptable-pets" },
          { label: t("adoptablePetsPetfinderEmbed:breadcrumb.current") },
        ]}
      />

      <section className="container space-y-10 px-4 py-10">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("adoptablePetsPetfinderEmbed:example.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("adoptablePetsPetfinderEmbed:example.description")}</p>
          <p className="text-sm text-muted-foreground">{t("adoptablePetsPetfinderEmbed:disclosure")}</p>
          <AdoptablePetsSection
            mode="petfinder-embed"
            petfinder={{
              organizationIds: [AFV_PETFINDER_ORG_ID],
              petfinderUrl: AFV_PETFINDER_URL,
              adoptAPetUrl: AFV_ADOPT_A_PET_URL,
              getbuddyUrl: AFV_GETBUDDY_URL,
            }}
            footerCta={{ label: t("adoptablePetsPetfinderEmbed:footerCta.label"), href: "https://example.org/forms/adopt", external: true }}
          />
        </div>

        <StandardSnippet code={snippetExample} />

        <StandardFiles id="adoptable-pets-petfinder-embed" />

        <CollapsibleSection card title={t("adoptablePetsPetfinderEmbed:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            {(t("adoptablePetsPetfinderEmbed:standard.items", { returnObjects: true }) as string[]).map((item) => (
              <p key={item}>- {item}</p>
            ))}
          </div>
        </CollapsibleSection>
      </section>
    </>
  );
};

export default AdoptablePetsPetfinderEmbedStandardPage;
