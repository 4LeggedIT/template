import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ApplicationConfirmation from "@/components/patterns/ApplicationConfirmation";
import SEOHead from "@/components/patterns/SEOHead";
import { exampleJourneys } from "@/data/examples/journeys";
import { resolveText, toContentLocale } from "@/lib/localized-content";
import type { Journey } from "@/lib/application-process";

/**
 * Sample confirmation page: what a form's "Redirect after submit" lands on. It sits outside the site layout here so it
 * is just the content; a site's real page keeps its layout and hides the header and footer when framed.
 */
const ApplicationConfirmationExamplePage = () => {
  const { id } = useParams<{ id: string }>();
  const { t, i18n } = useTranslation("applicationProcess");
  const locale = toContentLocale(i18n.resolvedLanguage);
  const journey = (exampleJourneys as Record<string, Journey>)[id ?? ""];
  if (!journey) return null;

  return (
    <>
      <SEOHead
        title={resolveText(journey.confirmation.seoTitle, locale)}
        description={resolveText(journey.confirmation.intro, locale)}
        canonicalPath={`/examples/application-process/received/${id}`}
        noIndex
      />
      <ApplicationConfirmation
        journey={journey}
        locale={locale}
        homeHref="/standards/application-process"
        contactHref="/standards/application-process"
        labels={{
          whatHappensNext: t("sampleLabels.whatHappensNext"),
          close: t("sampleLabels.close"),
          closeTab: t("sampleLabels.closeTab"),
          backToHome: t("sampleLabels.backToHome"),
          questions: t("sampleLabels.questions"),
          contactUs: t("sampleLabels.contactUs"),
        }}
      />
    </>
  );
};

export default ApplicationConfirmationExamplePage;
