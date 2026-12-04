import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import ApplicationProcessSteps from "@/components/patterns/ApplicationProcessSteps";
import type { JourneyStep } from "@/lib/application-process";

const steps: JourneyStep[] = [
  { id: "a", phase: "apply", title: "Apply", description: "Fill in the form." },
  { id: "b", phase: "after", title: { en: "Phone call", es: "Llamada" }, description: { en: "We call.", es: "Llamamos." } },
];

describe("ApplicationProcessSteps", () => {
  it("numbers the steps in order", () => {
    render(<ApplicationProcessSteps steps={steps} />);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Phone call" })).toBeInTheDocument();
  });

  it("renders the grid layout and the requested language", () => {
    const { container } = render(<ApplicationProcessSteps steps={steps} layout="grid" locale="es" />);
    expect(container.firstElementChild).toHaveClass("sm:grid-cols-2");
    expect(screen.getByRole("heading", { level: 3, name: "Llamada" })).toBeInTheDocument();
  });

  it("renders nothing for a journey with no steps", () => {
    const { container } = render(<ApplicationProcessSteps steps={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows a step's own link in the visitor's language", () => {
    const withLink: JourneyStep[] = [
      { id: "see", phase: "before", title: "See a dog", description: "Browse.", link: { label: { en: "View adoptable dogs", es: "Ver perros" }, to: "/adoptable-dogs" } },
    ];
    render(
      <MemoryRouter>
        <ApplicationProcessSteps steps={withLink} locale="es" />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "Ver perros" })).toHaveAttribute("href", "/adoptable-dogs");
  });

  it("adds a pop-up form link to the apply step when a form is given", () => {
    const form = { url: "https://example.org/apply", embedUrl: "https://example.org/embed/apply", title: "Application", buttonLabel: "Apply now" };
    render(
      <MemoryRouter>
        <ApplicationProcessSteps steps={steps} form={form} />
      </MemoryRouter>,
    );
    const links = screen.getAllByRole("link", { name: "Apply now" });
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute("href", "https://example.org/apply");
    fireEvent.click(links[0]);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.queryByText(/Having trouble/)).not.toBeInTheDocument();
  });

  it("hands each step to renderStep so the site keeps its own markup", () => {
    render(
      <MemoryRouter>
        <ApplicationProcessSteps
          steps={steps}
          className="custom-list"
          renderStep={({ title, description, index, links }) => (
            <article data-testid="custom-step">
              {index + 1}) {title}: {description}
              {links}
            </article>
          )}
        />
      </MemoryRouter>,
    );
    const items = screen.getAllByTestId("custom-step");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("1) Apply: Fill in the form.");
    expect(items[0].parentElement).toHaveClass("custom-list");
  });
});
