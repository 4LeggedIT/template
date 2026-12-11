import RescueBinderCustomSection from "@/components/patterns/RescueBinderCustomSection";
import SEOHead from "@/components/patterns/SEOHead";
import { printableDocExampleConfig } from "@/data/printable-doc-example-config";

const RescueBinderCustomPage = () => {
  return (
    <>
      <SEOHead
        title="Rescue Binder Page - Manual"
        canonicalPath="/tools/rescue-binder-custom"
        description="Print tool: fill in an animal's details by hand, with dropdowns for gender, size and age, and print one page in the Kennel Card Flyer format."
      />
      <RescueBinderCustomSection config={printableDocExampleConfig} />
    </>
  );
};

export default RescueBinderCustomPage;
