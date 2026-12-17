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

  const items = useMemo<CoverflowItem<string>[]>(
    () =>
      inventory.map((item) => ({
        id: item.id,
        title: item.name,
        description: item.description,
        image: item.images.full,
        imageAlt: item.name,
      })),
    [],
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
        subtitle="Swipe to explore. Tap Continue when you’re ready."
      />

      <CoverflowCarousel
        items={items}
        selectedId={match.inventoryItemId}
        hideAutoplay
      />

      <div className="reveal-discover-wrap">
        <button
          type="button"
          className="reveal-discover-btn"
          onClick={onDiscover}
        >
          Continue
        </button>
      </div>
    </section>
  );
}
