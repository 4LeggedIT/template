import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import StandardSnippet from "@/components/StandardSnippet";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CollapsibleSection from "@/components/standards/CollapsibleSection";
import StandardFiles from "@/components/standards/StandardFiles";

const tools = [
  {
    key: "adoptableSlideshow",
    href: "/tools/adoptable-slideshow",
    component: "AdoptableSlideshowSection.tsx",
  },
  {
    key: "kennelCardFlyer",
    href: "/tools/kennel-card-flyer",
    component: "KennelCardFlyerSection.tsx",
  },
  {
    key: "rescueBinderPages",
    href: "/tools/rescue-binder-pages",
    component: "RescueBinderPagesSection.tsx",
  },
  {
    key: "rescueBinderCustom",
    href: "/tools/rescue-binder-custom",
    component: "RescueBinderCustomSection.tsx",
  },
  {
    key: "rescueBinder2Up",
    href: "/tools/rescue-binder-2up",
    component: "RescueBinder2UpSection.tsx",
  },
  {
    key: "kennelCards2Up",
    href: "/tools/kennel-cards-2up",
    component: "KennelCards2UpSection.tsx",
  },
];

const snippetExample = `import KennelCardFlyerSection from "@/components/patterns/KennelCardFlyerSection";

// A standalone print page mounted outside the site layout, e.g. at /tools/kennel-card-flyer
<KennelCardFlyerSection
  pets={kennelPets} // the same adoptable pet list the adoptable-pets page uses
  orgName="Example Rescue"
  orgLogoSrc={logoSrc}
  adoptUrl="https://example.org/adoptable-pets"
  profileUrl={(pet) => \`https://example.org/adoptable-pets/\${pet.id}\`} // each QR code opens that pet's own page
  contactLine="hello@example.org · example.org"
/>`;

const KennelDisplayToolsStandardPage = () => {
  const { t } = useTranslation(["kennelDisplayTools", "common"]);

  return (
    <>
      <SEOHead
        title="Kennel & Display Tools Pattern"
        canonicalPath="/standards/kennel-display-tools"
        description="Standalone, full-viewport print and kiosk-display tools for shelter/kennel use — slideshow display and 2-up print sheets."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("kennelDisplayTools:hero.title")}
        description={t("kennelDisplayTools:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("kennelDisplayTools:breadcrumb") },
        ]}
      />

      <section className="container space-y-6 px-4 py-10">
        <div className="grid gap-4 md:grid-cols-3">
          {tools.map((tool) => (
            <Card key={tool.href}>
              <CardHeader>
                <CardTitle className="text-lg">{t(`kennelDisplayTools:tools.${tool.key}.title`)}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {t(`kennelDisplayTools:tools.${tool.key}.description`)}
                </p>
                <Link className="text-sm underline underline-offset-4" to={tool.href}>
                  {t("kennelDisplayTools:openLiveTool")}
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        <StandardSnippet
          code={snippetExample}
          description={t("common:snippet.forTool", { tool: t("kennelDisplayTools:tools.kennelCardFlyer.title") })}
        />

        <StandardFiles id="kennel-display-tools" />

        <CollapsibleSection card title={t("kennelDisplayTools:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            {(t("kennelDisplayTools:standard.items", { returnObjects: true }) as string[]).map((item) => (
              <p key={item}>- {item}</p>
            ))}
          </div>
        </CollapsibleSection>
      </section>
    </>
  );
};

export default KennelDisplayToolsStandardPage;
