import type { CSSProperties, ReactNode } from "react";

interface ChoiceCardProps {
  image: string;
  imageAlt?: string;
  title: string;
  description?: string;
  selected: boolean;
  justSelected?: boolean;
  dimmed?: boolean;
  cardIndex?: number;
  onSelect: () => void;
  variant?: "editorial" | "swatch" | "detail";
  swatchTone?: string;
  badge?: string;
  meta?: ReactNode;
}

export function ChoiceCard({
  image,
  imageAlt = "",
  title,
  description,
  selected,
  justSelected = false,
  dimmed = false,
  cardIndex = 0,
  onSelect,
  variant = "editorial",
  swatchTone,
  badge,
  meta,
}: ChoiceCardProps) {
  return (
    <button
      type="button"
      style={{ "--card-index": cardIndex } as CSSProperties}
      className={[
        "choice-card",
        `choice-card--${variant}`,
        selected ? "is-selected" : "",
        justSelected ? "is-just-selected" : "",
        dimmed ? "is-dimmed" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={onSelect}
      aria-pressed={selected}
    >
      <div className="choice-card-media">
        <img src={image} alt={imageAlt} loading="eager" />
        {badge && <span className="choice-card-badge">{badge}</span>}
        <span className="choice-card-check" aria-hidden="true">
          {selected ? "✓" : ""}
        </span>
      </div>

      <div className="choice-card-body">
        <div className="choice-card-heading">
          {swatchTone && (
            <span
              className="choice-card-swatch"
              style={{ backgroundColor: swatchTone }}
              aria-hidden="true"
            />
          )}
          <h2 className="choice-card-title">{title}</h2>
        </div>

        {description && <p className="choice-card-desc">{description}</p>}
        {meta}
      </div>
    </button>
  );
}
