import { useState } from "react";
import { useTranslation } from "react-i18next";
import StandardSnippet from "@/components/StandardSnippet";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import FormEmbedModal from "@/components/patterns/FormEmbedModal";
import { Button } from "@/components/ui/button";
import CollapsibleSection from "@/components/standards/CollapsibleSection";
import StandardFiles from "@/components/standards/StandardFiles";

const EXAMPLE_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLScTemplateExampleGoogleForm/viewform?embedded=true";

const snippetExample = `import FormEmbedModal from "@/components/patterns/FormEmbedModal";

// Pop-up, with the "Having trouble?" link under the button.
<FormEmbedModal
  formUrl="https://docs.google.com/forms/d/e/EXAMPLE/viewform?embedded=true"
  title="Volunteer Application"
  labels={{ fallbackLink: "Having trouble? Open the application in a new tab" }}
>
  Apply to Volunteer
</FormEmbedModal>

// New tab: no second link.
<FormEmbedModal formUrl="https://example.org/apply" title="Volunteer Application" newTabOnly>
  Apply to Volunteer
</FormEmbedModal>

// Pop-up without the link.
<FormEmbedModal formUrl="https://example.org/apply" title="Volunteer Application" hideFallbackLink>
  Apply to Volunteer
</FormEmbedModal>`;

const FormEmbedModalStandardPage = () => {
  const { t } = useTranslation(["formEmbedModal", "common"]);
  const [controlledOpen, setControlledOpen] = useState(false);

  return (
    <>
      <SEOHead
        title="FormEmbedModal Pattern"
        canonicalPath="/standards/form-embed-modal"
        description="Provider-agnostic form modal standard with JS and no-JS fallback requirements, so every application form still opens when scripts fail."
      />
      <PageHero
        eyebrow={t("common:nav.standards")}
        title={t("formEmbedModal:hero.title")}
        description={t("formEmbedModal:hero.description")}
        breadcrumbs={[
          { label: t("common:nav.home"), href: "/" },
          { label: t("common:nav.standards") },
          { label: t("formEmbedModal:breadcrumb") },
        ]}
      />

      <section className="container space-y-10 px-4 py-10">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("formEmbedModal:example.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("formEmbedModal:example.description")}</p>
          <FormEmbedModal
            formUrl={EXAMPLE_FORM_URL}
            title={t("formEmbedModal:example.modalTitle")}
            labels={{ fallbackLink: t("formEmbedModal:example.helperLink") }}
          >
            {t("formEmbedModal:example.openApplication")}
          </FormEmbedModal>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("formEmbedModal:noLink.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("formEmbedModal:noLink.description")}</p>
          <div className="flex flex-wrap gap-3">
            <FormEmbedModal formUrl={EXAMPLE_FORM_URL} title={t("formEmbedModal:example.modalTitle")} newTabOnly>
              {t("formEmbedModal:noLink.newTab")}
            </FormEmbedModal>
            <FormEmbedModal formUrl={EXAMPLE_FORM_URL} title={t("formEmbedModal:example.modalTitle")} hideFallbackLink>
              {t("formEmbedModal:noLink.hidden")}
            </FormEmbedModal>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{t("formEmbedModal:controlled.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("formEmbedModal:controlled.description")}</p>
          <Button type="button" variant="outline" onClick={() => setControlledOpen(true)}>
            {t("formEmbedModal:controlled.buttonLabel")}
          </Button>
          <FormEmbedModal
            formUrl={EXAMPLE_FORM_URL}
            title={t("formEmbedModal:controlled.modalTitle")}
            open={controlledOpen}
            onOpenChange={setControlledOpen}
          />
        </div>

        <StandardSnippet code={snippetExample} />

        <StandardFiles id="form-embed-modal" />

        <CollapsibleSection card title={t("formEmbedModal:standard.title")}>
          <div className="space-y-2 break-words text-sm text-muted-foreground">
            {(t("formEmbedModal:standard.items", { returnObjects: true }) as string[]).map((item) => (
              <p key={item}>- {item}</p>
            ))}
          </div>
        </CollapsibleSection>
      </section>
    </>
  );
};

export default FormEmbedModalStandardPage;
