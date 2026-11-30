import { useTranslation } from "react-i18next";
import AdoptablePetsSection from "@/components/patterns/AdoptablePetsSection";
import StandardSnippet from "@/components/StandardSnippet";
import StandardFiles from "@/components/standards/StandardFiles";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import {
  AFV_ADOPT_A_PET_SHELTER_ID,
  AFV_ADOPT_A_PET_URL,
  AFV_GETBUDDY_URL,
  AFV_PETFINDER_URL,
} from "@/data/afv-example-org";
import { buildExampleSnippet } from "@/lib/example-snippet";
import CollapsibleSection from "@/components/standards/CollapsibleSection";

const AdoptablePetsAdoptAPetEmbedStandardPage = () => {
  const { t } = useTranslation(["adoptablePetsAdoptAPetEmbed", "common"]);

  const snippetExample = buildExampleSnippet({
    component: "AdoptablePetsSection",
    props: {
      mode: "adoptapet-embed",
      adoptAPet: { listingsUrl: AFV_ADOPT_A_PET_URL, shelterId: AFV_ADOPT_A_PET_SHELTER_ID, scrollerWidth: 900, scrollerHeight: 520, petfinderUrl: AFV_PETFINDER_URL, getbuddyUrl: AFV_GETBUDDY_URL },
    },
  });

  return (
    <>
      <SEOHead
        title="Adoptable Pets — Adopt-a-Pet embed"
        canonicalPath="/standards/adoptable-pets/adopt-a-pet-embed"
        description="AdoptablePetsSection in adoptapet mode: an Adopt-a-Pet shelter page linked out, with an optional live widget."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("adoptablePetsAdoptAPetEmbed:hero.title")}
        description={t("adoptablePetsAdoptAPetEmbed:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("adoptablePetsAdoptAPetEmbed:breadcrumb.parent"), href: "/standards/adoptable-pets" },
          { label: t("adoptablePetsAdoptAPetEmbed:breadcrumb.current") },
        ]}
      />

      <section className="container space-y-10 px-4 py-10">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("adoptablePetsAdoptAPetEmbed:example.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("adoptablePetsAdoptAPetEmbed:example.description")}</p>
          <p className="text-sm text-muted-foreground">{t("adoptablePetsAdoptAPetEmbed:disclosure")}</p>
          <AdoptablePetsSection
            mode="adoptapet-embed"
            adoptAPet={{
              title: t("adoptablePetsAdoptAPetEmbed:adoptAPet.title"),
              listingsUrl: AFV_ADOPT_A_PET_URL,
              shelterId: AFV_ADOPT_A_PET_SHELTER_ID,
              scrollerWidth: 900,
              scrollerHeight: 520,
              petfinderUrl: AFV_PETFINDER_URL,
              getbuddyUrl: AFV_GETBUDDY_URL,
            }}
            footerCta={{ label: t("adoptablePetsAdoptAPetEmbed:footerCta.label"), href: "https://example.org/forms/adopt", external: true }}
          />
        </div>

        <StandardSnippet code={snippetExample} />

        <StandardFiles id="adoptable-pets-adopt-a-pet-embed" />

        <CollapsibleSection card title={t("adoptablePetsAdoptAPetEmbed:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            {(t("adoptablePetsAdoptAPetEmbed:standard.items", { returnObjects: true }) as string[]).map((item) => (
              <p key={item}>- {item}</p>
            ))}
          </div>
        </CollapsibleSection>
      </section>
    </>
  );
};

export default AdoptablePetsAdoptAPetEmbedStandardPage;
