/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/lib/pet-status.ts
 * Change it there, then sync it to every site.
 */
/** Maps a free-text status to a theme-token pill so each site keeps its own palette. */
export const statusPillClass = (status?: string) => {
  const value = (status ?? "").toLowerCase();
  if (/available|adoptable/.test(value)) return "bg-primary text-primary-foreground";
  if (/process|pending|hold|adopted/.test(value)) return "bg-accent text-accent-foreground";
  return "bg-secondary text-secondary-foreground";
};
