/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/PageSearch.tsx
 * Change it there, then sync it to every site.
 */
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { highlightRuns } from "@/lib/text-search";
import { cn } from "@/lib/utils";

export type PageSearchLabels = {
  /** Accessible name of the search box. */
  label?: string;
  placeholder?: string;
  clear?: string;
  results?: (count: number) => string;
  noResultsTitle?: (query: string) => string;
  noResultsDescription?: string;
  showAll?: string;
};

const DEFAULTS: Required<PageSearchLabels> = {
  label: "Search this page",
  placeholder: "Search",
  clear: "Clear search",
  results: (count) => `${count} ${count === 1 ? "result" : "results"}`,
  noResultsTitle: (query) => `Nothing matches “${query}”`,
  noResultsDescription: "Try a different word.",
  showAll: "Show everything",
};

/** A list shorter than this can be read at a glance, so it gets no search box. */
const DEFAULT_MIN_ITEMS = 8;

type PageSearchProps = {
  query: string;
  onQueryChange: (query: string) => void;
  /** Number of items matching the query; shown while searching. */
  resultCount: number;
  /** Number of items on the page before any search. */
  itemCount: number;
  /** The box shows only when `itemCount` is at least this. Default 8. */
  minItems?: number;
  className?: string;
  /** "inline" is the compact full-width box used inside a list section, with the count for screen readers only. */
  variant?: "default" | "inline";
  labels?: PageSearchLabels;
};

/** The search box and its result count, or nothing on a short list. Pair with `useTextSearch()` from `lib/text-search`. */
const PageSearch = ({
  query,
  onQueryChange,
  resultCount,
  itemCount,
  minItems = DEFAULT_MIN_ITEMS,
  className,
  variant = "default",
  labels,
}: PageSearchProps) => {
  if (itemCount < minItems) return null;

  const text = { ...DEFAULTS, ...labels };
  const isSearching = query.trim().length > 0;

  if (variant === "inline") {
    return (
      <div className={className}>
        <form role="search" className="relative" onSubmit={(event) => event.preventDefault()}>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={text.placeholder}
            aria-label={text.label}
            className="pl-9 pr-9 [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label={text.clear}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          ) : null}
        </form>
        <p aria-live="polite" className="sr-only">
          {isSearching ? text.results(resultCount) : ""}
        </p>
      </div>
    );
  }

  return (
    <div className={className}>
      <form role="search" className="relative mx-auto max-w-xl" onSubmit={(event) => event.preventDefault()}>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={text.placeholder}
          aria-label={text.label}
          className="h-12 rounded-full bg-card pl-12 pr-12 text-base [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            aria-label={text.clear}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-primary/10"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        ) : null}
      </form>
      {/* Stays mounted so screen readers announce the count as it changes. */}
      <p aria-live="polite" className={cn("text-center text-sm text-muted-foreground", isSearching && "mt-6")}>
        {isSearching ? text.results(resultCount) : ""}
      </p>
    </div>
  );
};

/** `text` with the searched words marked. */
export const SearchHighlight = ({ text, terms }: { text: string; terms: string[] }) => (
  <>
    {highlightRuns(text, terms).map((run, index) =>
      run.match ? (
        <mark key={index} className="rounded-sm bg-primary/25 text-inherit">
          {run.text}
        </mark>
      ) : (
        run.text
      ),
    )}
  </>
);

type SearchEmptyStateProps = {
  query: string;
  onClear: () => void;
  className?: string;
  labels?: PageSearchLabels;
};

/** Shown in place of the list when nothing matches. */
export const SearchEmptyState = ({ query, onClear, className, labels }: SearchEmptyStateProps) => {
  const text = { ...DEFAULTS, ...labels };

  return (
    <div className={cn("mx-auto max-w-2xl rounded-2xl border border-border bg-card p-8 text-center", className)}>
      <Search aria-hidden="true" className="mx-auto mb-3 h-8 w-8 text-primary" />
      <h2 className="mb-2 text-lg font-semibold">{text.noResultsTitle(query.trim())}</h2>
      <p className="mb-6 text-muted-foreground">{text.noResultsDescription}</p>
      <Button variant="outline" onClick={onClear}>
        {text.showAll}
      </Button>
    </div>
  );
};

export default PageSearch;
