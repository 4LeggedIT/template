import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import TestimonialsSection, { type TestimonialItem } from "@/components/patterns/TestimonialsSection";
import { splitQuoteParagraphs } from "@/components/patterns/TestimonialsSection.helpers";

const letter: TestimonialItem = {
  id: "letter",
  quote: "Opening paragraph.\n\nA line.\nAnother line.\nA third line.\n\nClosing paragraph.",
  pullQuote: "Opening paragraph.",
  author: "Sam",
  authorMeta: "Foster Family",
  authorHref: "https://example.org",
};

describe("splitQuoteParagraphs", () => {
  it("splits on blank lines and keeps single newlines inside a paragraph", () => {
    expect(splitQuoteParagraphs(letter.quote)).toEqual([
      "Opening paragraph.",
      "A line.\nAnother line.\nA third line.",
      "Closing paragraph.",
    ]);
  });

  it("normalizes CRLF and whitespace around newlines, and collapses 3+ newlines", () => {
    expect(splitQuoteParagraphs("One.  \r\n\r\n  Two.\n\n\n\nThree.\n")).toEqual(["One.", "Two.", "Three."]);
  });
});

describe("TestimonialsSection longform", () => {
  it("renders every paragraph, with a line break per grouped line", () => {
    const { container } = render(<TestimonialsSection testimonials={[letter]} layout="longform" />);

    const quote = container.querySelector("blockquote");
    expect(quote?.querySelectorAll("p")).toHaveLength(3);
    expect(quote?.querySelectorAll("br")).toHaveLength(2);
  });

  it("renders the body without italics or literal quote characters", () => {
    const { container } = render(<TestimonialsSection testimonials={[letter]} layout="longform" />);

    const quote = container.querySelector("blockquote");
    expect(quote?.className).not.toContain("italic");
    expect(quote?.textContent).not.toContain('"');
  });

  it("hides the pull quote from assistive tech because it repeats the body", () => {
    const { container } = render(<TestimonialsSection testimonials={[letter]} layout="longform" />);

    expect(container.querySelector('p[aria-hidden="true"]')?.textContent).toBe("Opening paragraph.");
  });

  it("links the attribution meta and drops an unsafe scheme", () => {
    const { rerender } = render(<TestimonialsSection testimonials={[letter]} layout="longform" />);
    expect(screen.getByRole("link", { name: "Foster Family" })).toHaveAttribute("href", "https://example.org");

    rerender(
      <TestimonialsSection
        testimonials={[{ ...letter, authorHref: "javascript:alert(1)" }]}
        layout="longform"
      />,
    );
    expect(screen.queryByRole("link", { name: "Foster Family" })).not.toBeInTheDocument();
    expect(screen.getByText("Foster Family")).toBeInTheDocument();
  });

  it("ignores featuredStrategy and selects deterministically by featuredIndex", () => {
    const items: TestimonialItem[] = [
      { id: "a", quote: "First letter." },
      { id: "b", quote: "Second letter." },
    ];

    for (let attempt = 0; attempt < 20; attempt += 1) {
      const { container, unmount } = render(
        <TestimonialsSection
          testimonials={items}
          layout="longform"
          featuredIndex={1}
          featuredStrategy="randomOnLoad"
        />,
      );
      expect(container.querySelector("blockquote")?.textContent).toBe("Second letter.");
      unmount();
    }
  });

  it("ignores excerpt in longform but uses it in grid and featured", () => {
    const long: TestimonialItem = { id: "x", quote: "The whole thing.", excerpt: "Short version." };

    const { container: longform } = render(<TestimonialsSection testimonials={[long]} layout="longform" />);
    expect(longform.querySelector("blockquote")?.textContent).toBe("The whole thing.");

    const { container: grid } = render(<TestimonialsSection testimonials={[long]} layout="grid" />);
    expect(grid.textContent).toContain("Short version.");
    expect(grid.textContent).not.toContain("The whole thing.");

    const { container: featured } = render(<TestimonialsSection testimonials={[long]} layout="featured" />);
    expect(featured.textContent).toContain("Short version.");
  });

  it("falls back to the full quote when no excerpt is set", () => {
    const { container } = render(
      <TestimonialsSection testimonials={[{ id: "y", quote: "Only the quote." }]} layout="grid" />,
    );

    expect(container.textContent).toContain("Only the quote.");
  });
});

