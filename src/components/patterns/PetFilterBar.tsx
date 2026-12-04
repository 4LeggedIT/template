/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/PetFilterBar.tsx
 * Change it there, then sync it to every site.
 */
import { useMemo } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { PetCardItem } from "@/components/patterns/PetCard";
import {
  activePetFilterCount,
  petFilterOptions,
  type PetAgeBucket,
  type PetFilterState,
  type PetGoodWith,
  type PetSort,
} from "@/lib/pet-filters";
import { cn } from "@/lib/utils";

export type PetFilterBarLabels = {
  searchPlaceholder?: string;
  searchLabel?: string;
  clearSearch?: string;
  filters?: string;
  status?: string;
  sex?: string;
  size?: string;
  age?: string;
  goodWith?: string;
  kids?: string;
  dogs?: string;
  cats?: string;
  puppy?: string;
  young?: string;
  adult?: string;
  senior?: string;
  sortLabel?: string;
  sortLongest?: string;
  sortNewest?: string;
  sortName?: string;
  sortYoungest?: string;
  sortOldest?: string;
  clearAll?: string;
  /** Use {shown} and {total}. */
  showing?: string;
};

type PetFilterBarProps = {
  pets: PetCardItem[];
  state: PetFilterState;
  onChange: (next: PetFilterState) => void;
  shown: number;
  className?: string;
  labels?: PetFilterBarLabels;
};

const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={cn(
      "rounded-full border px-3 py-1 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      active
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border bg-background text-foreground hover:bg-muted",
    )}
  >
    {children}
  </button>
);

const toggle = <T extends string>(list: T[], value: T) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

