import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PageSearch, { SearchEmptyState, SearchHighlight } from "./PageSearch";
import { useTextSearch } from "@/lib/text-search";

const items = ["Crate training", "Vaccine schedule"];

const Harness = ({ minItems = 2 }: { minItems?: number }) => {
  const { query, setQuery, terms, matches } = useTextSearch(items, (item) => [item]);
  return (
    <>
      <PageSearch query={query} onQueryChange={setQuery} resultCount={matches.length} itemCount={items.length} minItems={minItems} />
      <ul>
        {matches.map((item) => (
          <li key={item}>
            <SearchHighlight text={item} terms={terms} />
          </li>
        ))}
      </ul>
      {matches.length === 0 ? <SearchEmptyState query={query} onClear={() => setQuery("")} /> : null}
    </>
  );
};

const type = (value: string) => fireEvent.change(screen.getByRole("searchbox"), { target: { value } });

describe("PageSearch", () => {
  it("shows everything and no count until something is typed", () => {
    render(<Harness />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.queryByText(/result/)).toBeNull();
  });

  it("shows the box only from the minimum number of items", () => {
    const { unmount } = render(<Harness minItems={3} />);
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    unmount();
    render(<Harness minItems={2} />);
    expect(screen.getByRole("searchbox")).toBeTruthy();
  });

  it("filters, counts and marks the match", () => {
    const { container } = render(<Harness />);
    type("crate");
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("1 result")).toBeTruthy();
    expect(container.querySelector("mark")?.textContent).toBe("Crate");
  });

  it("offers a way back when nothing matches", () => {
    render(<Harness />);
    type("zzzz");
    fireEvent.click(screen.getByRole("button", { name: "Show everything" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });
});
