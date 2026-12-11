import RescueBinderPagesSection from "@/components/patterns/RescueBinderPagesSection";
import SEOHead from "@/components/patterns/SEOHead";
import { kennelExamplePets } from "@/data/kennel-example-pets";
import { exampleImages } from "@/data/examples/images";

const RescueBinderPagesPage = () => {
  return (
    <>
      <SEOHead
        title="Rescue Binder Pages"
        canonicalPath="/tools/rescue-binder-pages"
        description="Print tool: one flyer-format page per adoptable animal, with adopt and foster QR codes, for a rescue binder."
      />
      <RescueBinderPagesSection
        pets={kennelExamplePets}
        orgName="Example Rescue"
        orgLogoSrc={exampleImages.exampleLogo}
        adoptUrl="https://example.org/adopt"
        fosterUrl="https://example.org/foster"
        profileUrl={(pet) => `https://example.org/adoptable-pets/${pet.id}`}
        contactLine="hello@example.org · example.org"
      />
    </>
  );
};

export default RescueBinderPagesPage;
