import { useEffect, useRef, useState } from "react";
import { AppShell } from "./components/AppShell";
import type { JourneyStep, TransitionDirection } from "./components/AppShell";
import { EmotionalScratchCard } from "./components/EmotionalScratchCard";
import { RevealView } from "./components/RevealView";
import {
  ColorStep,
  EmbellishmentStep,
  MaterialStep,
  ShapeStep,
} from "./components/SelectionSteps";
import { WelcomeScreen } from "./components/WelcomeScreen";
import type {
  AbayaSelections,
  ColorId,
  EmbellishmentId,
  MaterialId,
  ShapeId,
} from "./data/types";

const TOTAL_SELECTION_STEPS = 4;
const AUTO_ADVANCE_DELAY_MS = 380;

export default function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const [step, setStep] = useState<JourneyStep>(0);
  const [direction, setDirection] = useState<TransitionDirection>("forward");
  const [selections, setSelections] = useState<Partial<AbayaSelections>>({});
  const [pendingSelection, setPendingSelection] = useState<string | null>(null);
  const [skipRevealPrelude, setSkipRevealPrelude] = useState(false);
  const advanceTimerRef = useRef<number | null>(null);

  const clearPendingAdvance = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    setPendingSelection(null);
  };

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const scrollToTopSmooth = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectAndAdvance = <K extends keyof AbayaSelections>(
    field: K,
    value: AbayaSelections[K],
    nextStep: JourneyStep,
  ) => {
    if (pendingSelection !== null) return;

    setSelections((current) => ({ ...current, [field]: value }));
    setPendingSelection(value);

    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      setPendingSelection(null);
      setSkipRevealPrelude(false);
      setDirection("forward");
      setStep(nextStep);
      scrollToTopSmooth();
    }, AUTO_ADVANCE_DELAY_MS);
  };

  const handleBack = () => {
    clearPendingAdvance();
    if (step === 0) {
      setHasStarted(false);
      return;
    }
    if (step === 5) {
      setSkipRevealPrelude(true);
    }
    setDirection("backward");
    setStep((current) => Math.max(current - 1, 0) as JourneyStep);
    scrollToTopSmooth();
  };

  const handleRestart = () => {
    clearPendingAdvance();
    setSkipRevealPrelude(false);
    setDirection("backward");
    setSelections({});
    setStep(0);
    scrollToTopSmooth();
  };

  const handleEditFromReveal = () => {
    clearPendingAdvance();
    setSkipRevealPrelude(false);
    setDirection("backward");
    setStep(0);
    scrollToTopSmooth();
  };

  const completeSelections = (): AbayaSelections => {
    if (
      !selections.material ||
      !selections.shape ||
      !selections.color ||
      !selections.embellishmentStyle
    ) {
      throw new Error("All four selections are required before showing the matching inventory.");
    }
    return {
      material: selections.material,
      shape: selections.shape,
      color: selections.color,
      embellishmentStyle: selections.embellishmentStyle,
    };
  };

  if (!hasStarted) {
    return (
      <WelcomeScreen
        onStart={() => {
          setHasStarted(true);
          setStep(0);
          setDirection("forward");
          scrollToTopSmooth();
        }}
      />
    );
  }

  return (
    <AppShell
      step={step}
      totalSelectionSteps={TOTAL_SELECTION_STEPS}
      direction={direction}
      onBack={handleBack}
      onRestart={handleRestart}
    >
      {step === 0 && (
        <MaterialStep
          value={selections.material}
          pendingId={pendingSelection as MaterialId | null}
          onSelect={(value) => selectAndAdvance("material", value, 1)}
        />
      )}
      {step === 1 && (
        <ShapeStep
          value={selections.shape}
          pendingId={pendingSelection as ShapeId | null}
          onSelect={(value) => selectAndAdvance("shape", value, 2)}
        />
      )}
      {step === 2 && (
        <ColorStep
          value={selections.color}
          pendingId={pendingSelection as ColorId | null}
          onSelect={(value) => selectAndAdvance("color", value, 3)}
        />
      )}
      {step === 3 && (
        <EmbellishmentStep
          value={selections.embellishmentStyle}
          pendingId={pendingSelection as EmbellishmentId | null}
          onSelect={(value) => selectAndAdvance("embellishmentStyle", value, 4)}
        />
      )}
      {step === 4 && (
        <RevealView
          selections={completeSelections()}
          skipPrelude={skipRevealPrelude}
          onEdit={handleEditFromReveal}
          onSeeSummary={() => {
            clearPendingAdvance();
            setDirection("forward");
            setStep(5);
            scrollToTopSmooth();
          }}
          onRestart={handleRestart}
        />
      )}
      {step === 5 && (
        <EmotionalScratchCard
          selections={completeSelections()}
          onExploreAbaya={() => {
            clearPendingAdvance();
            setSkipRevealPrelude(true);
            setDirection("backward");
            setStep(4);
            scrollToTopSmooth();
          }}
          onStartAgain={handleRestart}
        />
      )}
    </AppShell>
  );
}
