/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/KennelBinderCustomSection.tsx
 * Change it there, then sync it to every site.
 */
import { useEffect, useMemo, useState } from "react";
import DocumentToolbar, { ToolbarField } from "@/components/patterns/DocumentToolbar";
import KennelBinderPagesSection from "@/components/patterns/KennelBinderPagesSection";
import type { PetCardItem } from "@/components/patterns/PetCard";
import type { PrintableDocConfig } from "@/components/patterns/printable-doc-config";

type KennelBinderCustomSectionProps = {
  config: PrintableDocConfig;
};

const blankForm = {
  name: "",
  ageLabelOverride: "",
  breed: "",
  gender: "",
  size: "",
  weightLabel: "",
  coatLength: "",
  color: "",
  adoptionFeeLabel: "",
  description: "",
  goodWithDogs: false,
  goodWithKids: false,
  goodWithCats: false,
};

const KennelBinderCustomSection = ({ config }: KennelBinderCustomSectionProps) => {
  const { orgName, logoSrc, adoptUrl, fosterUrl, contact } = config;
  const contactLine = [contact.phoneDisplay, contact.website?.replace(/^https?:\/\/(www\.)?/, "")].filter(Boolean).join(" · ");

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [form, setForm] = useState(blankForm);

  const uploadedPhotoUrl = useMemo(() => {
    if (!photoFile) return "";
    return URL.createObjectURL(photoFile);
  }, [photoFile]);

  useEffect(() => {
    return () => {
      if (uploadedPhotoUrl) URL.revokeObjectURL(uploadedPhotoUrl);
    };
  }, [uploadedPhotoUrl]);

  const setValue = (key: keyof typeof form, value: string | boolean) =>
    setForm((current) => ({ ...current, [key]: value }));

  const pet: PetCardItem = {
    id: "custom-kennel-binder-page",
    name: form.name || "Pet Name",
    imageSrc: uploadedPhotoUrl || photoUrl,
    imageAlt: form.name ? `Photo of ${form.name}` : "Pet photo",
    ageLabelOverride: form.ageLabelOverride,
    breed: form.breed,
    gender: form.gender,
    size: form.size,
    weightLabel: form.weightLabel,
    coatLength: form.coatLength,
    color: form.color,
    adoptionFeeLabel: form.adoptionFeeLabel,
    description: form.description,
    // An unchecked box means "not stated", not "bad with".
    goodWithDogs: form.goodWithDogs || undefined,
    goodWithKids: form.goodWithKids || undefined,
    goodWithCats: form.goodWithCats || undefined,
  };

  // The same values PawPlacer and Petfinder use, so a manual page reads like a synced one.
  const choice = (label: string, key: "gender" | "size" | "ageLabelOverride", options: string[]) => (
    <ToolbarField label={label}>
      <select value={form[key]} onChange={(e) => setValue(key, e.target.value)}>
        <option value="">Select…</option>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </ToolbarField>
  );

  const text = (label: string, key: keyof typeof form, placeholder?: string) => (
    <ToolbarField label={label}>
      <input value={String(form[key])} onChange={(e) => setValue(key, e.target.value)} placeholder={placeholder} />
    </ToolbarField>
  );

  return (
    <div>
      <DocumentToolbar
        title="Kennel Binder Page - Manual"
        description="Fill in the details by hand. The page below uses the Kennel Card Flyer format and prints as one page."
        printLabel="Print This Binder Page"
        note="Print on Letter paper in portrait orientation."
      >
        {text("Name", "name")}
        {choice("Age", "ageLabelOverride", ["Puppy", "Kitten", "Young", "Adult", "Senior"])}
        {text("Breed", "breed")}
        {choice("Gender", "gender", ["Male", "Female"])}
        {choice("Size", "size", ["Small", "Medium", "Large", "Extra Large"])}
        {text("Adoption fee", "adoptionFeeLabel", "Example: $350")}
        {text("Weight", "weightLabel", "Example: 42 lbs")}
        {text("Coat length", "coatLength", "Example: Short coat")}
        {text("Color", "color")}
        <ToolbarField label="Upload photo">
          <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)} />
        </ToolbarField>
        <ToolbarField label="Or photo URL">
          <input value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} />
        </ToolbarField>
        <div className="dt-checks">
          <label><input type="checkbox" checked={form.goodWithDogs} onChange={(e) => setValue("goodWithDogs", e.target.checked)} /> Good with dogs</label>
          <label><input type="checkbox" checked={form.goodWithKids} onChange={(e) => setValue("goodWithKids", e.target.checked)} /> Good with kids</label>
          <label><input type="checkbox" checked={form.goodWithCats} onChange={(e) => setValue("goodWithCats", e.target.checked)} /> Good with cats</label>
        </div>
        <ToolbarField label="Bio" wide>
          <textarea value={form.description} onChange={(e) => setValue("description", e.target.value)} />
        </ToolbarField>
      </DocumentToolbar>

      <KennelBinderPagesSection
        pets={[pet]}
        orgName={orgName}
        orgLogoSrc={logoSrc}
        adoptUrl={adoptUrl}
        fosterUrl={fosterUrl}
        contactLine={contactLine}
        showToolbar={false}
      />
    </div>
  );
};

export default KennelBinderCustomSection;
