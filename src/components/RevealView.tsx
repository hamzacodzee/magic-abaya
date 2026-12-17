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

interface RevealViewProps {
  selections: AbayaSelections;
  skipPrelude?: boolean;
  onEdit: () => void;
  onSeeSummary: () => void;
  onRestart: () => void;
}

export function RevealView({
  selections,
  skipPrelude = false,
  onEdit,
  onSeeSummary,
  onRestart,
}: RevealViewProps) {
  const [isPrelude, setIsPrelude] = useState(!skipPrelude);
  const [preludeExiting, setPreludeExiting] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [confirmed, setConfirmed] = useState(false);
  const [previewImage, setPreviewImage] = useState<{
    src: string;
    alt: string;
    label: string;
  } | null>(null);
  const [previewClosing, setPreviewClosing] = useState(false);

  const match = useMemo(() => matchInventory(selections), [selections]);
  const item = getInventoryItem(match.inventoryItemId);
  const style = getEmbellishment(selections.embellishmentStyle);

  if (!item) {
    throw new Error(`Inventory item "${match.inventoryItemId}" could not be found.`);
  }

  const slides = useMemo(
    () => [
      { src: item.images.full, alt: `${item.name} full-length view`, label: "Full View" },
      { src: item.images.front, alt: `${item.name} front view`, label: "Front" },
      { src: item.images.back, alt: `${item.name} back view`, label: "Back" },
      { src: item.images.closeup, alt: `${item.name} embellishment close-up`, label: "Detail" },
    ],
    [item],
  );

  // Brief campaign prelude pause before revealing the abaya
  useEffect(() => {
    if (!isPrelude) return;
    const exitTimer = window.setTimeout(() => {
      setPreludeExiting(true);
    }, 1050);
    const doneTimer = window.setTimeout(() => {
      setIsPrelude(false);
    }, 1450);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [isPrelude]);

  const dismissPrelude = () => {
    if (!isPrelude || preludeExiting) return;
    setPreludeExiting(true);
    window.setTimeout(() => setIsPrelude(false), 320);
  };

  // Gentle editorial slideshow auto-advance
  useEffect(() => {
    if (isPrelude || !isAutoPlaying || previewImage) return;
    const interval = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 4600);
    return () => window.clearInterval(interval);
  }, [isPrelude, isAutoPlaying, previewImage, slides.length]);

  const closePreview = () => {
    if (!previewImage || previewClosing) return;
    setPreviewClosing(true);
    window.setTimeout(() => {
      setPreviewImage(null);
      setPreviewClosing(false);
    }, 220);
  };

  useEffect(() => {
    if (!previewImage) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePreview();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [previewImage, previewClosing]);

  const goToSlide = (index: number) => {
    setIsAutoPlaying(false);
    setActiveSlide((index + slides.length) % slides.length);
  };

  const preferenceSummary = [
    { label: "Fabric", value: getMaterial(selections.material).name },
    { label: "Silhouette", value: getShape(selections.shape).name },
    { label: "Colour", value: getColor(selections.color).name },
    { label: "Details", value: style.name },
  ];

  if (isPrelude) {
    return (
      <section
        className={`reveal-prelude ${preludeExiting ? "is-exiting" : ""}`}
        aria-label="Preparing your reveal"
        onClick={dismissPrelude}
      >
        <div className="reveal-prelude-inner">
          <span className="reveal-prelude-mark" aria-hidden="true">
            ✦
          </span>
          <p className="reveal-prelude-text">
            Something beautiful, made around your imagination.
          </p>
        </div>
      </section>
    );
  }

  const currentSlide = slides[activeSlide];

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
          <div className="slideshow-stage">
            <button
              type="button"
              className="slideshow-viewport image-preview-trigger"
              onClick={() => setPreviewImage(currentSlide)}
              aria-label={`Enlarge ${currentSlide.alt}`}
            >
              {slides.map((slide, index) => (
                <img
                  key={slide.label}
                  src={slide.src}
                  alt={slide.alt}
                  className={`slideshow-image ${index === activeSlide ? "is-active" : ""}`}
                />
              ))}
              <span className="reveal-zoom-pill">View full size ↗</span>
            </button>

            <button
              type="button"
              className="slideshow-nav slideshow-nav--prev"
              onClick={() => goToSlide(activeSlide - 1)}
              aria-label="Previous image"
            >
              ‹
            </button>
            <button
              type="button"
              className="slideshow-nav slideshow-nav--next"
              onClick={() => goToSlide(activeSlide + 1)}
              aria-label="Next image"
            >
              ›
            </button>
          </div>

          <div className="slideshow-progress" role="tablist" aria-label="Product views">
            {slides.map((slide, index) => (
              <button
                key={slide.label}
                type="button"
                role="tab"
                aria-selected={index === activeSlide}
                aria-label={`Show ${slide.label}`}
                className={`slideshow-bar ${index === activeSlide ? "is-active" : ""}`}
                onClick={() => goToSlide(index)}
              />
            ))}
          </div>

          <div className="reveal-thumbs">
            {slides.map((slide, index) => (
              <figure key={slide.label} className="reveal-thumb-figure">
                <button
                  type="button"
                  className={`reveal-thumb-btn ${index === activeSlide ? "is-active" : ""}`}
                  onClick={() => goToSlide(index)}
                  aria-label={`View ${slide.label}`}
                  aria-current={index === activeSlide ? "true" : undefined}
                >
                  <img src={slide.src} alt={slide.alt} />
                </button>
                <figcaption>{slide.label}</figcaption>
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

          <div className="reveal-meta-row">
            <div className={`reveal-stock ${item.stock > 0 ? "" : "is-sold-out"}`}>
              <span className="reveal-stock-dot" aria-hidden="true" />
              <span>
                {item.stock > 0
                  ? `${item.stock} piece${item.stock === 1 ? "" : "s"} available`
                  : "Currently out of stock"}
              </span>
            </div>
            <span className="reveal-sku">SKU · {item.sku}</span>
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

            <div className="reveal-secondary-actions">
              <button
                type="button"
                className="see-summary-btn"
                onClick={onSeeSummary}
              >
                See Your Summary
              </button>

              <button type="button" className="reveal-restart-btn" onClick={onRestart}>
                Start Again <span aria-hidden="true">↗</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {previewImage && (
        <div
          className={`image-preview-backdrop ${previewClosing ? "is-closing" : ""}`}
          role="presentation"
          onClick={closePreview}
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
              onClick={closePreview}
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
