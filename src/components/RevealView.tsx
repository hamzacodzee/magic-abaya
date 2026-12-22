import { useMemo } from "react";
import { getEmbellishmentStepImage, inventory } from "../data/catalog";
import type { AbayaSelections } from "../data/types";
import { matchInventory } from "../services/matchInventory";
import { CoverflowCarousel } from "./CoverflowCarousel";
import type { CoverflowItem } from "./CoverflowCarousel";
import { StepHeader } from "./StepHeader";

const generatedRevealConfigurations = new Set([
  "nida/umbrella/chocolate/elegant-lace",
]);

interface RevealViewProps {
  selections: AbayaSelections;
  onDiscover: () => void;
}

export function RevealView({ selections, onDiscover }: RevealViewProps) {
  const match = useMemo(() => matchInventory(selections), [selections]);

  const exactItem = useMemo(
    () =>
      inventory.find(
        (item) =>
          item.material === selections.material &&
          item.shape === selections.shape &&
          item.color === selections.color &&
          item.embellishmentStyle === selections.embellishmentStyle,
      ),
    [selections],
  );

  const detailViews = useMemo<CoverflowItem<string>[]>(() => {
    const configurationKey = `${selections.material}/${selections.shape}/${selections.color}/${selections.embellishmentStyle}`;
    const generatedReveal = generatedRevealConfigurations.has(configurationKey);
    const selectedImage = getEmbellishmentStepImage(
      selections.embellishmentStyle,
      selections.material,
      selections.shape,
      selections.color,
    ).image;
    const hasSelectedPreview = selectedImage.startsWith(
      "/images/generated/step04/",
    );
    const name = exactItem?.name ?? "Your selected design";
    const images = generatedReveal
      ? {
          full: selectedImage,
          front: `/images/generated/reveal/${configurationKey}/front.jpg`,
          back: `/images/generated/reveal/${configurationKey}/back.jpg`,
          closeup: `/images/generated/reveal/${configurationKey}/sleeves.jpg`,
        }
      : exactItem
        ? {
            ...exactItem.images,
            full: hasSelectedPreview ? selectedImage : exactItem.images.full,
          }
        : undefined;

    if (!images) {
      return hasSelectedPreview
        ? [
            {
              id: "full",
              title: "Full View",
              description: name,
              image: selectedImage,
              imageAlt: `${name} full view`,
            },
          ]
        : [];
    }

    return [
      {
        id: "full",
        title: "Full View",
        description: name,
        image: images.full,
        imageAlt: `${name} full view`,
      },
      {
        id: "front",
        title: "Full Front",
        description: "Front silhouette & sleeves",
        image: images.front,
        imageAlt: `${name} full front view`,
      },
      {
        id: "back",
        title: "Full Back",
        description: "Back silhouette & hem",
        image: images.back,
        imageAlt: `${name} full back view`,
      },
      {
        id: "closeup",
        title: generatedReveal ? "Sleeve Close-up" : "Close-up",
        description: "Sleeve embellishment detail",
        image: images.closeup,
        imageAlt: `${name} sleeve close-up detail`,
      },
    ];
  }, [exactItem, selections]);

  const revealAvailable = detailViews.length > 0;

  return (
    <section className="reveal-dark-section step-section--carousel" aria-label="Your matched abaya">
      <StepHeader
        eyebrow={
          match.matchType === "exact"
            ? "Your Edit · Perfect Match"
            : "Your Edit · Curated Match"
        }
        title={
          <>
            Your Signature <em>Abaya</em>
          </>
        }
      />

      {revealAvailable ? (
        <CoverflowCarousel
          items={detailViews}
          selectedId="full"
          hideDescription={false}
          hideAutoplay
        />
      ) : (
        <p className="reveal-pending-message">
          Exact front, back, and sleeve detail views are being prepared for this design.
        </p>
      )}

      <div className="reveal-discover-wrap">
        <button
          type="button"
          className="reveal-discover-btn"
          onClick={onDiscover}
        >
          <span>Continue</span>
          <span className="welcome-cta-arrow reveal-cta-arrow" aria-hidden="true">
            ↗
          </span>
          <span className="cta-progress-track" aria-hidden="true">
            <span className="cta-progress-fill" />
          </span>
        </button>
      </div>
    </section>
  );
}
