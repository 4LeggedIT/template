import { useParams } from "react-router-dom";
import PageHero from "@/components/patterns/PageHero";
import PetProfileSection from "@/components/patterns/PetProfileSection";
import SEOHead from "@/components/patterns/SEOHead";
import { pawPlacerFeedExample } from "@/data/examples/pawplacer-feed";
import { findPetBySlug } from "@/lib/pet-profile";

const PetProfileExamplePage = () => {
  const { slug } = useParams<{ slug: string }>();
  const pet = findPetBySlug(pawPlacerFeedExample, slug);
  const canonicalPath = `/examples/adoptable-pets/${slug ?? ""}`;

  if (!pet) {
    return (
      <>
        <SEOHead title="Pet Not Found" canonicalPath={canonicalPath} description="Requested pet profile example route was not found." />
        <PageHero
          eyebrow="Examples"
          title="Pet not found"
          description="This profile route does not match a configured example pet."
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Standards", href: "/standards" },
            { label: "PawPlacer API feed", href: "/standards/adoptable-pets/pawplacer-api" },
            { label: "Profile" },
          ]}
        />
      </>
    );
  }

  return (
    <>
      <SEOHead
        title={`${pet.name} | Pet Profile Example`}
        canonicalPath={canonicalPath}
        description={`Profile page for ${pet.name}, an example dog built with PetProfileSection from the same list of pets that drives the adoptable pet cards.`}
      />
      <section className="container px-4 py-10">
        <PetProfileSection pet={pet} backHref="/standards/adoptable-pets/pawplacer-api" emailTo="adopt@example.org" labels={{ back: "Back to the PawPlacer API feed pattern" }} secondaryAction={{ label: "Meet the rest of the litter", href: "/examples/adoptable-pets" }} />
      </section>
    </>
  );
};

export default PetProfileExamplePage;
