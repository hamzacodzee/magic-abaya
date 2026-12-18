import { useMemo } from "react";
import { inventory } from "../data/catalog";
import type { AbayaSelections } from "../data/types";
import { matchInventory } from "../services/matchInventory";
import { CoverflowCarousel } from "./CoverflowCarousel";
import type { CoverflowItem } from "./CoverflowCarousel";
import { StepHeader } from "./StepHeader";

interface RevealViewProps {
  selections: AbayaSelections;
  onDiscover: () => void;
}

export function RevealView({ selections, onDiscover }: RevealViewProps) {
  const match = useMemo(() => matchInventory(selections), [selections]);

  const matchedItem = useMemo(
    () => inventory.find((item) => item.id === match.inventoryItemId) ?? inventory[0],
    [match.inventoryItemId],
  );

  const detailViews = useMemo<CoverflowItem<string>[]>(
    () =>
      matchedItem
        ? [
            {
              id: "full",
              title: "Full View",
              description: matchedItem.name,
              image: matchedItem.images.full,
              imageAlt: `${matchedItem.name} full view`,
            },
            {
              id: "front",
              title: "Front",
              description: "Sleeves & neckline",
              image: matchedItem.images.front,
              imageAlt: `${matchedItem.name} front view`,
            },
            {
              id: "back",
              title: "Back",
              description: "Silhouette & hem",
              image: matchedItem.images.back,
              imageAlt: `${matchedItem.name} back view`,
            },
            {
              id: "closeup",
              title: "Close-up",
              description: "Embroidery detail",
              image: matchedItem.images.closeup,
              imageAlt: `${matchedItem.name} close-up detail`,
            },
          ]
        : [],
    [matchedItem],
  );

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

      {matchedItem && (
        <CoverflowCarousel
          items={detailViews}
          selectedId="full"
          hideDescription={false}
          hideAutoplay
        />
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