describe("TestimonialsSection collapsible longform", () => {
  it("renders the full quote in a closed <details> disclosure when collapsible and a pullQuote is set", () => {
    const { container } = render(
      <TestimonialsSection testimonials={[letter]} layout="longform" collapsible />,
    );

    const details = container.querySelector("details");
    expect(details).not.toBeNull();
    expect(details).not.toHaveAttribute("open");
    // The full quote still ships in the markup — collapse is native browser
    // behavior, not something that hides content from the rendered HTML.
    expect(details?.querySelector("blockquote")?.textContent).toContain("Closing paragraph.");
  });

  it("shows the default toggle label, and a call-site override", () => {
    const { rerender } = render(
      <TestimonialsSection testimonials={[letter]} layout="longform" collapsible />,
    );
    expect(screen.getByText("Read the full letter")).toBeInTheDocument();

    rerender(
      <TestimonialsSection
        testimonials={[letter]}
        layout="longform"
        collapsible
        labels={{ readMoreLabel: "Leer la carta completa" }}
      />,
    );
    expect(screen.getByText("Leer la carta completa")).toBeInTheDocument();
  });

  it("falls back to the always-expanded rendering without a pullQuote", () => {
    const { noPullQuote } = { noPullQuote: { ...letter, pullQuote: undefined } };
    const { container } = render(
      <TestimonialsSection testimonials={[noPullQuote]} layout="longform" collapsible />,
    );

    expect(container.querySelector("details")).toBeNull();
    expect(container.querySelector("blockquote")).not.toBeNull();
  });

  it("ignores collapsible outside of longform", () => {
    const { container } = render(
      <TestimonialsSection testimonials={[letter]} layout="grid" collapsible />,
    );
    expect(container.querySelector("details")).toBeNull();
  });

  it("defaults to always-expanded when collapsible is omitted", () => {
    const { container } = render(<TestimonialsSection testimonials={[letter]} layout="longform" />);
    expect(container.querySelector("details")).toBeNull();
    expect(container.querySelector("blockquote")).not.toBeNull();
  });
});

describe("TestimonialsSection translation disclosure", () => {
  const translated: TestimonialItem = {
    id: "translated",
    quote: "Traduccion mostrada al lector.",
    author: "Natalie",
    authorMeta: "Adoptante",
    sourceLocale: "en",
    translationNote: "Traducido del original en ingles.",
  };

  it.each(["longform", "featured", "grid"] as const)("renders the note in the %s footer", (layout) => {
    render(<TestimonialsSection testimonials={[translated]} layout={layout} />);
    expect(screen.getByRole("note")).toHaveTextContent("Traducido del original en ingles.");
  });

  it("renders nothing when the item carries no note", () => {
    const { translationNote: _omitted, ...untranslated } = translated;
    render(<TestimonialsSection testimonials={[untranslated]} layout="longform" />);
    expect(screen.queryByRole("note")).toBeNull();
  });

  it("discloses only the translated items in a mixed grid", () => {
    // The direction is the call site's to decide, and it is not always en -> es:
    // a Spanish-authored quote read in English is equally a translation.
    const fromSpanish: TestimonialItem = {
      id: "from-spanish",
      quote: "Translation shown to the reader.",
      author: "Mateo",
      sourceLocale: "es",
      translationNote: "Translated from the original Spanish.",
    };
    const original: TestimonialItem = { id: "original", quote: "The author's own words.", author: "Sam" };
    render(<TestimonialsSection testimonials={[translated, fromSpanish, original]} layout="grid" columns={3} />);

    const notes = screen.getAllByRole("note").map((node) => node.textContent);
    expect(notes).toEqual(["Traducido del original en ingles.", "Translated from the original Spanish."]);
  });

  it("renders the note even when the item has no attribution to sit under", () => {
    render(
      <TestimonialsSection
        testimonials={[{ id: "anon", quote: "Sin atribucion.", translationNote: "Traducido del original en ingles." }]}
        layout="longform"
      />,
    );
    expect(screen.getByRole("note")).toBeInTheDocument();
  });
});

