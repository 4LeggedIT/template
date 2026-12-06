import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import AdoptablePetsSection from "@/components/patterns/AdoptablePetsSection";

const localPets = [
  { id: "2", name: "Zeus", imageSrc: "https://example.org/zeus.jpg" },
  { id: "1", name: "alejandro", imageSrc: "https://example.org/alejandro.jpg" },
];

describe("AdoptablePetsSection local listings", () => {
  it("sorts local pets by name ascending by default", () => {
    render(<AdoptablePetsSection mode="local" localPets={localPets} />);

    const names = screen.getAllByRole("heading", { level: 5 }).map((node) => node.textContent);
    expect(names).toEqual(["alejandro", "Zeus"]);
  });

  it("can preserve source ordering when localSort is none", () => {
    render(<AdoptablePetsSection mode="local" localPets={localPets} localSort="none" />);

    const names = screen.getAllByRole("heading", { level: 5 }).map((node) => node.textContent);
    expect(names).toEqual(["Zeus", "alejandro"]);
  });

  it("uses object-contain by default and allows per-pet override", () => {
    render(
      <AdoptablePetsSection
        mode="local"
        localPets={[
          { id: "1", name: "Nora", imageSrc: "https://example.org/nora.jpg" },
          { id: "2", name: "Ben", imageSrc: "https://example.org/ben.jpg", imageFit: "cover" },
        ]}
      />,
    );

    const containImage = screen.getByAltText("Meet Nora");
    const coverImage = screen.getByAltText("Meet Ben");

    expect(containImage).toHaveClass("object-contain");
    expect(containImage).toHaveClass("bg-muted");
    expect(coverImage).toHaveClass("object-cover");
  });

  it("defaults description summaries to About and allows an override via labels", () => {
    const { rerender } = render(
      <AdoptablePetsSection
        mode="local"
        localPets={[{ id: "1", name: "Nora", imageSrc: "https://example.org/nora.jpg", description: "Friendly dog" }]}
      />,
    );

    expect(screen.getByText("About Nora")).toBeInTheDocument();

    rerender(
      <AdoptablePetsSection
        mode="local"
        localPets={[{ id: "1", name: "Nora", imageSrc: "https://example.org/nora.jpg", description: "Friendly dog" }]}
        labels={{ descriptionSummary: "Meet" }}
      />,
    );

    expect(screen.getByText("Meet Nora")).toBeInTheDocument();
  });

  it("renders section-level footer CTA and does not render per-card apply buttons", () => {
    render(
      <AdoptablePetsSection
        mode="local"
        localPets={[{ id: "1", name: "Nora", imageSrc: "https://example.org/nora.jpg" }]}
        ctas={[{ label: "Adoption Process", href: "https://example.org/adopt", external: true }]}
        footerCta={{ label: "Apply to Adopt", href: "https://example.org/adopt", external: true }}
      />,
    );

    expect(screen.getByRole("link", { name: "Apply to Adopt" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Apply to adopt/i })).not.toBeInTheDocument();
  });

  it("renders GetBuddy embed with organization id and species", () => {
    render(
      <AdoptablePetsSection
        mode="getbuddy-embed"
        getBuddy={{ organizationId: "698df87638deec858362b42b", species: "dog" }}
      />,
    );

    const iframe = screen.getByTitle("GetBuddy Listings");
    expect(iframe).toHaveAttribute("src", "https://www.getbuddy.com/embed/698df87638deec858362b42b?species=dog");
  });
});

