import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

interface ScratchPriceProps {
  price: number;
  compact?: boolean;
}

export function ScratchPrice({ price, compact = false }: ScratchPriceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isScratching = useRef(false);
  const scratchedCells = useRef(new Set<number>());
  const previousPoint = useRef<{ x: number; y: number } | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    setIsRevealed(false);
    scratchedCells.current.clear();
  }, [price]);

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
      if (!context) throw new Error("Unable to create the scratch card canvas.");
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const foil = context.createLinearGradient(0, 0, bounds.width, bounds.height);
      foil.addColorStop(0, "#d4c8ad");
      foil.addColorStop(0.48, "#f1eadb");
      foil.addColorStop(1, "#c8b994");
      context.fillStyle = foil;
      context.fillRect(0, 0, bounds.width, bounds.height);

      context.strokeStyle = "rgba(255,255,255,.26)";
      context.lineWidth = 1;
      for (let x = -bounds.height; x < bounds.width; x += 8) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x + bounds.height, bounds.height);
        context.stroke();
      }

      context.fillStyle = "#665b47";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.font = `500 ${compact ? 8 : 10}px "DM Sans", sans-serif`;
      context.letterSpacing = "1px";
      context.fillText("SCRATCH TO REVEAL", bounds.width / 2, bounds.height / 2);
    };

    const observer = new ResizeObserver(drawCover);
    observer.observe(canvas);
    drawCover();
    return () => observer.disconnect();
  }, [compact, isRevealed]);

  const scratchAt = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const bounds = canvas.getBoundingClientRect();
    const point = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    const previous = previousPoint.current ?? point;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Unable to create the scratch card canvas.");

    context.globalCompositeOperation = "destination-out";
    context.lineWidth = compact ? 20 : 30;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.moveTo(previous.x, previous.y);
    context.lineTo(point.x, point.y);
    context.stroke();
    context.globalCompositeOperation = "source-over";

    const columns = 14;
    const rows = 5;
    const distance = Math.hypot(point.x - previous.x, point.y - previous.y);
    const steps = Math.max(1, Math.ceil(distance / 5));
    for (let step = 0; step <= steps; step += 1) {
      const ratio = step / steps;
      const x = previous.x + (point.x - previous.x) * ratio;
      const y = previous.y + (point.y - previous.y) * ratio;
      const column = Math.min(columns - 1, Math.max(0, Math.floor((x / bounds.width) * columns)));
      const row = Math.min(rows - 1, Math.max(0, Math.floor((y / bounds.height) * rows)));
      scratchedCells.current.add(row * columns + column);
    }

    previousPoint.current = point;
    if (scratchedCells.current.size >= columns * rows * 0.34) {
      setIsRevealed(true);
    }
  };

  if (isRevealed) {
    return (
      <span className={compact ? "scratch-price-revealed compact" : "scratch-price-revealed"}>
        ₹{price.toLocaleString("en-IN")}
      </span>
    );
  }

  return (
    <span className={compact ? "scratch-price compact" : "scratch-price"}>
      <canvas
        ref={canvasRef}
        aria-label="Scratch to reveal the price"
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") setIsRevealed(true);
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
      {compact && <span className="scratch-price-hint">Scratch to reveal</span>}
    </span>
  );
}

