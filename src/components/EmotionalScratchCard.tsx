import { useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { getInventoryItem } from "../data/catalog";
import type { AbayaSelections } from "../data/types";
import { matchInventory } from "../services/matchInventory";

interface EmotionalScratchCardProps {
  selections: AbayaSelections;
  onExploreAbaya: () => void;
  onStartAgain: () => void;
}

interface PersonalMessage {
  headline: string;
  paragraph: string;
}

const PARAGRAPH_VARIATIONS: string[] = [
  "Never let the world make you forget that your voice, your dreams, and your choices matter. Keep trusting your heart, expressing yourself freely, and becoming whoever you wish to be.",
  "You deserve the space to trust your own heart, explore what brings you joy, and choose your own path — because who you are becoming is always worth celebrating.",
  "There is quiet strength in knowing what you love and daring to stand apart. Keep honouring your individuality and creating a life that feels unmistakably yours.",
  "Your creativity, your confidence, and your freedom to decide what makes you happy are always worth protecting. Give yourself permission to dream boldly and shine as yourself.",
];

const HEADLINE_TEMPLATES: ((abayaName: string) => string)[] = [
  (name) => `The Magic Behind ${name} Is You.`,
  (name) => `${name} Was Just the Beginning — You Are the Story.`,
  (name) => `Every Choice Led to ${name}, Yet You Are the True Beauty.`,
  (name) => `You Brought ${name} to Life — Never Forget Your Light.`,
];

function selectMessageForJourney(selections: AbayaSelections): PersonalMessage {
  const match = matchInventory(selections);
  const item = getInventoryItem(match.inventoryItemId);
  const abayaName = item?.name ?? "Your Abaya";

  const seed = `${selections.material}-${selections.shape}-${selections.color}-${selections.embellishmentStyle}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }

  const index = hash % PARAGRAPH_VARIATIONS.length;
  return {
    headline: HEADLINE_TEMPLATES[index](abayaName),
    paragraph: PARAGRAPH_VARIATIONS[index],
  };
}

export function EmotionalScratchCard({
  selections,
  onExploreAbaya,
  onStartAgain,
}: EmotionalScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isScratching = useRef(false);
  const scratchedCells = useRef(new Set<number>());
  const previousPoint = useRef<{ x: number; y: number } | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  const message = useMemo(() => selectMessageForJourney(selections), [selections]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;

    const drawCover = () => {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;

      const pixelRatio = window.devicePixelRatio || 1;
      canvas.width = Math.round(bounds.width * pixelRatio);
      canvas.height = Math.round(bounds.height * pixelRatio);

      const context = canvas.getContext("2d");
      if (!context) return;

      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const foil = context.createLinearGradient(0, 0, bounds.width, bounds.height);
      foil.addColorStop(0, "#d8cab0");
      foil.addColorStop(0.35, "#efe6d3");
      foil.addColorStop(0.68, "#dfd1b5");
      foil.addColorStop(1, "#cbb996");
      context.fillStyle = foil;
      context.fillRect(0, 0, bounds.width, bounds.height);

      context.strokeStyle = "rgba(255, 255, 255, 0.24)";
      context.lineWidth = 1;
      for (let x = -bounds.height; x < bounds.width + bounds.height; x += 14) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x + bounds.height * 0.65, bounds.height);
        context.stroke();
      }

      const inset = 16;
      context.strokeStyle = "rgba(122, 104, 73, 0.28)";
      context.lineWidth = 1;
      context.strokeRect(inset, inset, bounds.width - inset * 2, bounds.height - inset * 2);

      const centerX = bounds.width / 2;
      const centerY = bounds.height / 2;

      context.fillStyle = "#7a6849";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.font = 'italic 500 25px "Cormorant Garamond", Georgia, serif';
      context.fillText("A little something, just for you...", centerX, centerY - 14);

      context.fillStyle = "#6c5e46";
      context.font = '500 12px "DM Sans", -apple-system, sans-serif';
      context.fillText("Scratch to reveal your surprise.", centerX, centerY + 22);
    };

    const observer = new ResizeObserver(drawCover);
    observer.observe(canvas);
    drawCover();
    return () => observer.disconnect();
  }, [isRevealed]);

  const scratchAt = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (isRevealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const point = {
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    };
    const previous = previousPoint.current;
    if (!previous) {
      previousPoint.current = point;
      return;
    }

    const context = canvas.getContext("2d");
    if (!context) return;

    context.globalCompositeOperation = "destination-out";
    context.lineWidth = 88;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.moveTo(previous.x, previous.y);
    context.lineTo(point.x, point.y);
    context.stroke();
    context.globalCompositeOperation = "source-over";

    const columns = 18;
    const rows = 14;
    const distance = Math.hypot(point.x - previous.x, point.y - previous.y);
    const steps = Math.max(1, Math.ceil(distance / 8));

    for (let step = 0; step <= steps; step += 1) {
      const ratio = step / steps;
      const x = previous.x + (point.x - previous.x) * ratio;
      const y = previous.y + (point.y - previous.y) * ratio;
      const centerCol = Math.min(columns - 1, Math.max(0, Math.floor((x / bounds.width) * columns)));
      const centerRow = Math.min(rows - 1, Math.max(0, Math.floor((y / bounds.height) * rows)));

      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          const r = centerRow + dr;
          const c = centerCol + dc;
          if (r >= 0 && r < rows && c >= 0 && c < columns) {
            scratchedCells.current.add(r * columns + c);
          }
        }
      }
    }

    previousPoint.current = point;

    if (scratchedCells.current.size >= columns * rows * 0.36) {
      setIsRevealed(true);
    }
  };

  return (
    <section className="summary-scratch-section" aria-label="Your personal summary">
      <div className={`letter-card letter-card--compact ${isRevealed ? "is-revealed" : ""}`}>
        <div className="letter-frame" aria-hidden={!isRevealed}>
          <div className="letter-ornament" aria-hidden="true">
            <svg width="42" height="18" viewBox="0 0 42 18" fill="none">
              <path
                d="M1 9H15M27 9H41M21 2C22.4 5.2 24.4 7.2 27 9C24.4 10.8 22.4 12.8 21 16C19.6 12.8 17.6 10.8 15 9C17.6 7.2 19.6 5.2 21 2Z"
                stroke="#B59B6D"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <h1 className="letter-heading">{message.headline}</h1>

          <div className="letter-body">
            <p
              className="letter-paragraph"
              style={{ transitionDelay: "180ms" }}
            >
              {message.paragraph}
            </p>

            <div
              className="letter-signature"
              style={{ transitionDelay: "340ms" }}
            >
              <strong>May Allah grant you and ummah Jannah. Aameen.</strong>
            </div>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          className={`letter-scratch-canvas ${isRevealed ? "is-cleared" : ""}`}
          aria-label="Scratch to reveal your surprise, or press Enter"
          role="button"
          tabIndex={isRevealed ? -1 : 0}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              setIsRevealed(true);
            }
          }}
          onPointerDown={(event) => {
            isScratching.current = true;
            previousPoint.current = null;
            event.currentTarget.setPointerCapture(event.pointerId);
            scratchAt(event);
          }}
          onPointerMove={(event) => {
            if (isScratching.current) scratchAt(event);
          }}
          onPointerUp={() => {
            isScratching.current = false;
            previousPoint.current = null;
          }}
          onPointerCancel={() => {
            isScratching.current = false;
            previousPoint.current = null;
          }}
        />
      </div>

      {!isRevealed ? (
        <div className="scratch-fallback-wrap">
          <button
            type="button"
            className="scratch-fallback-btn"
            onClick={() => setIsRevealed(true)}
          >
            Tap here to reveal without scratching
          </button>
        </div>
      ) : (
        <div className="letter-final-actions">
          <button type="button" className="letter-action-secondary" onClick={onExploreAbaya}>
            Explore My Abaya
          </button>
          <button type="button" className="letter-action-primary" onClick={onStartAgain}>
            Start Again <span aria-hidden="true">↗</span>
          </button>
        </div>
      )}
    </section>
  );
}
