/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/lib/pet-profile.ts
 * Change it there, then sync it to every site.
 */
import type { PetCardItem } from "@/components/patterns/PetCard";

/** Looks a pet up by the `slug` in the URL; undefined when no pet has it (render the site's not-found page). */
export const findPetBySlug = <T extends PetCardItem>(pets: T[], slug: string | undefined): T | undefined =>
  slug ? pets.find((pet) => pet.slug === slug) : undefined;

/** Splits a description into paragraphs on blank lines. */
export const petParagraphs = (description?: string) =>
  (description ?? "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