const PetFilterBar = ({ pets, state, onChange, shown, className, labels = {} }: PetFilterBarProps) => {
  const {
    searchPlaceholder = "Search by name, breed or color",
    searchLabel = "Search pets",
    clearSearch = "Clear search",
    filters: filtersLabel = "Filters",
    status: statusLabel = "Status",
    sex: sexLabel = "Sex",
    size: sizeLabel = "Size",
    age: ageLabel = "Age",
    goodWith: goodWithLabel = "Good with",
    kids = "Kids",
    dogs = "Dogs",
    cats = "Cats",
    puppy = "Under 1 year",
    young = "1 to 3 years",
    adult = "3 to 7 years",
    senior = "7+ years",
    sortLabel = "Sort by",
    sortLongest = "Longest in rescue",
    sortNewest = "Newest arrivals",
    sortName = "Name A to Z",
    sortYoungest = "Youngest first",
    sortOldest = "Oldest first",
    clearAll = "Clear all",
    showing = "Showing {shown} of {total}",
  } = labels;

  const options = useMemo(() => petFilterOptions(pets), [pets]);
  const activeCount = activePetFilterCount(state);
  const ageText: Record<PetAgeBucket, string> = { puppy, young, adult, senior };
  const goodWithText: Record<PetGoodWith, string> = { kids, dogs, cats };

  const sorts: Array<{ value: PetSort; label: string }> = [
    ...(options.hasPostedAt
      ? ([
          { value: "longest", label: sortLongest },
          { value: "newest", label: sortNewest },
        ] as Array<{ value: PetSort; label: string }>)
      : []),
    { value: "name", label: sortName },
    { value: "youngest", label: sortYoungest },
    { value: "oldest", label: sortOldest },
  ];

  const groups: Array<{ key: "status" | "sex" | "size"; label: string; values: string[] }> = [
    { key: "status" as const, label: statusLabel, values: options.status },
    { key: "sex" as const, label: sexLabel, values: options.sex },
    { key: "size" as const, label: sizeLabel, values: options.size },
  ].filter((group) => group.values.length > 1);

  const hasPanel = groups.length > 0 || options.age.length > 1 || options.goodWith.length > 0;

  const activeChips: Array<{ id: string; label: string; remove: () => void }> = [
    ...state.status.map((v) => ({ id: `status-${v}`, label: v, remove: () => onChange({ ...state, status: toggle(state.status, v) }) })),
    ...state.sex.map((v) => ({ id: `sex-${v}`, label: v, remove: () => onChange({ ...state, sex: toggle(state.sex, v) }) })),
    ...state.size.map((v) => ({ id: `size-${v}`, label: v, remove: () => onChange({ ...state, size: toggle(state.size, v) }) })),
    ...state.age.map((v) => ({ id: `age-${v}`, label: ageText[v], remove: () => onChange({ ...state, age: toggle(state.age, v) }) })),
    ...state.goodWith.map((v) => ({
      id: `gw-${v}`,
      label: `${goodWithLabel}: ${goodWithText[v]}`,
      remove: () => onChange({ ...state, goodWith: toggle(state.goodWith, v) }),
    })),
  ];

  const reset = () => onChange({ ...state, query: "", status: [], sex: [], size: [], age: [], goodWith: [] });

  return (
    <div className={cn("space-y-3 rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4", className)}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={state.query}
            onChange={(event) => onChange({ ...state, query: event.target.value })}
            placeholder={searchPlaceholder}
            aria-label={searchLabel}
            className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden"
          />
          {state.query ? (
            <button
              type="button"
              aria-label={clearSearch}
              onClick={() => onChange({ ...state, query: "" })}
              className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        {hasPanel ? (
          <Popover>
            <PopoverTrigger asChild>
              <Button type="button" variant="outline" className="h-10 gap-2">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                {filtersLabel}
                {activeCount ? (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs text-primary-foreground">
                    {activeCount}
                  </span>
                ) : null}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[min(92vw,22rem)] space-y-4">
              {groups.map((group) => (
                <fieldset key={group.key} className="space-y-2">
                  <legend className="text-sm font-medium">{group.label}</legend>
                  <div className="flex flex-wrap gap-1.5">
                    {group.values.map((value) => (
                      <Chip
                        key={value}
                        active={state[group.key].includes(value)}
                        onClick={() => onChange({ ...state, [group.key]: toggle(state[group.key], value) })}
                      >
                        {value}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
              ))}
              {options.age.length > 1 ? (
                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium">{ageLabel}</legend>
                  <div className="flex flex-wrap gap-1.5">
                    {options.age.map((bucket) => (
                      <Chip key={bucket} active={state.age.includes(bucket)} onClick={() => onChange({ ...state, age: toggle(state.age, bucket) })}>
                        {ageText[bucket]}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
              ) : null}
              {options.goodWith.length ? (
                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium">{goodWithLabel}</legend>
                  <div className="flex flex-wrap gap-1.5">
                    {options.goodWith.map((key) => (
                      <Chip key={key} active={state.goodWith.includes(key)} onClick={() => onChange({ ...state, goodWith: toggle(state.goodWith, key) })}>
                        {goodWithText[key]}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
              ) : null}
              {activeCount ? (
                <Button type="button" variant="ghost" size="sm" onClick={reset} className="w-full">
                  {clearAll}
                </Button>
              ) : null}
            </PopoverContent>
          </Popover>
        ) : null}
      </div>

      {activeChips.length ? (
        <div className="flex flex-wrap items-center gap-1.5">
          {activeChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={chip.remove}
              className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted/70"
            >
              {chip.label}
              <X className="h-3 w-3" aria-hidden="true" />
              <span className="sr-only">{clearAll}</span>
            </button>
          ))}
          <button type="button" onClick={reset} className="px-1 text-xs font-medium text-primary hover:underline">
            {clearAll}
          </button>
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {showing.replace("{shown}", String(shown)).replace("{total}", String(pets.length))}
        </p>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="sr-only sm:not-sr-only">{sortLabel}</span>
          <select
            value={state.sort}
            onChange={(event) => onChange({ ...state, sort: event.target.value as PetSort })}
            className="h-9 rounded-lg border border-input bg-background px-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {sorts.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
};

export default PetFilterBar;
