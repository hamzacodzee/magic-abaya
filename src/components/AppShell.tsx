import type { ReactNode } from "react";

export type JourneyStep = 0 | 1 | 2 | 3 | 4 | 5;
export type TransitionDirection = "forward" | "backward";

interface AppShellProps {
  step: JourneyStep;
  totalSelectionSteps: number;
  direction: TransitionDirection;
  onBack: () => void;
  onRestart: () => void;
  children: ReactNode;
}

export function AppShell({
  step,
  totalSelectionSteps,
  direction,
  onBack,
  onRestart,
  children,
}: AppShellProps) {
  const isSelection = step <= 3;
  const isReveal = step === 4;
  const isSummary = step === 5;
  const progressPercent = isReveal || isSummary ? 100 : ((step + 1) / totalSelectionSteps) * 100;
  const canGoBack = step > 0;

  return (
    <div className={`app-shell ${isSelection ? "app-shell--selection" : ""}`}>
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-header-side app-header-left">
            {canGoBack ? (
              <button
                type="button"
                className="app-back-btn"
                onClick={onBack}
                aria-label="Go back to previous step"
              >
                <span className="app-back-arrow" aria-hidden="true">
                  ←
                </span>
                <span className="app-back-label">Back</span>
              </button>
            ) : (
              <span className="app-header-spacer" aria-hidden="true" />
            )}
          </div>

          <button
            type="button"
            className="app-brand"
            onClick={onRestart}
            aria-label="ABAYA MAGIC — Restart discovery"
          >
            <span className="app-brand-monogram">AM</span>
            <span className="app-brand-name">
              ABAYA <em>MAGIC</em>
            </span>
          </button>

          <div className="app-header-side app-header-right">
            <span className="app-step-pill" aria-live="polite">
              {isSummary ? "Summary" : isReveal ? "Your Edit" : `Step ${step + 1} of ${totalSelectionSteps}`}
            </span>
          </div>
        </div>

        <div
          className="app-progress-bar"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={totalSelectionSteps}
          aria-valuenow={Math.min(step + 1, totalSelectionSteps)}
          aria-label={isReveal ? "Discovery complete" : `Step ${step + 1} of ${totalSelectionSteps}`}
        >
          <div className="app-progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
      </header>

      <main
        className={`app-main ${isSelection ? "app-main--selection" : ""} ${
          isReveal ? "app-main--reveal" : ""
        } ${isSummary ? "app-main--summary" : ""}`}
      >
        <div
          key={step}
          className={`step-stage ${isSelection ? "step-stage--selection" : ""} ${
            direction === "forward" ? "step-stage--forward" : "step-stage--backward"
          }`}
        >
          {children}
        </div>
      </main>

      <footer className="app-footer">
        {isSummary ? null : isReveal ? (
          <button type="button" className="app-footer-action" onClick={onRestart}>
            Start a new discovery <span aria-hidden="true">↗</span>
          </button>
        ) : (
          <p className="app-footer-hint">Tap center design to select</p>
        )}
      </footer>
    </div>
  );
}

