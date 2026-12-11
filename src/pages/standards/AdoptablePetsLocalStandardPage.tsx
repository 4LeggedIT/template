import { useTranslation } from "react-i18next";
import AdoptablePetsSection from "@/components/patterns/AdoptablePetsSection";
import StandardSnippet from "@/components/StandardSnippet";
import StandardFiles from "@/components/standards/StandardFiles";
import StandardLocalization from "@/components/standards/StandardLocalization";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import { resolveLocalPets } from "@/data/adoptable-pets";
import { toContentLocale } from "@/lib/localized-content";
import { getAdoptablePetsLabels } from "@/lib/adoptable-pets-labels";
import { localizePets } from "@/lib/localize-pets";
import { buildExampleSnippet, rawCode } from "@/lib/example-snippet";
import CollapsibleSection from "@/components/standards/CollapsibleSection";

const AdoptablePetsLocalStandardPage = () => {
  const { t, i18n } = useTranslation(["adoptablePetsLocal", "common"]);
  const language = i18n.resolvedLanguage ?? "en";
  const localPets = localizePets(resolveLocalPets(toContentLocale(language)), language);

  const externalRegistries = {
    petfinderProfileUrl: "https://www.petfinder.com/",
    adoptAPetProfileUrl: "https://www.adoptapet.com/",
    pawPlacerProfileUrl: "https://www.pawplacer.com/",
    label: t("adoptablePetsLocal:registries.label"),
    listConjunction: t("adoptablePetsLocal:registries.listConjunction"),
  };

  const snippetExample = buildExampleSnippet({
    component: "AdoptablePetsSection",
    props: { mode: "local", title: t("adoptablePetsLocal:localPets.title"), localPets: rawCode("localizePets(pets, language)"), labels: rawCode("getAdoptablePetsLabels(language).labels"), externalRegistries },
    imports: ['import { getAdoptablePetsLabels } from "@/lib/adoptable-pets-labels";', 'import { localizePets } from "@/lib/localize-pets";'],
  });

  return (
    <>
      <SEOHead
        title="Adoptable Pets — Local Listings"
        canonicalPath="/standards/adoptable-pets/local"
        description="AdoptablePetsSection in local mode: pets managed directly in a site's own data file, no external provider needed."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("adoptablePetsLocal:hero.title")}
        description={t("adoptablePetsLocal:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("adoptablePetsLocal:breadcrumb.parent"), href: "/standards/adoptable-pets" },
          { label: t("adoptablePetsLocal:breadcrumb.current") },
        ]}
      />

      <section className="container space-y-10 px-4 py-10">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("adoptablePetsLocal:example.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("adoptablePetsLocal:example.description")}</p>
          <AdoptablePetsSection
            mode="local"
            title={t("adoptablePetsLocal:localPets.title")}
            localPets={localPets}
            labels={getAdoptablePetsLabels(language).labels}
            externalRegistries={externalRegistries}
            footerCta={{ label: t("adoptablePetsLocal:footerCta.label"), href: "https://example.org/forms/adopt", external: true }}
          />
        </div>

        <StandardSnippet code={snippetExample} />

        <StandardFiles id="adoptable-pets-local" />

        <CollapsibleSection card title={t("adoptablePetsLocal:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            {(t("adoptablePetsLocal:standard.items", { returnObjects: true }) as string[]).map((item) => (
              <p key={item}>- {item}</p>
            ))}
          </div>
        </CollapsibleSection>

        <StandardLocalization ns="adoptablePetsLocal" />
      </section>
    </>
  );
};

export default AdoptablePetsLocalStandardPage;
