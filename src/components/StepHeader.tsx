import type { ReactNode } from "react";

interface StepHeaderProps {
  eyebrow: string;
  title: ReactNode;
  subtitle?: string;
}

export function StepHeader({ eyebrow, title, subtitle }: StepHeaderProps) {
  return (
    <div className="step-header">
      <p className="step-eyebrow">
        <span className="step-eyebrow-line" aria-hidden="true" />
        {eyebrow}
      </p>
      <h1 className="step-title">{title}</h1>
      {subtitle ? <p className="step-subtitle">{subtitle}</p> : null}
    </div>
  );
}

