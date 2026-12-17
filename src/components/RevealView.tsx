import { useMemo } from "react";
import { inventory } from "../data/catalog";
import type { AbayaSelections } from "../data/types";
import { matchInventory } from "../services/matchInventory";
import { CoverflowCarousel } from "./CoverflowCarousel";
import type { CoverflowItem } from "./CoverflowCarousel";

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
        image: item.images.full,
        imageAlt: item.name,
      })),
    [],
  );

  return (
    <section className="reveal-dark-section" aria-label="Your matched abaya">
      <CoverflowCarousel
        items={items}
        selectedId={match.inventoryItemId}
        hideDescription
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
