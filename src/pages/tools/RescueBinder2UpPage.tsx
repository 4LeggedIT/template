import RescueBinder2UpSection from "@/components/patterns/RescueBinder2UpSection";
import SEOHead from "@/components/patterns/SEOHead";
import { kennelExamplePets } from "@/data/kennel-example-pets";

const RescueBinder2UpPage = () => {
  return (
    <>
      <SEOHead
        title="Rescue Binder Cards (2-Up)"
        canonicalPath="/tools/rescue-binder-2up"
        description="Print tool: choose two dogs and print a single letter page with two rescue binder cards side by side."
      />
      <RescueBinder2UpSection
        pets={kennelExamplePets}
        orgName="Example Rescue"
        orgTagline="Every Animal Deserves a Home"
        adoptUrl="https://example.org/adoptable-pets"
      />
    </>
  );
};

export default RescueBinder2UpPage;
