/**
 * SHARED PATTERN: do not edit in a site repo.
 * Source: github.com/4LeggedIT/internal-tools
 *   4leggedit-websites/templates-sources/patterns/AdoptableSlideshowSection.tsx
 * Change it there, then sync it to every site.
 */
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Pause, Play } from "lucide-react";
import type { PetCardItem } from "@/components/patterns/PetCard";
import DocumentToolbar, { ToolbarButton } from "@/components/patterns/DocumentToolbar";
import PetSheet, { PetSheetStyles, type PetSheetLabels } from "@/components/patterns/PetSheet";

export type AdoptableSlideshowSectionLabels = {
  pageTitle?: string;
  petsAvailableSuffix?: string;
  loadingCount?: string;
  pauseLabel?: string;
  playLabel?: string;
  fullscreenLabel?: string;
  exitFullscreenLabel?: string;
  loadingSlideshow?: string;
  noAvailableLabel?: string;
  noPhotoLabel?: string;
  previousLabel?: string;
  nextLabel?: string;
  goodWith?: string;
  goodWithDogs?: string;
  goodWithKids?: string;
  goodWithCats?: string;
  detailsOnProfile?: string;
  /** Wording on each slide (the same labels the flyer and kennel cards use). */
  sheet?: PetSheetLabels;
};

type AdoptableSlideshowSectionProps = {
  pets: PetCardItem[];
  isLoading?: boolean;
  orgName: string;
  orgLogoSrc?: string;
  adoptUrl: string;
  slideIntervalMs?: number;
  /** Address of one pet's own page, for its QR code. Return undefined to use `adoptUrl`. */
  profileUrl?: (pet: PetCardItem) => string | undefined;
  contactLine?: string;
  /** Shows the adoption fee on each slide when the pet has one. Default true. */
  showAdoptionFee?: boolean;
  labels?: AdoptableSlideshowSectionLabels;
};

