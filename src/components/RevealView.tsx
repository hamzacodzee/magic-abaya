import { useEffect, useMemo, useState } from "react";
import {
  getColor,
  getEmbellishment,
  getInventoryItem,
  getMaterial,
  getShape,
} from "../data/catalog";
import type { AbayaSelections } from "../data/types";
import { matchInventory } from "../services/matchInventory";
import { ScratchPrice } from "./ScratchPrice";

interface RevealViewProps {
  selections: AbayaSelections;
  onEdit: () => void;
  onRestart: () => void;
}

export function RevealView({ selections, onEdit, onRestart }: RevealViewProps) {
  const [confirmed, setConfirmed] = useState(false);
  const [previewImage, setPreviewImage] = useState<{
    src: string;
    alt: string;
    label: string;
  } | null>(null);

  const match = useMemo(() => matchInventory(selections), [selections]);
  const item = getInventoryItem(match.inventoryItemId);
  const style = getEmbellishment(selections.embellishmentStyle);

  if (!item) {
    throw new Error(`Inventory item "${match.inventoryItemId}" could not be found.`);
  }

  useEffect(() => {
    if (!previewImage) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreviewImage(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [previewImage]);

  const galleryThumbnails = [
    { src: item.images.front, alt: `${item.name} front view`, label: "Front" },
    { src: item.images.back, alt: `${item.name} back view`, label: "Back" },
    { src: item.images.closeup, alt: `${item.name} embellishment close-up`, label: "Detail" },
  ];

  const preferenceSummary = [
    { label: "Fabric", value: getMaterial(selections.material).name },
    { label: "Silhouette", value: getShape(selections.shape).name },
    { label: "Colour", value: getColor(selections.color).name },
    { label: "Details", value: style.name },
  ];

  return (
    <section className="reveal-section" aria-label="Your personalized abaya reveal">
      <div className="reveal-intro">
        <p className="step-eyebrow">
          <span className="step-eyebrow-line" aria-hidden="true" />
          {match.matchType === "exact" ? "A Perfect Match" : "Curated For You"}
        </p>
        <h1 className="reveal-heading">
          Your Abaya Has Been <em>Revealed.</em>
        </h1>
        <p className="reveal-subheading">
          Thoughtfully matched with an actual piece from our collection.
        </p>
      </div>

      <div className="reveal-card">
        <div className="reveal-media">
          <button
            type="button"
            className="reveal-hero-image image-preview-trigger"
            onClick={() =>
              setPreviewImage({
                src: item.images.full,
                alt: `${item.name} full-length view`,
                label: "Full view",
              })
            }
            aria-label={`Enlarge ${item.name} full-length view`}
          >
            <img src={item.images.full} alt={`${item.name} full-length view`} />
            <span className="reveal-zoom-pill">View full size ↗</span>
          </button>

          <div className="reveal-thumbs">
            {galleryThumbnails.map((image) => (
              <figure key={image.label} className="reveal-thumb-figure">
                <button
                  type="button"
                  className="reveal-thumb-btn image-preview-trigger"
                  onClick={() => setPreviewImage(image)}
                  aria-label={`Enlarge ${image.alt}`}
                >
                  <img src={image.src} alt={image.alt} />
                </button>
                <figcaption>{image.label}</figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="reveal-info">
          <div className="reveal-match-badge">
            <span
              className={`reveal-match-dot ${match.matchType === "exact" ? "is-exact" : ""}`}
              aria-hidden="true"
            />
            <span>
              {match.matchType === "exact" ? "A PERFECT MATCH" : "YOUR CLOSEST MATCH"}
            </span>
          </div>

          <h2 className="reveal-item-name">{item.name}</h2>
          <p className="reveal-item-desc">{item.description}</p>

          <div className="reveal-price-row">
            <ScratchPrice price={item.price} />
            <span className="reveal-sku">SKU · {item.sku}</span>
          </div>

          <div className={`reveal-stock ${item.stock > 0 ? "" : "is-sold-out"}`}>
            <span className="reveal-stock-dot" aria-hidden="true" />
            <span>
              {item.stock > 0
                ? `${item.stock} piece${item.stock === 1 ? "" : "s"} available`
                : "Currently out of stock"}
            </span>
          </div>

          {match.matchType === "closest" && (
            <div className="reveal-near-match">
              <strong>A thoughtful near-match</strong>
              <p>
                We matched the closest actual abaya in our edit.{" "}
                {match.differentFields
                  .map((field) => {
                    const label =
                      field === "embellishmentStyle"
                        ? "embellishment"
                        : field === "color"
                          ? "color"
                          : field;
                    const selected =
                      field === "material"
                        ? getMaterial(selections.material).name
                        : field === "shape"
                          ? getShape(selections.shape).name
                          : field === "color"
                            ? getColor(selections.color).name
                            : style.name;
                    const actual =
                      field === "material"
                        ? getMaterial(item.material).name
                        : field === "shape"
                          ? getShape(item.shape).name
                          : field === "color"
                            ? getColor(item.color).name
                            : getEmbellishment(item.embellishmentStyle).name;
                    const title = `${label.charAt(0).toUpperCase()}${label.slice(1)}`;
                    return `Your ${title}: ${selected}; this piece's ${label}: ${actual}.`;
                  })
                  .join(" ")}
              </p>
            </div>
          )}

          <div className="reveal-preferences">
            <div className="reveal-preferences-header">
              <h3>Your selected preferences</h3>
              <button type="button" onClick={onEdit}>
                Edit choices
              </button>
            </div>

            <div className="reveal-preferences-grid">
              {preferenceSummary.map((entry) => (
                <div key={entry.label} className="reveal-pref-item">
                  <span>{entry.label}</span>
                  <strong>{entry.value}</strong>
                </div>
              ))}
            </div>

            <div className="reveal-work-details">
              <span>WORK DETAILS</span>
              <p>
                {style.workType} · {style.workColor}
              </p>
              <small>{style.placement.join(" + ")}</small>
            </div>
          </div>

          <div className="reveal-actions">
            {!confirmed ? (
              <button
                type="button"
                className="reveal-primary-btn"
                onClick={() => setConfirmed(true)}
              >
                <span>Reveal My Abaya</span>
                <span aria-hidden="true">↗</span>
              </button>
            ) : (
              <div className="reveal-confirmed-box" role="status">
                <span aria-hidden="true">✦</span>
                <div>
                  <strong>Your discovery is ready.</strong>
                  <p>This is a curated inventory match, not a made-to-order design.</p>
                </div>
              </div>
            )}

            <button type="button" className="reveal-restart-btn" onClick={onRestart}>
              Start a new discovery <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>
      </div>

      {previewImage && (
        <div
          className="image-preview-backdrop"
          role="presentation"
          onClick={() => setPreviewImage(null)}
        >
          <section
            className="image-preview-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={`${item.name} ${previewImage.label}`}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="image-preview-close"
              onClick={() => setPreviewImage(null)}
              aria-label="Close image preview"
              autoFocus
            >
              ×
            </button>
            <img src={previewImage.src} alt={previewImage.alt} />
            <p>
              {item.name} · {previewImage.label}
            </p>
          </section>
        </div>
      )}
    </section>
  );
}

