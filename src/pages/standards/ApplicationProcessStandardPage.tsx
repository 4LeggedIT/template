import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import StandardSnippet from "@/components/StandardSnippet";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import ApplicationProcessSteps from "@/components/patterns/ApplicationProcessSteps";
import ApplicationFormButton from "@/components/patterns/ApplicationFormButton";
import ApplicationConfirmation from "@/components/patterns/ApplicationConfirmation";
import { Button } from "@/components/ui/button";
import { combineExampleSnippets, buildExampleSnippet } from "@/lib/example-snippet";
import { exampleJourneys } from "@/data/examples/journeys";
import { toContentLocale } from "@/lib/localized-content";
import CollapsibleSection from "@/components/standards/CollapsibleSection";
import StandardFiles from "@/components/standards/StandardFiles";
import StandardLocalization from "@/components/standards/StandardLocalization";
import ExampleBlock from "@/components/standards/ExampleBlock";

const ApplicationProcessStandardPage = () => {
  const { t, i18n } = useTranslation(["applicationProcess", "common"]);
  const locale = toContentLocale(i18n.resolvedLanguage);
  const { adoption, foster } = exampleJourneys;

  const labels = {
    whatHappensNext: t("applicationProcess:sampleLabels.whatHappensNext"),
    close: t("applicationProcess:sampleLabels.close"),
    closeTab: t("applicationProcess:sampleLabels.closeTab"),
    backToHome: t("applicationProcess:sampleLabels.backToHome"),
    questions: t("applicationProcess:sampleLabels.questions"),
    contactUs: t("applicationProcess:sampleLabels.contactUs"),
  };

  const snippetExample = combineExampleSnippets(
    buildExampleSnippet({ component: "ApplicationProcessSteps", props: { steps: adoption.steps, form: adoption.form, layout: "list" } }),
    buildExampleSnippet({ component: "ApplicationFormButton", props: { form: adoption.form } }),
    buildExampleSnippet({ component: "ApplicationConfirmation", props: { journey: adoption } }),
  );

  return (
    <>
      <SEOHead
        title="Application Process Pattern"
        canonicalPath="/standards/application-process"
        description="One definition per application journey that drives the process steps, the form pop-up and the confirmation page, so they never disagree."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("applicationProcess:hero.title")}
        description={t("applicationProcess:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("applicationProcess:breadcrumb") },
        ]}
      />

      <section className="container space-y-10 px-4 py-10">
        <ExampleBlock title={t("applicationProcess:steps.title")} description={t("applicationProcess:steps.description")}>
          <ApplicationProcessSteps steps={adoption.steps} form={adoption.form} layout="list" locale={locale} />
        </ExampleBlock>

        <ExampleBlock title={t("applicationProcess:grid.title")} description={t("applicationProcess:grid.description")}>
          <ApplicationProcessSteps steps={foster.steps} layout="grid" locale={locale} />
        </ExampleBlock>

        <ExampleBlock title={t("applicationProcess:button.title")} description={t("applicationProcess:button.description")}>
          <ApplicationFormButton
            form={adoption.form}
            locale={locale}
            fallbackLink={t("applicationProcess:sampleLabels.fallbackLink")}
            openInNewTab={t("applicationProcess:sampleLabels.openInNewTab")}
          />
        </ExampleBlock>

        <ExampleBlock title={t("applicationProcess:confirmation.title")} description={t("applicationProcess:confirmation.description")}>
          <div className="overflow-hidden rounded-xl border border-border">
            <ApplicationConfirmation journey={adoption} locale={locale} framed labels={labels} />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" asChild>
              <Link to="/examples/application-process/received/adoption">{t("applicationProcess:confirmation.fullPageLink")}</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/examples/application-process/received/surrender">{t("applicationProcess:confirmation.supportiveLink")}</Link>
            </Button>
          </div>
        </ExampleBlock>

        <StandardSnippet code={snippetExample} />

        <StandardFiles id="application-process" />

        <CollapsibleSection card title={t("applicationProcess:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            {(t("applicationProcess:standard.items", { returnObjects: true }) as string[]).map((item) => (
              <p key={item}>- {item}</p>
            ))}
          </div>
        </CollapsibleSection>

        <StandardLocalization ns="applicationProcess" />
      </section>
    </>
  );
};

export default ApplicationProcessStandardPage;
