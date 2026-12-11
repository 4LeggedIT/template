import { describe, expect, it } from "vitest";
import { localizePet, localizePets, localizeSpotlightDogs } from "@/lib/localize-pets";
import { getAdoptablePetsLabels } from "@/lib/adoptable-pets-labels";

const pet = { gender: "Female", breed: "German Shepherd", size: "Large", statusLabel: "Available", ageLabel: "2 years", color: "Tan and black" };

describe("localizePet", () => {
  it("leaves English untouched", () => {
    expect(localizePet(pet, "en")).toBe(pet);
    expect(localizePets([pet], "en-US")[0]).toBe(pet);
  });

  it("translates the fixed words and the age, and keeps free text", () => {
    const es = localizePet(pet, "es");
    expect(es).toMatchObject({ gender: "Hembra", breed: "Pastor Alemán", size: "Grande", statusLabel: "Disponible", ageLabelOverride: "2 años", color: "Tan and black" });
  });

  it("shows a word with no translation as it arrived", () => {
    expect(localizePet({ ...pet, breed: "Shiba Inu" }, "es-PR").breed).toBe("Shiba Inu");
  });

  it("translates spotlight dogs and drops the birthday so the Spanish age wins", () => {
    const [dog] = localizeSpotlightDogs([{ gender: "Male", breed: "Mixed breed", age: "1 year" }], "es");
    expect(dog).toMatchObject({ gender: "Macho", breed: "Raza mixta", age: "1 año", birthDate: undefined });
  });
});

describe("getAdoptablePetsLabels", () => {
  it("returns Spanish for es and English otherwise", () => {
    expect(getAdoptablePetsLabels("es-MX").labels.applyLabel).toBe("Solicitar adopción");
    expect(getAdoptablePetsLabels("en").labels.applyLabel).toBe("Apply to adopt");
    expect(getAdoptablePetsLabels("fr").labels.applyLabel).toBe("Apply to adopt");
  });

  it("has the same keys in both languages", () => {
    const keys = (o: object): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === "object" && v ? keys(v).map((s) => `${k}.${s}`) : [k]));
    const en = getAdoptablePetsLabels("en");
    const es = getAdoptablePetsLabels("es");
    expect(keys(es.labels).sort()).toEqual(keys(en.labels).sort());
    expect(keys(es.profile).sort()).toEqual(keys(en.profile).sort());
  });
});
