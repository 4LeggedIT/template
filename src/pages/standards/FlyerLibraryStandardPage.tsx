import { useTranslation } from "react-i18next";
import FlyerLibrarySection, { type FlyerLibraryItem } from "@/components/patterns/FlyerLibrarySection";
import StandardSnippet from "@/components/StandardSnippet";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import adoptionFridaysFlyer from "@/assets/flyers/adoption-fridays-flyer.svg";
import basketRaffleFlyer from "@/assets/flyers/basket-raffle-flyer.svg";
import { buildExampleSnippet } from "@/lib/example-snippet";
import CollapsibleSection from "@/components/standards/CollapsibleSection";
import StandardFiles from "@/components/standards/StandardFiles";

const FlyerLibraryStandardPage = () => {
  const { t } = useTranslation(["flyerLibrary", "common"]);

  const sampleFlyers: FlyerLibraryItem[] = [
    {
      id: "adoption-fridays",
      src: adoptionFridaysFlyer,
      alt: t("flyerLibrary:flyers.adoptionFridays.alt"),
      category: "general",
      caption: t("flyerLibrary:flyers.adoptionFridays.caption"),
      featured: true,
    },
    {
      id: "basket-raffle",
      src: basketRaffleFlyer,
      alt: t("flyerLibrary:flyers.basketRaffle.alt"),
      category: "general",
      caption: t("flyerLibrary:flyers.basketRaffle.caption"),
    },
  ];

  const snippetExample = buildExampleSnippet({
    component: "FlyerLibrarySection",
    props: { title: t("flyerLibrary:sections.example.libraryTitle"), flyers: sampleFlyers },
  });

  return (
    <>
      <SEOHead
        title="Flyer Library Pattern"
        canonicalPath="/standards/flyer-library"
        description="Standardized pattern for timeless, undated awareness and informational flyers that stay useful all year and never need an expiry date."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("flyerLibrary:hero.title")}
        description={t("flyerLibrary:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("flyerLibrary:breadcrumb") },
        ]}
      />

      <section className="container space-y-10 px-4 py-10">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("flyerLibrary:sections.example.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("flyerLibrary:sections.example.description")}</p>
          <FlyerLibrarySection
            title={t("flyerLibrary:sections.example.libraryTitle")}
            description={t("flyerLibrary:sections.example.libraryDescription")}
            flyers={sampleFlyers}
          />
        </div>

        <StandardSnippet code={snippetExample} />

        <StandardFiles id="flyer-library" />

        <CollapsibleSection card title={t("flyerLibrary:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            {(t("flyerLibrary:standard.items", { returnObjects: true }) as string[]).map((item) => (
              <p key={item}>- {item}</p>
            ))}
          </div>
        </CollapsibleSection>
      </section>
    </>
  );
};

export default FlyerLibraryStandardPage;
