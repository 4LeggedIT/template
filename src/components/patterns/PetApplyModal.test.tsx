import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import PetCard, { type PetCardItem } from "@/components/patterns/PetCard";
import { pawPlacerEmbedUrl, usePetApplyModal } from "@/components/patterns/PetApplyModal";
import { APPLICATION_CLOSE_MESSAGE } from "@/lib/application-messages";

const applyUrl = "https://www.pawplacer.com/adopter/ORG?petId=PET1";
const pet: PetCardItem = { id: "p1", name: "Willow", imageSrc: "/w.jpg", applyUrl };

const Harness = ({ url = applyUrl, newTabOnly = false }: { url?: string; newTabOnly?: boolean }) => {
  const { onApply, modal } = usePetApplyModal({ title: "Adoption application", newTabOnly });
  return (
    <MemoryRouter>
      <PetCard pet={{ ...pet, applyUrl: url }} variant="adoptable" onApply={onApply} />
      {modal}
    </MemoryRouter>
  );
};

describe("pawPlacerEmbedUrl", () => {
  it("maps an application link to the frameable form with the dog preselected", () => {
    expect(pawPlacerEmbedUrl(applyUrl)).toBe("https://www.pawplacer.com/embed/component/adopter/ORG?theme=light&petId=PET1");
  });
  it("ignores other hosts and paths", () => {
    expect(pawPlacerEmbedUrl("https://example.org/adopter/ORG?petId=1")).toBeNull();
    expect(pawPlacerEmbedUrl("https://www.pawplacer.com/other/ORG")).toBeNull();
    expect(pawPlacerEmbedUrl(undefined)).toBeNull();
  });
});

describe("usePetApplyModal", () => {
  it("opens the form in a modal on a plain click, and closes when the confirmation page asks", () => {
    render(<Harness />);
    const link = screen.getByRole("link", { name: "Apply to adopt" });
    expect(fireEvent.click(link)).toBe(false); // default prevented: the page is not left
    expect(screen.getByTitle("Adoption application")).toHaveAttribute(
      "src",
      "https://www.pawplacer.com/embed/component/adopter/ORG?theme=light&petId=PET1",
    );
    act(() => {
      window.dispatchEvent(new MessageEvent("message", { data: { type: APPLICATION_CLOSE_MESSAGE }, origin: "https://evil.example" }));
    });
    expect(screen.queryByTitle("Adoption application")).not.toBeNull();
    act(() => {
      window.dispatchEvent(new MessageEvent("message", { data: { type: APPLICATION_CLOSE_MESSAGE }, origin: window.location.origin }));
    });
    expect(screen.queryByTitle("Adoption application")).toBeNull();
  });

  it("keeps the normal link for modified clicks and non-PawPlacer URLs", () => {
    const { unmount } = render(<Harness />);
    expect(fireEvent.click(screen.getByRole("link", { name: "Apply to adopt" }), { ctrlKey: true })).toBe(true);
    expect(screen.queryByTitle("Adoption application")).toBeNull();
    unmount();
    render(<Harness url="https://example.org/adopt/1" />);
    expect(fireEvent.click(screen.getByRole("link", { name: "Apply to adopt" }))).toBe(true);
    expect(screen.queryByTitle("Adoption application")).toBeNull();
  });

  it("follows the normal link, with no pop-up, when newTabOnly is set", () => {
    render(<Harness newTabOnly />);
    expect(fireEvent.click(screen.getByRole("link", { name: "Apply to adopt" }))).toBe(true);
    expect(screen.queryByTitle("Adoption application")).toBeNull();
  });
});