describe("star rating", () => {
  const rated: TestimonialItem = {
    id: "rated",
    quote: "Four solid stars.",
    author: "Carly",
    rating: 4,
  };

  it.each(["longform", "featured", "grid"] as const)("renders the rating in the %s layout", (layout) => {
    render(<TestimonialsSection testimonials={[rated]} layout={layout} />);
    expect(screen.getByText("Rated 4 out of 5 stars")).toBeInTheDocument();
  });

  it("fills to the rating and leaves the remainder empty", () => {
    render(<TestimonialsSection testimonials={[rated]} layout="longform" />);
    // Glyphs are aria-hidden, so assert on the rendered text rather than a role.
    expect(screen.getByText("★★★★")).toBeInTheDocument();
    expect(screen.getByText("☆")).toBeInTheDocument();
  });

  it("hides the glyphs from assistive tech and announces the rating once", () => {
    const { container } = render(<TestimonialsSection testimonials={[rated]} layout="longform" />);
    expect(container.querySelector('[aria-hidden="true"].tracking-\\[0\\.15em\\]')).not.toBeNull();
    expect(screen.getAllByText(/out of 5 stars/)).toHaveLength(1);
  });

  it("renders nothing when the item carries no rating", () => {
    const { rating: _omitted, ...unrated } = rated;
    render(<TestimonialsSection testimonials={[unrated]} layout="longform" />);
    expect(screen.queryByText(/out of 5 stars/)).toBeNull();
    expect(screen.queryByText(/★/)).toBeNull();
  });

  it("renders the rating even when the item has no attribution to sit under", () => {
    render(
      <TestimonialsSection testimonials={[{ id: "anon", quote: "No name.", rating: 5 }]} layout="longform" />,
    );
    expect(screen.getByText("Rated 5 out of 5 stars")).toBeInTheDocument();
  });

  it("substitutes {rating} into a call-site label override", () => {
    render(
      <TestimonialsSection
        testimonials={[rated]}
        layout="longform"
        labels={{ ratingLabel: "Valoracion: {rating} de 5 estrellas" }}
      />,
    );
    expect(screen.getByText("Valoracion: 4 de 5 estrellas")).toBeInTheDocument();
  });

  it("rates only the items that carry a rating in a mixed grid", () => {
    const unrated: TestimonialItem = { id: "unrated", quote: "No stars here.", author: "Sam" };
    render(<TestimonialsSection testimonials={[rated, unrated]} layout="grid" columns={2} />);
    expect(screen.getAllByText(/out of 5 stars/)).toHaveLength(1);
  });
});

describe("author title", () => {
  const titled: TestimonialItem = {
    id: "titled",
    quote: "A letter about the work.",
    author: "Jane Smith",
    authorTitle: "Founder and CEO",
    authorMeta: "Example Rescue",
    authorHref: "https://example.org",
  };

  it.each(["longform", "featured", "grid"] as const)("renders the title in %s", (layout) => {
    render(<TestimonialsSection testimonials={[titled]} layout={layout} />);
    expect(screen.getByText("Founder and CEO")).toBeInTheDocument();
  });

  it.each(["longform", "featured", "grid"] as const)(
    "orders the title between the name and the meta in %s",
    (layout) => {
      const { container } = render(<TestimonialsSection testimonials={[titled]} layout={layout} />);
      const attribution = container.textContent ?? "";
      expect(attribution.indexOf("Jane Smith")).toBeLessThan(attribution.indexOf("Founder and CEO"));
      expect(attribution.indexOf("Founder and CEO")).toBeLessThan(
        attribution.indexOf("Example Rescue"),
      );
    },
  );

  it("leaves an item without a title unchanged", () => {
    const { authorTitle: _omitted, ...untitled } = titled;
    render(<TestimonialsSection testimonials={[untitled]} layout="longform" />);
    expect(screen.queryByText("Founder and CEO")).toBeNull();
    expect(screen.getByText("Jane Smith")).toBeInTheDocument();
  });

  it("renders the attribution block for a title-only item", () => {
    render(
      <TestimonialsSection
        testimonials={[{ id: "anon", quote: "No name.", authorTitle: "Founder and CEO" }]}
        layout="longform"
      />,
    );
    expect(screen.getByText("Founder and CEO")).toBeInTheDocument();
  });

  it("links the meta and never the title", () => {
    render(<TestimonialsSection testimonials={[titled]} layout="longform" />);
    expect(screen.getByRole("link", { name: "Example Rescue" })).toHaveAttribute(
      "href",
      "https://example.org",
    );
    expect(screen.queryByRole("link", { name: "Founder and CEO" })).not.toBeInTheDocument();
  });
});

