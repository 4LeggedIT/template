// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// Rebuilds fixtures/pawplacer-sdk-pets.json: the recorded-payload shape adapters/pawplacer-sdk.mjs replays offline
// ({ pets, statusLabels, hiddenFields }), derived from the REST fixture so the two adapters see the same fictional pets.
import { readFileSync, writeFileSync } from "node:fs";
import { toSdkPet } from "./to-sdk.mjs";
const rest = JSON.parse(readFileSync(new URL("./pawplacer-pets.json", import.meta.url), "utf8"));
const statusLabels = { intake: "Intake", available: "Available", fostered: "Fostered", hold: "Hold", medical_treatment: "Medical Treatment", adopted: "Adopted" };
writeFileSync(new URL("./pawplacer-sdk-pets.json", import.meta.url), JSON.stringify({ pets: rest.pets.map(toSdkPet), statusLabels, hiddenFields: [] }, null, 2) + "\n");
