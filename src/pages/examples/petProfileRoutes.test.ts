import { describe, expect, it } from "vitest";
import { pawPlacerFeedExample } from "@/data/examples/pawplacer-feed";
import config from "../../../tools/site-build-config.mjs?raw";

describe("example pet profile routes", () => {
  it("prerenders one route per example dog", () => {
    const listed = [...config.matchAll(/"\/examples\/adoptable-pets\/([a-z0-9-]+)"/g)].map((match) => match[1]).sort();
    expect(listed).toEqual(pawPlacerFeedExample.map((pet) => pet.slug).sort());
  });
});
