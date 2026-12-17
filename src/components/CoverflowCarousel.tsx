import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from "react";

export interface CoverflowItem<T extends string = string> {
  id: T;
  title: string;
  description?: string;
  image: string;
  imageAlt?: string;
  swatchTone?: string;
}

interface CoverflowCarouselProps<T extends string> {
  items: CoverflowItem<T>[];
  selectedId?: T;
  pendingId?: T | null;
  onSelect?: (id: T) => void;
  autoPlayMs?: number;
  hideDescription?: boolean;
  hideAutoplay?: boolean;
}

function getRelativeOffset(index: number, activeIndex: number, total: number): number {
  if (total <= 1) return 0;
  if (total === 2) {
    if (index === activeIndex) return 0;
    return activeIndex === 0 ? 1 : -1;
  }
  let diff = (index - activeIndex + total) % total;
  if (diff > total / 2) {
    diff -= total;
  }
  return diff;
}

export function CoverflowCarousel<T extends string>({
  items,
  selectedId,
  pendingId = null,
  onSelect,
  autoPlayMs = 5000,
  hideDescription = false,
  hideAutoplay = false,
}: CoverflowCarouselProps<T>) {
  const initialIndex = selectedId
    ? Math.max(0, items.findIndex((item) => item.id === selectedId))
    : 0;

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [progress, setProgress] = useState(0);

  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const didDragRef = useRef(false);
  const elapsedRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);

  const total = items.length;
  const activeItem = items[activeIndex] ?? items[0];
  const isSelecting = pendingId !== null;

  const goToIndex = useCallback(
    (nextIndex: number) => {
      if (total === 0 || isSelecting) return;
      const wrapped = ((nextIndex % total) + total) % total;
      setActiveIndex(wrapped);
      elapsedRef.current = 0;
      setProgress(0);
    },
    [total, isSelecting],
  );

  const goNext = useCallback(() => {
    goToIndex(activeIndex + 1);
  }, [activeIndex, goToIndex]);

  const goPrev = useCallback(() => {
    goToIndex(activeIndex - 1);
  }, [activeIndex, goToIndex]);

  // Pause autoplay when browser tab is hidden
  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  // Synchronized 5-second autoplay timer + linear progress fill
  useEffect(() => {
    if (total <= 1 || isPaused || isDragging || isTabHidden || isSelecting) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastFrameRef.current !== null) {
        const delta = now - lastFrameRef.current;
        elapsedRef.current += delta;

        if (elapsedRef.current >= autoPlayMs) {
          elapsedRef.current = 0;
          setProgress(0);
          setActiveIndex((current) => (current + 1) % total);
        } else {
          setProgress((elapsedRef.current / autoPlayMs) * 100);
        }
      }
      lastFrameRef.current = now;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [total, isPaused, isDragging, isTabHidden, isSelecting, autoPlayMs, activeIndex]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (isSelecting) return;
    pointerStartRef.current = { x: event.clientX, y: event.clientY };
    didDragRef.current = false;
    setIsDragging(true);
    setDragOffset(0);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current || isSelecting) return;
    const dx = event.clientX - pointerStartRef.current.x;
    if (Math.abs(dx) > 6) {
      didDragRef.current = true;
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Ignore if pointer capture is unavailable
        }
      }
    }
    const clamped = Math.max(-130, Math.min(130, dx));
    setDragOffset(clamped);
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current) return;
    const dx = event.clientX - pointerStartRef.current.x;
    pointerStartRef.current = null;
    setIsDragging(false);
    setDragOffset(0);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore
      }
    }

    if (Math.abs(dx) >= 42) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 60);
    } else {
      didDragRef.current = false;
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    }
  };

  return (
    <div
      className="coverflow-wrapper"
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        className={`coverflow-stage ${isDragging ? "is-dragging" : ""}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        {items.map((item, index) => {
          const offset = getRelativeOffset(index, activeIndex, total);
          const isCenter = offset === 0;
          const isSide = Math.abs(offset) === 1;
          const isHidden = Math.abs(offset) > 1;
          const isSelected = selectedId === item.id;
          const isJustSelected = pendingId === item.id;
          const isDimmed = pendingId !== null && pendingId !== item.id;

          const dragShift = isCenter ? dragOffset * 0.45 : dragOffset * 0.22;
          const positionClass = isCenter
            ? "is-center"
            : offset === -1
              ? "is-left"
              : offset === 1
                ? "is-right"
                : "is-hidden";

          return (
            <button
              key={item.id}
              type="button"
              tabIndex={isCenter ? 0 : -1}
              aria-hidden={isHidden}
              aria-pressed={isSelected}
              aria-label={
                isCenter
                  ? onSelect
                    ? `Select ${item.title}`
                    : item.title
                  : `Preview ${item.title}`
              }
              style={
                dragShift !== 0 && (isCenter || isSide)
                  ? { ["--drag-x" as string]: `${dragShift}px` }
                  : undefined
              }
              className={[
                "coverflow-card",
                positionClass,
                isSelected ? "is-selected" : "",
                isJustSelected ? "is-just-selected" : "",
                isDimmed ? "is-dimmed" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => {
                if (didDragRef.current || isSelecting) return;
                if (isCenter) {
                  if (onSelect) {
                    setIsPaused(true);
                    onSelect(item.id);
                  }
                } else if (isSide) {
                  goToIndex(index);
                }
              }}
            >
              <div className="coverflow-card-frame">
                <img
                  src={item.image}
                  alt={item.imageAlt ?? item.title}
                  draggable={false}
                />
                {isSelected && (
                  <span className="coverflow-selected-badge" aria-hidden="true">
                    ✓
                  </span>
                )}
              </div>
            </button>
          );
        })}

        {total > 1 && (
          <>
            <button
              type="button"
              className="coverflow-arrow coverflow-arrow--prev"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous design"
            >
              ‹
            </button>
            <button
              type="button"
              className="coverflow-arrow coverflow-arrow--next"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next design"
            >
              ›
            </button>
          </>
        )}
      </div>

      <div key={activeItem.id} className="coverflow-caption">
        <div className="coverflow-title-row">
          {activeItem.swatchTone && (
            <span
              className="coverflow-swatch-dot"
              style={{ backgroundColor: activeItem.swatchTone }}
              aria-hidden="true"
            />
          )}
          <h2 className="coverflow-title">{activeItem.title}</h2>
        </div>
        {!hideDescription && activeItem.description && (
          <p className="coverflow-desc">{activeItem.description}</p>
        )}
      </div>

      {!hideAutoplay && total > 1 && (
        <div className="coverflow-autoplay">
          <div className="coverflow-autoplay-meta">
            <span className="coverflow-autoplay-label">
              {isPaused ? "Paused" : "Next design"}
            </span>
            <span className="coverflow-autoplay-count">
              {activeIndex + 1} / {total}
            </span>
          </div>
          <div
            className="coverflow-autoplay-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            aria-label="Time until next design"
          >
            <div
              className="coverflow-autoplay-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

