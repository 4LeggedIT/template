import { useTranslation } from "react-i18next";
import DogSpotlightSection, { type DogSpotlightItem } from "@/components/patterns/DogSpotlightSection";
import StandardSnippet from "@/components/StandardSnippet";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import { exampleCast, EXAMPLE_RESCUE } from "@/data/examples/cast";
import { buildExampleSnippet } from "@/lib/example-snippet";
import CollapsibleSection from "@/components/standards/CollapsibleSection";
import StandardFiles from "@/components/standards/StandardFiles";
import ExampleBlock from "@/components/standards/ExampleBlock";
import { spotlightManualExample, spotlightOldestExample, spotlightPinnedExample } from "@/data/examples/spotlight-feed";

const DogSpotlightStandardPage = () => {
  const { t } = useTranslation(["dogSpotlight", "common"]);

  const spotlight = (key: "juniper" | "buster" | "willow" | "atlas"): DogSpotlightItem => ({
    id: exampleCast[key].id,
    name: exampleCast[key].name,
    ...EXAMPLE_RESCUE,
    detailsUrl: `https://www.getbuddy.com/pet/example-${key}`,
    image: exampleCast[key].image,
    breed: t(`dogSpotlight:dogs.${key}.breed`),
    gender: t(`dogSpotlight:dogs.${key}.gender`),
    age: t(`dogSpotlight:dogs.${key}.age`),
  });

  const dogs: DogSpotlightItem[] = [spotlight("juniper"), spotlight("buster"), spotlight("willow"), spotlight("atlas")];

  const snippetExample = buildExampleSnippet({ component: "DogSpotlightSection", props: { dogs } });

  const dogWithoutLink: DogSpotlightItem[] = [
    {
      ...dogs[0],
      id: "juniper-no-link",
      detailsUrl: undefined,
    },
  ];

  return (
    <>
      <SEOHead
        title="Dog Spotlight Pattern"
        canonicalPath="/standards/dog-spotlight"
        description="Homepage grid highlighting up to four dogs, four across on desktop, picked by hand or filled automatically from PawPlacer or any other animal source."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("dogSpotlight:hero.title")}
        description={t("dogSpotlight:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("dogSpotlight:breadcrumb") },
        ]}
      />

      <section className="container space-y-10 px-4 py-10">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("dogSpotlight:sections.example.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("dogSpotlight:sections.example.description")}</p>
          <DogSpotlightSection dogs={dogs} />
        </div>

        {(["oldest", "manual", "pinned"] as const).map((key) => (
          <ExampleBlock
            key={key}
            title={t(`dogSpotlight:sources.${key}.title`)}
            description={
              <>
                {t(`dogSpotlight:sources.${key}.description`)} <code>{t(`dogSpotlight:sources.${key}.config`)}</code>
              </>
            }
          >
            <DogSpotlightSection dogs={{ oldest: spotlightOldestExample, manual: spotlightManualExample, pinned: spotlightPinnedExample }[key]} />
          </ExampleBlock>
        ))}

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("dogSpotlight:sections.withHeader.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("dogSpotlight:sections.withHeader.description")}</p>
          <DogSpotlightSection
            dogs={dogs}
            title={t("dogSpotlight:sections.withHeader.sectionTitle")}
            description={t("dogSpotlight:sections.withHeader.sectionDescription")}
            labels={{ ctaPrefix: t("dogSpotlight:sections.withHeader.ctaPrefix") }}
          />
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("dogSpotlight:sections.withoutLink.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("dogSpotlight:sections.withoutLink.description")}</p>
          <DogSpotlightSection dogs={dogWithoutLink} />
        </div>

        <StandardSnippet code={snippetExample} description={t("common:snippet.forExample", { example: t("dogSpotlight:sections.example.title") })} />

        <StandardFiles id="dog-spotlight" />

        <CollapsibleSection card title={t("dogSpotlight:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            <p>
              - <code>dogs</code> {t("dogSpotlight:standard.manifestType.before")}{" "}
              <code>LocalAdoptableManifestItem[]</code> {t("dogSpotlight:standard.manifestType.mid1")}{" "}
              <code>adoptable-local-manifest.ts</code>
              {t("dogSpotlight:standard.manifestType.mid2")}
            </p>
            <p>- {t("dogSpotlight:standard.selection")}</p>
            <p>- {t("dogSpotlight:standard.dataSources")}</p>
            <p>- {t("dogSpotlight:standard.pick")}</p>
            <p>- {t("dogSpotlight:standard.pinExclude")}</p>
            <p>- {t("dogSpotlight:standard.manualSource")}</p>
            <p>- {t("dogSpotlight:standard.softBuild")}</p>
            <p>- {t("dogSpotlight:standard.images")}</p>
            <p>- {t("dogSpotlight:standard.layoutCap")}</p>
            <p>- {t("dogSpotlight:standard.grid")}</p>
            <p>- {t("dogSpotlight:standard.ageGender")}</p>
            <p>
              - {t("dogSpotlight:standard.ctaButton.before")} {"{"}Name{"}"}
              {t("dogSpotlight:standard.ctaButton.middle")} {"{"}
              {"{"}token{"}"}
              {"}"}
              {t("dogSpotlight:standard.ctaButton.after")}
            </p>
            <p>- {t("dogSpotlight:standard.emptyState")}</p>
            <p>- {t("dogSpotlight:standard.distinctFromAdoptablePets")}</p>
            <p>- {t("dogSpotlight:standard.sharedType")}</p>
            <p>- {t("dogSpotlight:standard.component")}</p>
          </div>
        </CollapsibleSection>
      </section>
    </>
  );
};

export default DogSpotlightStandardPage;
