import { render, screen } from "@testing-library/react";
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
});
