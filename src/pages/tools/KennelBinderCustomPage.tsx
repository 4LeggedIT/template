import KennelBinderCustomSection from "@/components/patterns/KennelBinderCustomSection";
import SEOHead from "@/components/patterns/SEOHead";
import { printableDocExampleConfig } from "@/data/printable-doc-example-config";

const KennelBinderCustomPage = () => {
  return (
    <>
      <SEOHead
        title="Kennel Binder Page - Manual"
        canonicalPath="/tools/kennel-binder-custom"
        description="Print tool: fill in an animal's details by hand, with dropdowns for gender, size and age, and print one page in the Kennel Card Flyer format."
      />
      <KennelBinderCustomSection config={printableDocExampleConfig} />
    </>
  );
};

export default KennelBinderCustomPage;