const AdoptableSlideshowSection = ({
  pets,
  isLoading = false,
  orgName,
  orgLogoSrc,
  adoptUrl,
  slideIntervalMs = 6000,
  profileUrl,
  contactLine,
  showAdoptionFee = true,
  labels = {},
}: AdoptableSlideshowSectionProps) => {
  const {
    pageTitle = "Adoptable Pets Slideshow",
    petsAvailableSuffix = "pets available",
    loadingCount = "Loading…",
    pauseLabel = "Pause",
    playLabel = "Play",
    fullscreenLabel = "Full screen",
    exitFullscreenLabel = "Exit full screen",
    loadingSlideshow = "Loading slideshow…",
    noAvailableLabel = "No adoptable pets found yet.",
    noPhotoLabel = "No photo available",
    previousLabel = "Previous",
    nextLabel = "Next",
    sheet = {},
  } = labels;

  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!isPlaying || pets.length <= 1) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % pets.length), slideIntervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, pets.length, slideIntervalMs]);

  useEffect(() => {
    // The browser left full screen (Esc, for example): leave presentation mode too.
    const onFsChange = () => { if (!document.fullscreenElement) setIsFullscreen(false); };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const goNext = () => setIndex((i) => (i + 1) % pets.length);
  const goPrev = () => setIndex((i) => (i - 1 + pets.length) % pets.length);
  // Presentation mode covers the whole window with just the slide (no page or site header), and also asks the
  // browser for true full screen where it allows it. Esc leaves either way.
  const toggleFullscreen = async () => {
    if (isFullscreen) {
      setIsFullscreen(false);
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => undefined);
      return;
    }
    setIsFullscreen(true);
    await rootRef.current?.requestFullscreen?.().catch(() => undefined);
  };

  const wakeControls = () => {
    setShowControls(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setShowControls(false), 2500);
  };

  useEffect(() => {
    if (!isFullscreen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    wakeControls();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") { setIndex((i) => (i + 1) % Math.max(pets.length, 1)); wakeControls(); }
      if (event.key === "ArrowLeft") { setIndex((i) => (i - 1 + Math.max(pets.length, 1)) % Math.max(pets.length, 1)); wakeControls(); }
      if (event.key === "Escape") { setIsFullscreen(false); }
      if (event.key === " ") { event.preventDefault(); setIsPlaying((v) => !v); wakeControls(); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(hideTimer.current);
    };
  }, [isFullscreen, pets.length]);

  const current = pets.length ? pets[Math.min(index, pets.length - 1)] : undefined;
  const btnStyle = {
    display: "inline-flex", alignItems: "center", gap: 4,
    border: "1px solid #e5e7eb", borderRadius: 6, padding: "8px 12px",
    fontSize: 13, fontWeight: 500, background: "#fff", cursor: "pointer",
  } as const;

  return (
    <div
      ref={rootRef}
      className={isFullscreen ? "ps-fs" : undefined}
      onMouseMove={isFullscreen ? wakeControls : undefined}
      style={{
        minHeight: isFullscreen ? undefined : "100vh",
        position: isFullscreen ? "fixed" : undefined,
        inset: isFullscreen ? 0 : undefined,
        zIndex: isFullscreen ? 2147483000 : undefined,
        height: isFullscreen ? "100vh" : undefined,
        background: isFullscreen ? "#000" : "#fff",
        display: "flex",
        flexDirection: "column",
        justifyContent: isFullscreen ? "center" : undefined,
        cursor: isFullscreen && !showControls ? "none" : undefined,
        fontFamily: "'Segoe UI', system-ui, Arial, sans-serif",
      }}
    >
      <PetSheetStyles />
      {/* Previous and next are screen controls; they never belong on paper. */}
      <style>{`@media print { .ss-pager { display: none !important; } }`}</style>
      {!isFullscreen ? (
        <DocumentToolbar
          title={pageTitle}
          description={isLoading ? loadingCount : `${pets.length} ${petsAvailableSuffix}`}
          actions={
            <>
              <ToolbarButton onClick={() => setIsPlaying((v) => !v)}>
                {isPlaying ? <Pause style={{ width: 16, height: 16 }} /> : <Play style={{ width: 16, height: 16 }} />}
                {isPlaying ? pauseLabel : playLabel}
              </ToolbarButton>
              <ToolbarButton variant="primary" onClick={toggleFullscreen}>
                <Maximize2 style={{ width: 16, height: 16 }} />
                {fullscreenLabel}
              </ToolbarButton>
            </>
          }
        />
      ) : null}

      <main style={{ flex: isFullscreen ? "none" : 1, padding: isFullscreen ? 0 : "24px 16px" }}>
        <div style={isFullscreen ? { width: "min(100vw, calc(100vh * 16 / 9))", margin: "0 auto" } : { maxWidth: 1152, margin: "0 auto", height: "100%" }}>
          {isLoading ? (
            <div style={{ border: "1px solid #e5e7eb", borderRadius: 12, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: 48, color: "#6b7280" }}>
              {loadingSlideshow}
            </div>
          ) : !current ? (
            <div style={{ border: "1px solid #e5e7eb", borderRadius: 12, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: 48, color: "#6b7280" }}>
              {noAvailableLabel}
            </div>
          ) : (
            <div>
              <PetSheet
                pet={current}
                variant="slide"
                orgName={orgName}
                orgLogoSrc={orgLogoSrc}
                qrUrl={profileUrl?.(current) ?? adoptUrl}
                showAdoptionFee={showAdoptionFee}
                contactLine={contactLine}
                labels={{ noPhoto: noPhotoLabel, ...sheet }}
              />
              {!isFullscreen ? (
                <div className="ss-pager" style={{ marginTop: 12, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <button type="button" style={btnStyle} onClick={goPrev}>
                    <ChevronLeft style={{ width: 16, height: 16 }} />
                    {previousLabel}
                  </button>
                  <p style={{ fontSize: 13, color: "#6b7280" }}>{index + 1} / {pets.length}</p>
                  <button type="button" style={btnStyle} onClick={goNext}>
                    {nextLabel}
                    <ChevronRight style={{ width: 16, height: 16 }} />
                  </button>
                </div>
              ) : null}
            </div>
          )}
        </div>

        {isFullscreen ? (
          <div
            style={{
              position: "fixed", left: "50%", bottom: 16, transform: "translateX(-50%)",
              display: "flex", alignItems: "center", gap: 8, padding: 8, borderRadius: 10,
              background: "rgba(17,24,39,0.8)", opacity: showControls ? 1 : 0, transition: "opacity .3s",
              pointerEvents: showControls ? "auto" : "none",
            }}
          >
            <button type="button" style={btnStyle} onClick={goPrev}><ChevronLeft style={{ width: 16, height: 16 }} />{previousLabel}</button>
            <button type="button" style={btnStyle} onClick={() => setIsPlaying((v) => !v)}>
              {isPlaying ? <Pause style={{ width: 16, height: 16 }} /> : <Play style={{ width: 16, height: 16 }} />}
              {isPlaying ? pauseLabel : playLabel}
            </button>
            <button type="button" style={btnStyle} onClick={goNext}>{nextLabel}<ChevronRight style={{ width: 16, height: 16 }} /></button>
            <button type="button" style={btnStyle} onClick={toggleFullscreen}><Minimize2 style={{ width: 16, height: 16 }} />{exitFullscreenLabel}</button>
          </div>
        ) : null}
      </main>
    </div>
  );
};

export default AdoptableSlideshowSection;
