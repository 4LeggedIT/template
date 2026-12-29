import { useTranslation } from "react-i18next";
import DogSpotlightSection, { type DogSpotlightItem } from "@/components/patterns/DogSpotlightSection";
import StandardSnippet from "@/components/StandardSnippet";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import { exampleCast, EXAMPLE_RESCUE } from "@/data/examples/cast";
import { buildExampleSnippet } from "@/lib/example-snippet";
import CollapsibleSection from "@/components/standards/CollapsibleSection";
import StandardFiles from "@/components/standards/StandardFiles";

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

  // A second, quieter link under the button. Atlas has none, to show the buttons stay in line.
  const withStory = (key: "juniper" | "buster" | "willow"): DogSpotlightItem => ({
    ...spotlight(key),
    secondaryAction: {
      label: t("dogSpotlight:storyLink", { name: exampleCast[key].name }),
      href: `https://www.getbuddy.com/pet/example-${key}#story`,
    },
  });

  const dogs: DogSpotlightItem[] = [withStory("juniper"), withStory("buster"), withStory("willow"), spotlight("atlas")];

  const snippetExample = buildExampleSnippet({ component: "DogSpotlightSection", props: { dogs } });

  // Second dog loses its details page: its card stays, the button goes.
  const variantDogs: DogSpotlightItem[] = [dogs[1], { ...dogs[0], id: "juniper-no-link", detailsUrl: undefined }];

  return (
    <>
      <SEOHead
        title="Dog Spotlight Pattern"
        canonicalPath="/standards/dog-spotlight"
        description="Homepage grid highlighting up to four dogs, four across on desktop, picked by hand or filled automatically from the rescue's animal-management system."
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

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("dogSpotlight:sections.variant.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("dogSpotlight:sections.variant.description")}</p>
          <DogSpotlightSection
            dogs={variantDogs}
            title={t("dogSpotlight:sections.variant.sectionTitle")}
            description={t("dogSpotlight:sections.variant.sectionDescription")}
            labels={{ ctaPrefix: t("dogSpotlight:sections.variant.ctaPrefix") }}
          />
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
            <p>- {t("dogSpotlight:standard.automatic")}</p>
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
            <p>- {t("dogSpotlight:standard.secondLink")}</p>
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
