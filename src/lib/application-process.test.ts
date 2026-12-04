import { describe, expect, it } from "vitest";
import {
  confirmationPath,
  confirmationSteps,
  confirmationUrl,
  hasRealForm,
  journeysWithForm,
  type Journey,
  type JourneyRegistry,
} from "@/lib/application-process";

const form = { url: "https://example.org/apply", title: "Apply", buttonLabel: "Apply" };
const confirmation = { seoTitle: "Received", heading: "Received", intro: "We got it." };

const journey = (overrides: Partial<Journey> = {}): Journey => ({
  tone: "celebratory",
  form,
  confirmation,
  steps: [
    { id: "browse", phase: "before", title: "Browse", description: "Find a dog." },
    { id: "apply", phase: "apply", title: "Apply", description: "Fill in the form." },
    { id: "call", phase: "after", title: "Call", description: "We call you.", confirmationDescription: "We will call." },
    { id: "meet", phase: "after", title: "Meet", description: "Meet the dog." },
    { id: "follow-up", phase: "after", title: "Follow-up", description: "We check in.", showOnConfirmation: false },
  ],
  ...overrides,
});

describe("confirmationSteps", () => {
  it("returns only the steps after the application step", () => {
    expect(confirmationSteps(journey()).map((s) => s.id)).toEqual(["call", "meet"]);
  });

  it("uses the confirmation wording when a step has one", () => {
    expect(confirmationSteps(journey())[0].description).toBe("We will call.");
  });

  it("returns nothing for a journey with no steps", () => {
    expect(confirmationSteps(journey({ steps: [] }))).toEqual([]);
  });

  it("treats a journey with no apply step as all-after", () => {
    const steps = [{ id: "a", phase: "after" as const, title: "A", description: "a" }];
    expect(confirmationSteps(journey({ steps })).map((s) => s.id)).toEqual(["a"]);
  });
});

describe("journeysWithForm", () => {
  it("skips journeys without a form and placeholder form URLs", () => {
    const registry: JourneyRegistry = {
      adoption: journey(),
      surrender: journey({ form: undefined }),
      foster: journey({ form: { ...form, url: "TBD" } }),
      volunteer: journey({ form: { ...form, embedUrl: "" } }),
    };
    expect(journeysWithForm(registry)).toEqual(["adoption"]);
  });

  it("accepts a journey whose embed URL is omitted or is a same-site path", () => {
    expect(hasRealForm(form)).toBe(true);
    expect(hasRealForm({ ...form, embedUrl: "/examples/received/adoption" })).toBe(true);
    expect(hasRealForm({ ...form, embedUrl: "//evil.example/x" })).toBe(false);
  });
});

describe("paths", () => {
  it("builds the /received path and the provider redirect URL", () => {
    expect(confirmationPath("adoption")).toBe("/received/adoption");
    expect(confirmationUrl("https://example.org/", "foster")).toBe("https://example.org/received/foster");
  });
});
