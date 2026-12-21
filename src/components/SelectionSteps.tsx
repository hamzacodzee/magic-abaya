import { useMemo } from "react";
import {
  colors,
  embellishments,
  getColorStepImage,
  getEmbellishmentStepImage,
  getShapeStepImage,
  materials,
  shapes,
} from "../data/catalog";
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

interface ShapeStepProps extends StepProps<ShapeId> {
  material?: MaterialId;
}

export function ShapeStep({ value, pendingId, material, onSelect }: ShapeStepProps) {
  const items = useMemo<CoverflowItem<ShapeId>[]>(
    () =>
      shapes.map((item) => {
        const { image, fallbackImage } = getShapeStepImage(item.id, material);
        return {
          id: item.id,
          title: item.name,
          description: item.description,
          image,
          fallbackImage,
          imageAlt: `${material ? `${material} ` : ""}${item.name} abaya silhouette`,
        };
      }),
    [material],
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

interface ColorStepProps extends StepProps<ColorId> {
  material?: MaterialId;
  shape?: ShapeId;
}

export function ColorStep({
  value,
  pendingId,
  material,
  shape,
  onSelect,
}: ColorStepProps) {
  const items = useMemo<CoverflowItem<ColorId>[]>(
    () =>
      colors.map((item) => {
        const { image, fallbackImage } = getColorStepImage(item.id, material, shape);
        return {
          id: item.id,
          title: item.name,
          description: COLOR_DESCRIPTIONS[item.id],
          image,
          fallbackImage,
          imageAlt: `${item.name} abaya`,
          swatchTone: item.tone,
        };
      }),
    [material, shape],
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

interface EmbellishmentStepProps extends StepProps<EmbellishmentId> {
  material?: MaterialId;
  shape?: ShapeId;
  color?: ColorId;
}

export function EmbellishmentStep({
  value,
  pendingId,
  material,
  shape,
  color,
  onSelect,
}: EmbellishmentStepProps) {
  const items = useMemo<CoverflowItem<EmbellishmentId>[]>(
    () =>
      embellishments.map((style) => {
        const { image, fallbackImage } = getEmbellishmentStepImage(
          style.id,
          material,
          shape,
          color,
        );
        return {
          id: style.id,
          title: style.name,
          description: style.description,
          image,
          fallbackImage,
          imageAlt: `${style.name} embellishment detail`,
        };
      }),
    [material, shape, color],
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
