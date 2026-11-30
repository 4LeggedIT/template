import { useTranslation } from "react-i18next";
import AdoptablePetsSection from "@/components/patterns/AdoptablePetsSection";
import StandardSnippet from "@/components/StandardSnippet";
import StandardFiles from "@/components/standards/StandardFiles";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import {
  AFV_ADOPT_A_PET_URL,
  AFV_GETBUDDY_ORG_ID,
  AFV_GETBUDDY_URL,
  AFV_PETFINDER_URL,
} from "@/data/afv-example-org";
import { buildExampleSnippet } from "@/lib/example-snippet";
import CollapsibleSection from "@/components/standards/CollapsibleSection";

const AdoptablePetsGetBuddyEmbedStandardPage = () => {
  const { t } = useTranslation(["adoptablePetsGetBuddyEmbed", "common"]);

  const snippetExample = buildExampleSnippet({
    component: "AdoptablePetsSection",
    props: {
      mode: "getbuddy-embed",
      getBuddy: { organizationId: AFV_GETBUDDY_ORG_ID, species: "dog", listingsUrl: AFV_GETBUDDY_URL, petfinderUrl: AFV_PETFINDER_URL, adoptAPetUrl: AFV_ADOPT_A_PET_URL },
    },
  });

  return (
    <>
      <SEOHead
        title="Adoptable Pets — GetBuddy embed"
        canonicalPath="/standards/adoptable-pets/getbuddy-embed"
        description="AdoptablePetsSection in getbuddy mode: GetBuddy's embeddable listings iframe, keyed off an organization ID."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("adoptablePetsGetBuddyEmbed:hero.title")}
        description={t("adoptablePetsGetBuddyEmbed:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("adoptablePetsGetBuddyEmbed:breadcrumb.parent"), href: "/standards/adoptable-pets" },
          { label: t("adoptablePetsGetBuddyEmbed:breadcrumb.current") },
        ]}
      />

      <section className="container space-y-10 px-4 py-10">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("adoptablePetsGetBuddyEmbed:example.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("adoptablePetsGetBuddyEmbed:example.description")}</p>
          <p className="text-sm text-muted-foreground">{t("adoptablePetsGetBuddyEmbed:disclosure")}</p>
          <AdoptablePetsSection
            mode="getbuddy-embed"
            getBuddy={{
              title: t("adoptablePetsGetBuddyEmbed:getBuddy.title"),
              organizationId: AFV_GETBUDDY_ORG_ID,
              species: "dog",
              listingsUrl: AFV_GETBUDDY_URL,
              petfinderUrl: AFV_PETFINDER_URL,
              adoptAPetUrl: AFV_ADOPT_A_PET_URL,
            }}
            footerCta={{ label: t("adoptablePetsGetBuddyEmbed:footerCta.label"), href: "https://example.org/forms/adopt", external: true }}
          />
        </div>

        <StandardSnippet code={snippetExample} />

        <StandardFiles id="adoptable-pets-getbuddy-embed" />

        <CollapsibleSection card title={t("adoptablePetsGetBuddyEmbed:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            {(t("adoptablePetsGetBuddyEmbed:standard.items", { returnObjects: true }) as string[]).map((item) => (
              <p key={item}>- {item}</p>
            ))}
          </div>
        </CollapsibleSection>
      </section>
    </>
  );
};

export default AdoptablePetsGetBuddyEmbedStandardPage;
