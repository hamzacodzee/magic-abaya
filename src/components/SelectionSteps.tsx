import { useMemo } from "react";
import { colors, embellishments, materials, shapes } from "../data/catalog";
import type { ColorId, EmbellishmentId, MaterialId, ShapeId } from "../data/types";
import { CoverflowCarousel } from "./CoverflowCarousel";
import type { CoverflowItem } from "./CoverflowCarousel";
import { StepHeader } from "./StepHeader";

interface StepProps<T extends string> {
  value?: T;
  pendingId: T | null;
  onSelect: (id: T) => void;
}

const COLOR_DESCRIPTIONS: Record<ColorId, string> = {
  black: "A timeless, deep obsidian tone with effortless poise.",
  pink: "A soft, romantic blush rose with warm luminosity.",
  emerald: "A rich, jewel-toned forest green of quiet depth.",
  chocolate: "A warm, earthy espresso brown with understated grace.",
};

export function MaterialStep({ value, pendingId, onSelect }: StepProps<MaterialId>) {
  const items = useMemo<CoverflowItem<MaterialId>[]>(
    () =>
      materials.map((item) => ({
        id: item.id,
        title: item.name,
        description: item.description,
        image: item.image,
        imageAlt: `${item.name} fabric`,
      })),
    [],
  );

  return (
    <section className="step-section step-section--carousel" aria-label="Choose your fabric">
      <StepHeader
        eyebrow="Step 01 · Fabric"
        title={
          <>
            Begin with the <em>Fabric</em>
          </>
        }
        subtitle="Swipe to browse. Tap the center design to choose."
      />
      <CoverflowCarousel
        items={items}
        selectedId={value}
        pendingId={pendingId}
        onSelect={onSelect}
      />
    </section>
  );
}

export function ShapeStep({ value, pendingId, onSelect }: StepProps<ShapeId>) {
  const items = useMemo<CoverflowItem<ShapeId>[]>(
    () =>
      shapes.map((item) => ({
        id: item.id,
        title: item.name,
        description: item.description,
        image: item.image,
        imageAlt: `${item.name} abaya silhouette`,
      })),
    [],
  );

  return (
    <section className="step-section step-section--carousel" aria-label="Choose your silhouette">
      <StepHeader
        eyebrow="Step 02 · Silhouette"
        title={
          <>
            Find Your <em>Silhouette</em>
          </>
        }
        subtitle="Swipe to browse. Tap the center design to choose."
      />
      <CoverflowCarousel
        items={items}
        selectedId={value}
        pendingId={pendingId}
        onSelect={onSelect}
      />
    </section>
  );
}

export function ColorStep({ value, pendingId, onSelect }: StepProps<ColorId>) {
  const items = useMemo<CoverflowItem<ColorId>[]>(
    () =>
      colors.map((item) => ({
        id: item.id,
        title: item.name,
        description: COLOR_DESCRIPTIONS[item.id],
        image: item.image,
        imageAlt: `${item.name} abaya`,
        swatchTone: item.tone,
      })),
    [],
  );

  return (
    <section className="step-section step-section--carousel" aria-label="Choose your color">
      <StepHeader
        eyebrow="Step 03 · Colour"
        title={
          <>
            Choose Your <em>Colour</em>
          </>
        }
        subtitle="Swipe to browse. Tap the center design to choose."
      />
      <CoverflowCarousel
        items={items}
        selectedId={value}
        pendingId={pendingId}
        onSelect={onSelect}
      />
    </section>
  );
}

export function EmbellishmentStep({
  value,
  pendingId,
  onSelect,
}: StepProps<EmbellishmentId>) {
  const items = useMemo<CoverflowItem<EmbellishmentId>[]>(
    () =>
      embellishments.map((style) => ({
        id: style.id,
        title: style.name,
        description: style.description,
        image: style.mainImage,
        imageAlt: `${style.name} embellishment detail`,
      })),
    [],
  );

  return (
    <section
      className="step-section step-section--carousel"
      aria-label="Choose your embellishment details"
    >
      <StepHeader
        eyebrow="Step 04 · Details"
        title={
          <>
            Add a Touch of <em>Elegance</em>
          </>
        }
        subtitle="Swipe to browse. Tap the center design to choose."
      />
      <CoverflowCarousel
        items={items}
        selectedId={value}
        pendingId={pendingId}
        onSelect={onSelect}
      />
    </section>
  );
}
