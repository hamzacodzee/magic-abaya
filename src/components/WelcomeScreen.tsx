import { useState } from "react";

interface WelcomeScreenProps {
  onStart: () => void;
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const [isExiting, setIsExiting] = useState(false);

  const handleStart = () => {
    if (isExiting) return;
    setIsExiting(true);
    window.setTimeout(() => {
      onStart();
    }, 460);
  };

  return (
    <div className={`welcome-screen ${isExiting ? "is-exiting" : ""}`}>
      <div className="welcome-backdrop" aria-hidden="true">
        <img
          src="/images/hero/hero-editorial.webp"
          alt=""
          className="welcome-bg-image"
        />
        <div className="welcome-scrim" />
        <div className="welcome-vignette" />
      </div>

      <div className="welcome-content">
        <div className="welcome-brand">
          <span className="welcome-monogram">AM</span>
          <span className="welcome-brand-name">
            ABAYA <em>MAGIC</em>
          </span>
        </div>

        <div className="welcome-hero">
          <p className="welcome-eyebrow">
            <span className="welcome-eyebrow-line" aria-hidden="true" />
            A Personal Fashion Discovery
          </p>

          <h1 className="welcome-title">
            Your Style.
            <br />
            Your Choices.
            <br />
            <em>A Little Magic.</em>
          </h1>

          <p className="welcome-subtitle">
            An intimate journey through fabric, silhouette, colour, and detail — curated around you.
          </p>

          <div className="welcome-cta-wrap">
            <button
              type="button"
              className="welcome-cta-btn"
              onClick={handleStart}
              disabled={isExiting}
            >
              <span>Start Creating</span>
              <span className="welcome-cta-arrow" aria-hidden="true">
                ↗
              </span>
              <span className="cta-progress-track" aria-hidden="true">
                <span className="cta-progress-fill" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
