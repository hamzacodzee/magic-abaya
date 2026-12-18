import type { ReactNode } from "react";

export type JourneyStep = 0 | 1 | 2 | 3 | 4 | 5;
export type TransitionDirection = "forward" | "backward";

interface AppShellProps {
  step: JourneyStep;
  direction: TransitionDirection;
  onBack: () => void;
  children: ReactNode;
}

export function AppShell({ step, direction, onBack, children }: AppShellProps) {
  const isSelection = step <= 3;
  const isReveal = step === 4;
  const isSummary = step === 5;

  return (
    <div
      className={`app-shell ${isSelection ? "app-shell--selection" : ""} ${
        isReveal ? "app-shell--reveal-dark" : ""
      } ${isSummary ? "app-shell--summary-dark" : ""}`}
    >
      <button
        type="button"
        className="app-back-btn"
        onClick={onBack}
        aria-label="Go back"
      >
        <span aria-hidden="true">←</span>
      </button>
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
    </div>
  );
}
