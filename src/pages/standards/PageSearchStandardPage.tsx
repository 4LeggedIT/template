import { useTranslation } from "react-i18next";
import PageSearch, { SearchEmptyState, SearchHighlight } from "@/components/patterns/PageSearch";
import StandardSnippet from "@/components/StandardSnippet";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import { useTextSearch } from "@/lib/text-search";
import CollapsibleSection from "@/components/standards/CollapsibleSection";
import StandardFiles from "@/components/standards/StandardFiles";
import StandardLocalization from "@/components/standards/StandardLocalization";

// Hand-written: the pattern is wired with a hook and callbacks, which buildExampleSnippet() cannot print.
const snippetExample = `import PageSearch, { SearchEmptyState, SearchHighlight } from "@/components/patterns/PageSearch";
import { useTextSearch } from "@/lib/text-search";

const guides = [{ id: "crates", title: "Crate training", text: "Give your dog a quiet place of their own." }];

// Inside the page component:
const { query, setQuery, terms, matches } = useTextSearch(guides, (guide) => [guide.title, guide.text]);

return (
  <>
    {/* Shows only with 8 or more guides; set minItems to change that. */}
    <PageSearch query={query} onQueryChange={setQuery} resultCount={matches.length} itemCount={guides.length} />
    {matches.map((guide) => (
      <article key={guide.id}>
        <h2><SearchHighlight text={guide.title} terms={terms} /></h2>
        <p><SearchHighlight text={guide.text} terms={terms} /></p>
      </article>
    ))}
    {matches.length === 0 ? <SearchEmptyState query={query} onClear={() => setQuery("")} /> : null}
  </>
);`;

type Guide = { id: string; title: string; text: string };

const PageSearchStandardPage = () => {
  const { t } = useTranslation(["pageSearch", "common"]);
  const guides = t("pageSearch:example.items", { returnObjects: true }) as Guide[];
  const { query, setQuery, terms, matches } = useTextSearch(guides, (guide) => [guide.title, guide.text]);
  const labels = {
    label: t("pageSearch:example.labels.label"),
    placeholder: t("pageSearch:example.labels.placeholder"),
    clear: t("pageSearch:example.labels.clear"),
    results: (count: number) => t("pageSearch:example.labels.results", { count }),
    noResultsTitle: (searched: string) => t("pageSearch:example.labels.noResultsTitle", { query: searched }),
    noResultsDescription: t("pageSearch:example.labels.noResultsDescription"),
    showAll: t("pageSearch:example.labels.showAll"),
  };

  return (
    <>
      <SEOHead
        title="Page Search Pattern"
        canonicalPath="/standards/page-search"
        description="Standardized pattern for searching a list that is already on the page, with matching words highlighted."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("pageSearch:hero.title")}
        description={t("pageSearch:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("pageSearch:breadcrumb") },
        ]}
      />

      <section className="container space-y-10 px-4 py-10">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("pageSearch:example.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("pageSearch:example.description")}</p>
          <PageSearch
            query={query}
            onQueryChange={setQuery}
            resultCount={matches.length}
            itemCount={guides.length}
            minItems={4}
            labels={labels}
          />
          <div className="grid gap-4 md:grid-cols-2">
            {matches.map((guide) => (
              <article key={guide.id} className="rounded-xl border border-border bg-card p-5">
                <h3 className="font-semibold">
                  <SearchHighlight text={guide.title} terms={terms} />
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  <SearchHighlight text={guide.text} terms={terms} />
                </p>
              </article>
            ))}
          </div>
          {matches.length === 0 ? (
            <SearchEmptyState query={query} onClear={() => setQuery("")} labels={labels} />
          ) : null}
        </div>

        <StandardSnippet code={snippetExample} />

        <StandardFiles id="page-search" />

        <CollapsibleSection card title={t("pageSearch:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            {(t("pageSearch:standard.items", { returnObjects: true }) as string[]).map((item) => (
              <p key={item}>- {item}</p>
            ))}
          </div>
        </CollapsibleSection>

        <StandardLocalization ns="pageSearch" />
      </section>
    </>
  );
};

export default PageSearchStandardPage;
