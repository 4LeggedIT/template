import KennelCardFlyerSection from "@/components/patterns/KennelCardFlyerSection";
import SEOHead from "@/components/patterns/SEOHead";
import { kennelExamplePets } from "@/data/kennel-example-pets";
import { exampleImages } from "@/data/examples/images";

const KennelCardFlyerPage = () => {
  return (
    <>
      <SEOHead
        title="Kennel Card Flyer"
        canonicalPath="/tools/kennel-card-flyer"
        description="Print tool: a one-page flyer about one animal, built from the adoptable pets, for visitors to take home."
      />
      <KennelCardFlyerSection
        pets={kennelExamplePets}
        orgName="Example Rescue"
        orgLogoSrc={exampleImages.exampleLogo}
        adoptUrl="https://example.org/adoptable-pets"
        profileUrl={(pet) => `https://example.org/adoptable-pets/${pet.id}`}
        contactLine="hello@example.org · example.org"
      />
    </>
  );
};

export default KennelCardFlyerPage;
