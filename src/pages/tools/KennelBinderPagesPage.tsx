import KennelBinderPagesSection from "@/components/patterns/KennelBinderPagesSection";
import SEOHead from "@/components/patterns/SEOHead";
import { kennelExamplePets } from "@/data/kennel-example-pets";
import { exampleImages } from "@/data/examples/images";

const KennelBinderPagesPage = () => {
  return (
    <>
      <SEOHead
        title="Kennel Binder Pages"
        canonicalPath="/tools/kennel-binder-pages"
        description="Print tool: one flyer-format page per adoptable animal, with adopt and foster QR codes, for a kennel binder."
      />
      <KennelBinderPagesSection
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

export default KennelBinderPagesPage;