describe("excludeFromFeatured", () => {
  const a: TestimonialItem = { id: "a", quote: "Quote A", author: "Ann", excludeFromFeatured: true };
  const b: TestimonialItem = { id: "b", quote: "Quote B", author: "Bob" };

  it("never picks an excluded item in featured, with the first strategy", () => {
    render(<TestimonialsSection testimonials={[a, b]} layout="featured" featuredStrategy="first" />);
    expect(screen.getByText(/Quote B/)).toBeInTheDocument();
    expect(screen.queryByText(/Quote A/)).not.toBeInTheDocument();
  });

  it("never picks an excluded item in featured, with the random strategy", () => {
    const random = vi.spyOn(Math, "random").mockReturnValue(0);
    render(<TestimonialsSection testimonials={[a, b]} layout="featured" />);
    random.mockRestore();
    expect(screen.getByText(/Quote B/)).toBeInTheDocument();
    expect(screen.queryByText(/Quote A/)).not.toBeInTheDocument();
  });

  it("still shows the excluded item in grid and longform", () => {
    const { unmount } = render(<TestimonialsSection testimonials={[a, b]} layout="grid" />);
    expect(screen.getByText(/Quote A/)).toBeInTheDocument();
    unmount();
    render(<TestimonialsSection testimonials={[a, b]} layout="longform" />);
    expect(screen.getByText(/Quote A/)).toBeInTheDocument();
  });

  it("falls back to the full list when every item is excluded", () => {
    render(<TestimonialsSection testimonials={[a]} layout="featured" featuredStrategy="first" />);
    expect(screen.getByText(/Quote A/)).toBeInTheDocument();
  });
});

describe("TestimonialsSection media", () => {
  const withPhoto: TestimonialItem = {
    ...letter,
    media: [{ id: "m1", kind: "image", src: "/dog.webp", alt: "A dog on a sofa" }],
  };

  it("shows a longform testimonial's photos, outside the collapsed letter", () => {
    const { container } = render(<TestimonialsSection testimonials={[withPhoto]} layout="longform" collapsible />);
    expect(screen.getByAltText("A dog on a sofa")).toBeInTheDocument();
    expect(container.querySelector("details img")).toBeNull();
  });

  it.each(["grid", "featured"] as const)("ignores photos in the %s layout", (layout) => {
    render(<TestimonialsSection testimonials={[withPhoto]} layout={layout} />);
    expect(screen.queryByAltText("A dog on a sofa")).toBeNull();
  });
});

describe("TestimonialsSection longform shuffleOnLoad", () => {
  const two: TestimonialItem[] = [
    { id: "a", quote: "First letter." },
    { id: "b", quote: "Second letter." },
  ];

  afterEach(() => vi.restoreAllMocks());

  it("shows one random letter when asked", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.9);
    render(<TestimonialsSection testimonials={two} layout="longform" shuffleOnLoad />);
    expect(screen.getByText("Second letter.")).toBeInTheDocument();
    expect(screen.queryByText("First letter.")).toBeNull();
  });

  it("keeps featuredIndex without it", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.9);
    render(<TestimonialsSection testimonials={two} layout="longform" />);
    expect(screen.getByText("First letter.")).toBeInTheDocument();
  });
});

describe("TestimonialsSection random note", () => {
  const two: TestimonialItem[] = [
    { id: "a", quote: "First letter." },
    { id: "b", quote: "Second letter." },
  ];
  const note = "We show one at random each time the page loads.";

  it.each(["featured", "longform"] as const)("says so when the %s item is picked at random", (layout) => {
    render(<TestimonialsSection testimonials={two} layout={layout} shuffleOnLoad={layout === "longform"} />);
    expect(screen.getByText(note)).toBeInTheDocument();
  });

  it("stays quiet with nothing to pick from, or without a random pick", () => {
    render(<TestimonialsSection testimonials={[two[0]]} />);
    render(<TestimonialsSection testimonials={two} layout="longform" />);
    render(<TestimonialsSection testimonials={two} featuredStrategy="first" />);
    expect(screen.queryByText(note)).toBeNull();
  });
});

