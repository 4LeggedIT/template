import { useTranslation } from "react-i18next";
import StandardSnippet from "@/components/StandardSnippet";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import TestimonialsSection, { type TestimonialItem } from "@/components/patterns/TestimonialsSection";
import { buildExampleSnippet } from "@/lib/example-snippet";
import CollapsibleSection from "@/components/standards/CollapsibleSection";
import StandardFiles from "@/components/standards/StandardFiles";
import ExampleBlock from "@/components/standards/ExampleBlock";
import { isTranslatedFrom, toContentLocale } from "@/lib/localized-content";
import StandardLocalization from "@/components/standards/StandardLocalization";

const TestimonialsStandardPage = () => {
  const { t, i18n } = useTranslation(["testimonials", "common"]);
  const displayed = toContentLocale(i18n.resolvedLanguage);

  const sampleTestimonials: TestimonialItem[] = [
    {
      id: "t-1",
      quote: t("testimonials:items.t1.quote"),
      author: t("testimonials:items.t1.author"),
      authorTitle: t("testimonials:items.t1.authorTitle"),
      authorMeta: t("testimonials:items.t1.authorMeta"),
      emoji: "🐾",
      rating: 5,
    },
    {
      id: "t-2",
      quote: t("testimonials:items.t2.quote"),
      author: t("testimonials:items.t2.author"),
      authorMeta: t("testimonials:items.t2.authorMeta"),
      emoji: "❤️",
      rating: 4,
    },
    {
      id: "t-3",
      quote: t("testimonials:items.t3.quote"),
      author: t("testimonials:items.t3.author"),
      authorMeta: t("testimonials:items.t3.authorMeta"),
    },
  ];

  const longformSample: TestimonialItem[] = [
    {
      id: "t-longform",
      quote: t("testimonials:items.longform.quote"),
      pullQuote: t("testimonials:items.longform.pullQuote"),
      author: t("testimonials:items.longform.author"),
      authorTitle: t("testimonials:items.longform.authorTitle"),
      authorMeta: t("testimonials:items.longform.authorMeta"),
      rating: 5,
    },
  ];

  // Written in Spanish: shown as our translation (with a note) in English, as the original (no note) in Spanish.
  const translatedSample: TestimonialItem[] = [
    {
      id: "t-translated",
      quote: t("testimonials:translated.quote"),
      author: t("testimonials:translated.author"),
      authorMeta: t("testimonials:translated.authorMeta"),
      rating: 5,
      sourceLocale: "es",
      translationNote: isTranslatedFrom("es", displayed)
        ? t("testimonials:translated.note", { language: t("testimonials:translated.language") })
        : undefined,
    },
  ];

  const snippetExample = buildExampleSnippet({
    component: "TestimonialsSection",
    props: { title: t("testimonials:sections.featured.sectionTitle"), testimonials: sampleTestimonials, layout: "featured" },
  });

  return (
    <>
      <SEOHead
        title="Testimonials Pattern"
        canonicalPath="/standards/testimonials"
        description="Standardized testimonials module for featured, grid and longform content, with optional author titles and star ratings."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("testimonials:hero.title")}
        description={t("testimonials:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("testimonials:breadcrumb") },
        ]}
      />

      <section className="container space-y-10 px-4 py-10">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("testimonials:sections.featured.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("testimonials:sections.featured.description")}</p>
          <TestimonialsSection
            title={t("testimonials:sections.featured.sectionTitle")}
            testimonials={sampleTestimonials}
            layout="featured"
            featuredStrategy="randomOnLoad"
            labels={{ ratingLabel: t("testimonials:labels.ratingLabel") }}
          />
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("testimonials:sections.grid.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("testimonials:sections.grid.description")}</p>
          <TestimonialsSection
            title={t("testimonials:sections.grid.sectionTitle")}
            testimonials={sampleTestimonials}
            layout="grid"
            columns={3}
            labels={{ ratingLabel: t("testimonials:labels.ratingLabel") }}
          />
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("testimonials:sections.longform.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("testimonials:sections.longform.description")}</p>
          <TestimonialsSection
            title={t("testimonials:sections.longform.sectionTitle")}
            testimonials={longformSample}
            layout="longform"
            labels={{ ratingLabel: t("testimonials:labels.ratingLabel") }}
          />
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("testimonials:sections.longformCollapsible.title")}</h2>
          <p className="text-sm text-muted-foreground">
            {t("testimonials:sections.longformCollapsible.description")}
          </p>
          <TestimonialsSection
            title={t("testimonials:sections.longformCollapsible.sectionTitle")}
            testimonials={longformSample}
            layout="longform"
            collapsible
            labels={{
              ratingLabel: t("testimonials:labels.ratingLabel"),
              readMoreLabel: t("testimonials:labels.readMoreLabel"),
            }}
          />
        </div>

        <ExampleBlock title={t("testimonials:translated.title")} description={t("testimonials:translated.description")}>
          <TestimonialsSection
            title={t("testimonials:translated.sectionTitle")}
            testimonials={translatedSample}
            layout="featured"
            labels={{ ratingLabel: t("testimonials:labels.ratingLabel") }}
          />
        </ExampleBlock>

        <StandardSnippet code={snippetExample} description={t("common:snippet.forExample", { example: t("testimonials:sections.featured.title") })} />

        <StandardFiles id="testimonials" />

        <CollapsibleSection card title={t("testimonials:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            {(t("testimonials:standard.items", { returnObjects: true }) as string[]).map((item) => (
              <p key={item}>- {item}</p>
            ))}
          </div>
        </CollapsibleSection>

        <StandardLocalization ns="testimonials" />
      </section>
    </>
  );
};

export default TestimonialsStandardPage;
