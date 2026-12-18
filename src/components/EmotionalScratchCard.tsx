import type { PointerEvent as ReactPointerEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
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

const ROSE_PETAL_PATHS = [
  "M21.5 3.1C26.8 2.4 30.1 5.6 35.6 7.4C39.7 8.8 41.1 12.2 40.2 18.1C39.2 25.1 35.3 30.9 28.9 32.4C21.3 34.2 11.6 32.8 6.4 29.2C2.5 26.5 2.3 21.3 4.1 15.6C6.5 8 13.8 4.1 21.5 3.1Z",
  "M19.2 2.7C25.6 3.8 29.6 8.4 35.1 11.6C39.3 14.1 40.8 18.5 38 24.7C35.2 31 29.4 33.4 22.1 32.5C14.3 31.5 7.2 27.1 5.1 21.8C2.9 16.3 7 8.8 12.2 5.1C14.2 3.7 16.7 2.9 19.2 2.7Z",
  "M22.8 2.5C29.5 3.1 35.9 7 38.6 13.1C41.3 19.2 38.3 26.9 32.6 30.3C27.1 33.7 17.9 33.1 11.7 30.2C5.1 27.2 2.8 22.4 4.3 16.3C6.1 9.1 14.7 3.1 22.8 2.5Z",
  "M18.5 2.8C25.9 2.2 31.8 5.8 36.3 11.3C41 17 40 24.9 35.2 29.4C30.4 33.9 19.1 33.2 12.4 30.7C5.3 28.1 3 22 5.3 15.5C7.2 10.1 12.2 4.6 18.5 2.8Z",
  "M21.7 2.6C28.7 4.2 34.5 10 38.6 15.6C42 20.3 38.1 27 33.3 30.4C27.3 34.7 17.6 32.6 11.2 29.5C5.3 26.6 3.4 20.2 6.5 14.5C9.4 9.1 15.1 3.2 21.7 2.6Z",
  "M22.3 2.4C27.4 3.7 30.3 8.5 34.7 12.8C39.6 17.7 40.7 22.8 36 28.2C31.5 33.5 22.2 34.2 15.3 31.4C8.6 28.7 3.6 23.7 5.1 17.5C6.8 10.4 14.4 4.2 22.3 2.4Z",
  "M21.2 2.8C28.4 3.1 36.2 7.7 38.4 14.1C40.8 21.2 36.5 28 30.3 31.2C24.8 34 15.8 32.3 10.3 29.2C4.8 26.1 3.3 20.8 5.7 14.7C8.3 8.1 14.3 3.1 21.2 2.8Z",
  "M20.1 2.5C26.5 3.4 32.7 6.8 37.2 11.8C42 17.2 39 25.2 34.1 29.4C28.7 34 19.5 33.3 12.7 30.1C6.1 27 3.4 21.7 5.6 15.5C7.8 9.2 13.4 3.5 20.1 2.5Z",
  "M22.5 2.3C29.4 3.2 36.8 8.1 38.7 14.8C40.6 21.7 35.9 27.9 30.3 31.1C24.1 34.6 15 32.7 9.6 28.5C4.6 24.6 3.8 19.5 7.2 13.6C10.5 8 16 2.7 22.5 2.3Z",
];

interface AmbientPetalSpec {
  left: string;
  top: string;
  size: number;
  rotate: number;
  tone: "red" | "pink";
  delay: string;
  duration: string;
}

const AMBIENT_PETALS: AmbientPetalSpec[] = [
  { left: "63%", top: "74%", size: 17, rotate: -28, tone: "red", delay: "0s", duration: "5.2s" },
  { left: "58%", top: "86%", size: 19, rotate: 24, tone: "red", delay: "-1.4s", duration: "5.8s" },
  { left: "69%", top: "89%", size: 18, rotate: -18, tone: "pink", delay: "-2.6s", duration: "6.1s" },
  { left: "101%", top: "24%", size: 16, rotate: 52, tone: "red", delay: "-0.8s", duration: "5.5s" },
  { left: "104%", top: "40%", size: 22, rotate: -36, tone: "pink", delay: "-3.1s", duration: "6.4s" },
  { left: "107%", top: "55%", size: 21, rotate: 18, tone: "red", delay: "-1.9s", duration: "5.7s" },
  { left: "107%", top: "78%", size: 20, rotate: 42, tone: "red", delay: "-2.2s", duration: "6.0s" },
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

  const petals = isRevealed
    ? createPortal(
        <div className="rose-petal-layer" aria-hidden="true">
          {Array.from({ length: 72 }, (_, index) => {
            const duration = 12 + ((index * 7) % 8);
            const delay = (index * 1.37) % duration;
            const left = (index * 37) % 100;
            const top = (index * 47) % 80 - 30;
            const drift = ((index * 29) % 110) - 55;
            const rotation = (index * 41) % 90 - 45;
            const depth = ((index * 13) % 100) / 100;
            const startScale = 0.58 + depth * 0.5;
            const endScale = 0.92 + depth * 0.72;
            const tilt = (index * 23) % 70 - 35;
            const petalPath = ROSE_PETAL_PATHS[index % ROSE_PETAL_PATHS.length];

            return (
              <span
                className={`rose-petal rose-petal--${index % ROSE_PETAL_PATHS.length}`}
                key={index}
                style={{
                  left: `${left}%`,
                  ["--petal-top" as string]: `${top}vh`,
                  animationDuration: `${duration}s`,
                  animationDelay: `-${delay}s`,
                  ["--petal-drift" as string]: `${drift}px`,
                  ["--petal-rotation" as string]: `${rotation}deg`,
                  ["--petal-start-z" as string]: `${-220 + depth * 130}px`,
                  ["--petal-end-z" as string]: `${100 + depth * 260}px`,
                  ["--petal-start-scale" as string]: `${startScale}`,
                  ["--petal-end-scale" as string]: `${endScale}`,
                  ["--petal-mid-drift" as string]: `${drift * -0.35}px`,
                  ["--petal-tilt" as string]: `${tilt}deg`,
                  ["--petal-mid-tilt" as string]: `${tilt * -0.45}deg`,
                  ["--petal-end-tilt" as string]: `${tilt * -1}deg`,
                  ["--petal-blur" as string]: `${depth * 1.2}px`,
                }}
              >
                <svg viewBox="0 0 44 36" focusable="false">
                  <defs>
                    <linearGradient id={`rose-gradient-${index}`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#f0444d" />
                      <stop offset="0.38" stopColor="#c90c1b" />
                      <stop offset="0.76" stopColor="#97000d" />
                      <stop offset="1" stopColor="#e51d2b" />
                    </linearGradient>
                    <radialGradient id={`rose-highlight-${index}`} cx="0" cy="0" r="1" gradientTransform="translate(0.28 0.18) rotate(56) scale(0.72 1.1)">
                      <stop offset="0" stopColor="#ff7774" stopOpacity="0.82" />
                      <stop offset="1" stopColor="#ff7774" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <path
                    className="rose-petal-shape"
                    fill={`url(#rose-gradient-${index})`}
                    d={petalPath}
                  />
                  <path
                    className="rose-petal-highlight"
                    fill={`url(#rose-highlight-${index})`}
                    d={petalPath}
                  />
                  <path
                    className="rose-petal-fold"
                    d="M8 24.5C15.1 27.8 25.5 28.2 35.2 20.1M9.8 15.4C14.9 9.9 20.2 7.8 27.1 7"
                  />
                </svg>
              </span>
            );
          })}
        </div>,
        document.body,
      )
    : null;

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
      foil.addColorStop(0, "#f5ead6");
      foil.addColorStop(0.32, "#fdf9ef");
      foil.addColorStop(0.68, "#fffdf8");
      foil.addColorStop(1, "#f3e5cb");
      context.fillStyle = foil;
      context.fillRect(0, 0, bounds.width, bounds.height);

      // Soft warm golden radial glow near the bouquet side
      const warmGlow = context.createRadialGradient(
        bounds.width * 0.72,
        bounds.height * 0.54,
        12,
        bounds.width * 0.72,
        bounds.height * 0.54,
        bounds.width * 0.45,
      );
      warmGlow.addColorStop(0, "rgba(255, 248, 232, 0.85)");
      warmGlow.addColorStop(0.55, "rgba(255, 244, 218, 0.3)");
      warmGlow.addColorStop(1, "rgba(255, 244, 218, 0)");
      context.fillStyle = warmGlow;
      context.fillRect(0, 0, bounds.width, bounds.height);

      // Subtle inner double rounded-rect gold border
      const drawRoundedRect = (x: number, y: number, w: number, h: number, r: number) => {
        context.beginPath();
        context.roundRect(x, y, w, h, r);
        context.stroke();
      };

      context.strokeStyle = "rgba(196, 168, 120, 0.42)";
      context.lineWidth = 1;
      drawRoundedRect(10, 10, bounds.width - 20, bounds.height - 20, 14);

      context.strokeStyle = "rgba(196, 168, 120, 0.28)";
      context.lineWidth = 1;
      drawRoundedRect(15, 15, bounds.width - 30, bounds.height - 30, 10);

      const textCenterX = bounds.width >= 520 ? bounds.width * 0.41 : bounds.width / 2;
      const centerY = bounds.height / 2;

      context.fillStyle = "#7a5e36";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.font = '500 28px "Cormorant Garamond", Georgia, serif';
      context.fillText("A little something, just for you...", textCenterX, centerY - 22);

      context.fillStyle = "#6c593e";
      context.font = '500 13px "DM Sans", -apple-system, sans-serif';
      context.fillText("Scratch to reveal your surprise.", textCenterX, centerY + 14);

      // Ornamental divider with nested diamond below subtitle
      const dividerY = centerY + 42;
      const lineHalfSpan = 104;
      const gapHalf = 14;

      const leftLineGrad = context.createLinearGradient(
        textCenterX - lineHalfSpan,
        dividerY,
        textCenterX - gapHalf,
        dividerY,
      );
      leftLineGrad.addColorStop(0, "rgba(196, 164, 114, 0)");
      leftLineGrad.addColorStop(1, "rgba(196, 164, 114, 0.65)");
      context.strokeStyle = leftLineGrad;
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(textCenterX - lineHalfSpan, dividerY);
      context.lineTo(textCenterX - gapHalf, dividerY);
      context.stroke();

      const rightLineGrad = context.createLinearGradient(
        textCenterX + gapHalf,
        dividerY,
        textCenterX + lineHalfSpan,
        dividerY,
      );
      rightLineGrad.addColorStop(0, "rgba(196, 164, 114, 0.65)");
      rightLineGrad.addColorStop(1, "rgba(196, 164, 114, 0)");
      context.strokeStyle = rightLineGrad;
      context.beginPath();
      context.moveTo(textCenterX + gapHalf, dividerY);
      context.lineTo(textCenterX + lineHalfSpan, dividerY);
      context.stroke();

      // Outer & inner diamond ornament
      context.strokeStyle = "rgba(196, 164, 114, 0.85)";
      context.lineWidth = 1.1;
      context.beginPath();
      context.moveTo(textCenterX, dividerY - 7);
      context.lineTo(textCenterX + 7, dividerY);
      context.lineTo(textCenterX, dividerY + 7);
      context.lineTo(textCenterX - 7, dividerY);
      context.closePath();
      context.stroke();

      context.fillStyle = "rgba(196, 164, 114, 0.75)";
      context.beginPath();
      context.moveTo(textCenterX, dividerY - 3);
      context.lineTo(textCenterX + 3, dividerY);
      context.lineTo(textCenterX, dividerY + 3);
      context.lineTo(textCenterX - 3, dividerY);
      context.closePath();
      context.fill();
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
    <section
      className={`summary-scratch-section ${isRevealed ? "is-revealed" : ""}`}
      aria-label="Your personal summary"
    >
      {petals}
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
              <strong>May Allah fullfil all your wishes. Aameen.</strong>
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
        <div className="scratch-card-cameo" aria-hidden="true">
          <img src="/images/rose-crowned-abaya.webp" alt="" />
        </div>
        {!isRevealed ? (
          <div className="ambient-petals" aria-hidden="true">
            {AMBIENT_PETALS.map((petal, index) => (
              <span
                key={index}
                className={`ambient-petal ambient-petal--${petal.tone}`}
                style={{
                  left: petal.left,
                  top: petal.top,
                  width: `${petal.size}px`,
                  height: `${Math.round(petal.size * 0.82)}px`,
                  ["--ambient-rotate" as string]: `${petal.rotate}deg`,
                  animationDelay: petal.delay,
                  animationDuration: petal.duration,
                }}
              >
                <svg viewBox="0 0 44 36" focusable="false">
                  <path
                    d={ROSE_PETAL_PATHS[index % ROSE_PETAL_PATHS.length]}
                    fill={
                      petal.tone === "red"
                        ? "url(#ambient-red-petal)"
                        : "url(#ambient-pink-petal)"
                    }
                  />
                </svg>
              </span>
            ))}
            <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
              <defs>
                <linearGradient id="ambient-red-petal" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ef434c" />
                  <stop offset="55%" stopColor="#c41020" />
                  <stop offset="100%" stopColor="#860410" />
                </linearGradient>
                <linearGradient id="ambient-pink-petal" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fde0e4" />
                  <stop offset="55%" stopColor="#f3a6b1" />
                  <stop offset="100%" stopColor="#df7e8e" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        ) : null}
      </div>

      {isRevealed ? (
        <div className="letter-final-actions">
          <button type="button" className="letter-action-secondary" onClick={onExploreAbaya}>
            Explore My Abaya
          </button>
          <button type="button" className="letter-action-primary" onClick={onStartAgain}>
            Start Again <span aria-hidden="true">↗</span>
          </button>
        </div>
      ) : null}
    </section>
  );
}