describe("AdoptablePetsSection local filters", () => {
  const pets = [
    { id: "1", name: "Nora", imageSrc: "https://example.org/nora.jpg", breed: "Great Dane", gender: "Female", statusLabel: "Available", ageLabel: "3 years" },
    { id: "2", name: "Ben", imageSrc: "https://example.org/ben.jpg", breed: "Mastiff", gender: "Male", statusLabel: "Adoption in Process", ageLabel: "2 years" },
  ];

  it("does not render a filter bar unless localFilters is set", () => {
    render(<AdoptablePetsSection mode="local" localPets={pets} />);
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });

  it("hides the filter bar below 8 pets by default and shows it from 8, and minPets overrides", () => {
    const many = (n: number) => Array.from({ length: n }, (_, i) => ({ id: String(i), name: `Pet${i}`, imageSrc: `https://example.org/${i}.jpg` }));
    const { unmount } = render(<AdoptablePetsSection mode="local" localPets={many(7)} localFilters />);
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    unmount();
    const second = render(<AdoptablePetsSection mode="local" localPets={many(8)} localFilters />);
    expect(screen.getByRole("searchbox")).toBeInTheDocument();
    second.unmount();
    render(<AdoptablePetsSection mode="local" localPets={many(3)} localFilters={{ minPets: 3 }} />);
    expect(screen.getByRole("searchbox")).toBeInTheDocument();
  });

  it("filters by search text and reports the count", () => {
    render(<AdoptablePetsSection mode="local" localPets={pets} localFilters={{ minPets: 0 }} />);
    expect(screen.getByText("Showing 2 of 2")).toBeInTheDocument();

    fireEvent.change(screen.getByRole("searchbox", { name: "Search pets" }), { target: { value: "mastiff" } });
    expect(screen.getByText("Showing 1 of 2")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 5, name: "Ben" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 5, name: "Nora" })).not.toBeInTheDocument();
  });

  it("sorts by name by default even when the pets carry posted dates, and defaultSort still overrides", () => {
    window.history.replaceState(null, "", "/"); // earlier tests leave their ?q= in the URL
    const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);
    const dated = [
      { id: "1", name: "Zeus", imageSrc: "https://example.org/zeus.jpg", postedAt: daysAgo(20) },
      { id: "2", name: "alejandro", imageSrc: "https://example.org/alejandro.jpg", postedAt: daysAgo(5) },
    ];
    const order = () => screen.getAllByRole("heading", { level: 5 }).map((node) => node.textContent);

    const { unmount } = render(<AdoptablePetsSection mode="local" localPets={dated} localFilters={{ minPets: 0 }} />);
    expect(order()).toEqual(["alejandro", "Zeus"]);
    unmount();

    render(<AdoptablePetsSection mode="local" localPets={dated} localFilters={{ defaultSort: "longest", minPets: 0 }} />);
    expect(order()).toEqual(["Zeus", "alejandro"]);
  });

  it("shows an empty state with a way to clear", () => {
    render(<AdoptablePetsSection mode="local" localPets={pets} localFilters={{ minPets: 0 }} />);
    fireEvent.change(screen.getByRole("searchbox", { name: "Search pets" }), { target: { value: "zzz" } });
    expect(screen.getByText("No pets match your search.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("Showing 2 of 2")).toBeInTheDocument();
  });
});

describe("AdoptablePetsSection local filters without JavaScript", () => {
  it("prerenders the full list and no filter bar", async () => {
    const { renderToString } = await import("react-dom/server");
    const html = renderToString(
      <AdoptablePetsSection
        mode="local"
        localFilters
        localPets={[
          { id: "1", name: "Nora", imageSrc: "https://example.org/nora.jpg" },
          { id: "2", name: "Ben", imageSrc: "https://example.org/ben.jpg" },
        ]}
      />,
    );
    expect(html).toContain("Nora");
    expect(html).toContain("Ben");
    expect(html).not.toContain("Search pets");
    expect(html).not.toContain("Filters");
  });

  it("lists the other registries as one sorted 'Or view all pets on' line, only for the URLs given", () => {
    const { container } = render(
      <AdoptablePetsSection
        mode="local"
        localPets={localPets}
        externalRegistries={{
          petfinderProfileUrl: "https://www.petfinder.com/x",
          adoptAPetProfileUrl: "https://www.adoptapet.com/x",
          pawPlacerProfileUrl: "https://www.pawplacer.com/x",
        }}
      />,
    );
    expect(container.textContent).toContain("Or view all pets on Adopt-a-Pet, PawPlacer or Petfinder.");
    expect(screen.getByRole("link", { name: "Petfinder" })).toHaveAttribute("href", "https://www.petfinder.com/x");
    expect(screen.queryByRole("link", { name: "Rescue Me" })).toBeNull();
  });

  it("shows no registry line without registry URLs, and takes localized text", () => {
    const { container, rerender } = render(<AdoptablePetsSection mode="local" localPets={localPets} />);
    expect(container.textContent).not.toContain("view all pets");
    rerender(
      <AdoptablePetsSection
        mode="local"
        localPets={localPets}
        externalRegistries={{ petfinderProfileUrl: "https://a.example", rescueMeProfileUrl: "https://b.example", label: "O vea todas las mascotas en", listConjunction: " o " }}
      />,
    );
    expect(container.textContent).toContain("O vea todas las mascotas en Petfinder o Rescue Me.");
  });
});
