import { useTranslation } from "react-i18next";
import PlacementHelpSection, { type PlacementNeedItem } from "@/components/patterns/PlacementHelpSection";
import { placementListings } from "@/data/placement-listings";
import StandardSnippet from "@/components/StandardSnippet";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import { buildExampleSnippet } from "@/lib/example-snippet";
import CollapsibleSection from "@/components/standards/CollapsibleSection";
import StandardFiles from "@/components/standards/StandardFiles";

const PlacementHelpStandardPage = () => {
  const { t } = useTranslation(["placementHelp", "common"]);

  const placementNeeds: PlacementNeedItem[] = [
    {
      id: "need-1",
      title: t("placementHelp:needs.need1.title"),
      description: t("placementHelp:needs.need1.description"),
      icon: "home",
    },
    {
      id: "need-2",
      title: t("placementHelp:needs.need2.title"),
      description: t("placementHelp:needs.need2.description"),
      icon: "rescue",
    },
    {
      id: "need-3",
      title: t("placementHelp:needs.need3.title"),
      description: t("placementHelp:needs.need3.description"),
      icon: "transport",
    },
  ];

  const snippetExample = buildExampleSnippet({
    component: "PlacementHelpSection",
    props: { listings: placementListings, needs: placementNeeds, primaryCta: { label: "Offer help", href: "mailto:placements@example.org", external: true } },
  });

  return (
    <>
      <SEOHead
        title="Placement Pattern"
        canonicalPath="/standards/placement-help"
        description="Standardized placement/courtesy-listing module with default expiry and optional pet metadata, so stale listings clear themselves."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("placementHelp:hero.title")}
        description={t("placementHelp:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("placementHelp:breadcrumb") },
        ]}
      />

      <section className="container space-y-10 px-4 py-10">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("placementHelp:example.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("placementHelp:example.description")}</p>
          <PlacementHelpSection
            listings={placementListings}
            needsSummary={t("placementHelp:example.needsSummary")}
            needsChecklistItems={
              t("placementHelp:example.checklistItems", { returnObjects: true }) as string[]
            }
            primaryCta={{
              label: t("placementHelp:example.primaryCtaLabel"),
              href: "mailto:placements@example.org",
              external: true,
            }}
            secondaryCta={{ label: t("placementHelp:example.secondaryCtaLabel"), href: "/standards/placement-help" }}
          />
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("placementHelp:showExpired.title")}</h2>
          <p className="text-sm text-muted-foreground">
            <code>showExpiredListings</code> {t("placementHelp:showExpired.descriptionAfter")}
          </p>
          <PlacementHelpSection
            title={t("placementHelp:showExpired.sectionTitle")}
            listingsTitle={t("placementHelp:showExpired.listingsTitle")}
            showExpiredListings
            listings={placementListings}
            needs={placementNeeds}
          />
        </div>

        <StandardSnippet code={snippetExample} description={t("common:snippet.forExample", { example: t("placementHelp:example.title") })} />

        <StandardFiles id="placement-help" />

        <CollapsibleSection card title={t("placementHelp:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            {(t("placementHelp:standard.items", { returnObjects: true }) as string[]).map((item) => (
              <p key={item}>- {item}</p>
            ))}
          </div>
        </CollapsibleSection>
      </section>
    </>
  );
};

export default PlacementHelpStandardPage;
