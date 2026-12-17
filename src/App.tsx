import { useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { matchInventory } from "./services/matchInventory";
import {
  colors,
  curatedConfigurations,
  embellishments,
  getColor,
  getEmbellishment,
  getInventoryItem,
  getMaterial,
  getShape,
  inventory,
  materials,
  shapes,
} from "./data/catalog";
import type {
  AbayaSelections,
  ColorId,
  EmbellishmentId,
  MaterialId,
  ShapeId,
} from "./data/types";

type Step = 0 | 1 | 2 | 3 | 4;

const emptySelections: Partial<AbayaSelections> = {};
const stepNames = ["Fabric", "Silhouette", "Colour", "Details", "Your edit"];

function ArrowRight() {
  return <span aria-hidden="true" className="arrow-icon">↗</span>;
}

function Brand({ onClick }: { onClick: () => void }) {
  return (
    <button className="brand-lockup" onClick={onClick} aria-label="ABAYA MAGIC home">
      <span className="brand-monogram">AM</span>
      <span className="brand-name">ABAYA <i>MAGIC</i></span>
    </button>
  );
}

function Header({ onHome, onStart, isWizard }: { onHome: () => void; onStart: () => void; isWizard: boolean }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand onClick={onHome} />
        <nav className="header-nav" aria-label="Main navigation">
          <button onClick={onHome}>The experience</button>
          <a href="#collection" onClick={(event) => {
            if (isWizard) {
              event.preventDefault();
              onHome();
              window.setTimeout(() => document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" }), 0);
            }
          }}>The collection</a>
        </nav>
        <button className="header-cta" onClick={onStart}>
          <span>{isWizard ? "Your design" : "Create your abaya"}</span>
          <ArrowRight />
        </button>
      </div>
    </header>
  );
}

function SectionEyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow"><span />{children}</p>;
}

function ScratchPrice({ price, compact = false }: { price: number; compact?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isScratching = useRef(false);
  const scratchedCells = useRef(new Set<number>());
  const previousPoint = useRef<{ x: number; y: number } | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);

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
    return <span className={compact ? "scratch-price-revealed compact" : "scratch-price-revealed"}>₹{price.toLocaleString("en-IN")}</span>;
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

function LandingPage({ onStart }: { onStart: () => void }) {
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <SectionEyebrow>A more personal kind of discovery</SectionEyebrow>
          <h1>Your Style.<br />Your Choices.<br /><em>A Little Magic.</em></h1>
          <p>Discover the abaya that feels like it was made just for you.</p>
          <button className="button button-dark" onClick={onStart}>
            Create Your Abaya <ArrowRight />
          </button>
          <div className="hero-note">
            <span className="note-line" />
            A considered collection. A match that feels like yours.
          </div>
        </div>
        <div className="hero-image">
          <img src="/images/hero/hero-editorial.webp" alt="Elegant modest fashion in a softly lit studio" />
          <div className="hero-image-caption"><span>THE ART OF YOUR OWN</span><strong>Quietly unforgettable.</strong></div>
          <span className="image-index">01 — 04</span>
        </div>
        <span className="hero-vertical">ABAYA MAGIC · EST. FOR YOUR EVERYDAY</span>
      </section>

      <section className="intro-section">
        <div className="intro-mark">AM</div>
        <div className="intro-copy">
          <SectionEyebrow>Made for your point of view</SectionEyebrow>
          <h2>Not made to order.<br /><em>Made to feel like you.</em></h2>
        </div>
        <p>Choose the details you love. We’ll find the closest piece in our thoughtfully edited collection — a real abaya, ready to be yours.</p>
      </section>

      <section className="how-section">
        <div className="section-heading">
          <div><SectionEyebrow>A little magic, in three moments</SectionEyebrow><h2>Find your kind of <em>beautiful.</em></h2></div>
          <p>Good style is personal. Finding it should feel effortless.</p>
        </div>
        <div className="how-grid">
          {[
            { number: "01", title: "Choose what moves you", text: "Explore considered fabrics, silhouettes, colours and finishing details.", image: "/images/shapes/a-line.webp" },
            { number: "02", title: "Let us find the match", text: "Your choices are matched against our real, in-stock collection.", image: "/images/embellishments/golden-grace/main.webp" },
            { number: "03", title: "Meet your abaya", text: "See the actual piece, its details and availability — no surprises.", image: "/images/inventory/abaya-001/full.webp" },
          ].map((item) => (
            <article className="how-card" key={item.number}>
              <div className="how-image"><img src={item.image} alt="" /><span>{item.number}</span></div>
              <h3>{item.title}</h3><p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="collection" className="collection-section">
        <div className="section-heading collection-heading">
          <div><SectionEyebrow>Selected with intention</SectionEyebrow><h2>The edit, <em>for you.</em></h2></div>
          <p>{curatedConfigurations.length} considered configurations. {inventory.length} real inventory pieces.</p>
        </div>
        <div className="collection-grid">
          {inventory.slice(0, 4).map((item, index) => (
            <article className="collection-card" key={item.id}>
              <button className="collection-image" onClick={onStart} aria-label={`Explore ${item.name}`}>
                <img src={item.images.full} alt={`${item.name} in ${getColor(item.color).name}`} />
                <span className="collection-number">0{index + 1}</span>
                <span className="collection-view">Discover this edit <ArrowRight /></span>
              </button>
              <div className="collection-meta"><div><h3>{item.name}</h3><p>{getColor(item.color).name} · {getEmbellishment(item.embellishmentStyle).name}</p></div><ScratchPrice price={item.price} compact /></div>
            </article>
          ))}
        </div>
      </section>

      <section className="closing-callout">
        <div className="closing-image"><img src="/images/inventory/abaya-004/full.webp" alt="A flowing abaya from the collection" /></div>
        <div className="closing-copy"><SectionEyebrow>Your discovery starts here</SectionEyebrow><h2>Let’s find the one<br /><em>that feels like you.</em></h2><button className="button button-dark" onClick={onStart}>Create Your Abaya <ArrowRight /></button></div>
      </section>
      <Footer />
    </main>
  );
}

function WizardShell({
  step,
  onHome,
  onBack,
  onContinue,
  canContinue,
  children,
}: {
  step: Step;
  onHome: () => void;
  onBack: () => void;
  onContinue: () => void;
  canContinue: boolean;
  children: ReactNode;
}) {
  return (
    <main className="wizard">
      <div className="wizard-topline">
        <button className="text-back" onClick={step === 0 ? onHome : onBack}><span>←</span> {step === 0 ? "Back to the story" : "Previous step"}</button>
        <span className="step-count">0{step + 1} <i>/</i> 05</span>
      </div>
      <div className="progress-track" aria-label={`Step ${step + 1} of 5`}>
        {stepNames.map((name, index) => <span className={index <= step ? "active" : ""} key={name}><i />{name}</span>)}
      </div>
      <div className="wizard-heading">
        <SectionEyebrow>{step === 4 ? "A real piece, found for you" : `The details · 0${step + 1} of 04`}</SectionEyebrow>
        <h1>{[
          <>Begin with the Perfect <em>Fabric</em></>,
          <>Find Your Perfect <em>Silhouette</em></>,
          <>Choose Your Signature <em>Color</em></>,
          <>Add a Touch of <em>Elegance</em></>,
          <>Your Abaya Has Been <em>Revealed.</em></>,
        ][step]}</h1>
        <p>{[
          "The feeling begins with the fabric. Choose the drape you love.",
          "A beautiful silhouette is the beginning of everything.",
          "A colour that feels like your own, in a real piece from our edit.",
          "Six considered finishes. One detail that feels unmistakably you.",
          "Your choices, thoughtfully matched with an actual piece from our collection.",
        ][step]}</p>
      </div>
      {children}
      {step < 4 && (
        <div className="wizard-footer">
          <button className="button button-dark" onClick={onContinue} disabled={!canContinue}>
            Continue <ArrowRight />
          </button>
          <span>Your choices are a guide to finding the right piece.</span>
        </div>
      )}
    </main>
  );
}

function SelectionCard({
  image,
  title,
  description,
  selected,
  onClick,
  index,
}: {
  image: string;
  title: string;
  description: string;
  selected: boolean;
  onClick: () => void;
  index?: string;
}) {
  return (
    <button className={`selection-card ${selected ? "selected" : ""}`} onClick={onClick} aria-pressed={selected}>
      <div className="selection-image"><img src={image} alt="" />{index && <span className="selection-index">{index}</span>}<span className="selection-check">{selected ? "✓" : "+"}</span></div>
      <div className="selection-copy"><div><h2>{title}</h2><p>{description}</p></div><span className="card-arrow">↗</span></div>
    </button>
  );
}

function MaterialStep({ value, onSelect }: { value?: MaterialId; onSelect: (id: MaterialId) => void }) {
  return <div className="material-grid">{materials.map((item, i) => <SelectionCard key={item.id} image={item.image} title={item.name} description={item.description} selected={value === item.id} onClick={() => onSelect(item.id)} index={`0${i + 1}`} />)}</div>;
}

function ShapeStep({ value, onSelect }: { value?: ShapeId; onSelect: (id: ShapeId) => void }) {
  return <div className="shape-grid">{shapes.map((item, i) => <SelectionCard key={item.id} image={item.image} title={item.name} description={item.description} selected={value === item.id} onClick={() => onSelect(item.id)} index={`0${i + 1}`} />)}</div>;
}

function ColorStep({ value, onSelect }: { value?: ColorId; onSelect: (id: ColorId) => void }) {
  return <div className="color-grid">{colors.map((item, i) => <button className={`color-card ${value === item.id ? "selected" : ""}`} key={item.id} onClick={() => onSelect(item.id)} aria-pressed={value === item.id}>
    <div className="color-image"><img src={item.image} alt={`${item.name} abaya`} /><span className="color-number">0{i + 1}</span><span className="selection-check">{value === item.id ? "✓" : "+"}</span></div><div className="color-caption"><span className="color-dot" style={{ backgroundColor: item.tone }} /><span>{item.name}</span></div>
  </button>)}</div>;
}

function EmbellishmentStep({ value, onSelect }: { value?: EmbellishmentId; onSelect: (id: EmbellishmentId) => void }) {
  return <div className="embellishment-grid">{embellishments.map((style, index) => <button className={`embellishment-card ${value === style.id ? "selected" : ""}`} key={style.id} onClick={() => onSelect(style.id)} aria-pressed={value === style.id}>
    <div className="embellishment-image"><img src={style.mainImage} alt={`${style.name} embellishment detail`} /><span className="selection-check">{value === style.id ? "✓" : "+"}</span><span className="embellishment-index">0{index + 1}</span></div>
    <div className="embellishment-copy"><div className="embellishment-title"><h2>{style.name}</h2><span>{style.designId}</span></div><p>{style.description}</p><div className="detail-tags"><span>{style.workType}</span><span>{style.workColor}</span></div><div className="placement-line"><span>PLACEMENT</span>{style.placement.join(" + ")}</div></div>
  </button>)}</div>;
}

function SelectionSummary({ selections }: { selections: AbayaSelections }) {
  const details = [
    ["Material", getMaterial(selections.material).name],
    ["Shape", getShape(selections.shape).name],
    ["Color", getColor(selections.color).name],
    ["Embellishment", getEmbellishment(selections.embellishmentStyle).name],
  ];
  return <div className="summary-list">{details.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>;
}

function RevealStep({ selections, onEdit, onRestart }: { selections: AbayaSelections; onEdit: () => void; onRestart: () => void }) {
  const [revealed, setRevealed] = useState(false);
  const [previewImage, setPreviewImage] = useState<{ src: string; alt: string; label: string } | null>(null);
  const match = useMemo(() => matchInventory(selections), [selections]);
  const item = getInventoryItem(match.inventoryItemId);
  const style = getEmbellishment(selections.embellishmentStyle);
  if (!item) throw new Error(`Inventory item "${match.inventoryItemId}" could not be found.`);

  useEffect(() => {
    if (!previewImage) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPreviewImage(null);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [previewImage]);

  return <div className="reveal-layout">
    <div className="reveal-gallery">
      <button
        className="reveal-main-image image-preview-trigger"
        onClick={() => setPreviewImage({ src: item.images.full, alt: `${item.name} full-length view`, label: "Full view" })}
        aria-label={`Enlarge ${item.name} full-length view`}
      >
        <img src={item.images.full} alt={`${item.name} full-length view`} />
        <span className="gallery-label">VIEW FULL SIZE ↗</span>
      </button>
      <div className="reveal-gallery-secondary">
        {[
          { src: item.images.front, alt: `${item.name} front view`, label: "Front" },
          { src: item.images.back, alt: `${item.name} back view`, label: "Back" },
          { src: item.images.closeup, alt: `${item.name} embellishment close-up`, label: "Detail" },
        ].map((image) => (
          <figure key={image.label}>
            <button
              className="image-preview-trigger"
              onClick={() => setPreviewImage(image)}
              aria-label={`Enlarge ${image.alt}`}
            >
              <img src={image.src} alt={image.alt} />
            </button>
            <figcaption>{image.label}</figcaption>
          </figure>
        ))}
      </div>
    </div>
    {previewImage && (
      <div
        className="image-preview-backdrop"
        role="presentation"
        onClick={() => setPreviewImage(null)}
      >
        <section
          className="image-preview-dialog"
          role="dialog"
          aria-modal="true"
          aria-label={`${item.name} ${previewImage.label}`}
          onClick={(event) => event.stopPropagation()}
        >
          <button
            className="image-preview-close"
            onClick={() => setPreviewImage(null)}
            aria-label="Close image preview"
            autoFocus
          >
            ×
          </button>
          <img src={previewImage.src} alt={previewImage.alt} />
          <p>{item.name} · {previewImage.label}</p>
        </section>
      </div>
    )}
    <div className="reveal-details">
      <div className="match-kicker"><span className={match.matchType === "exact" ? "match-dot exact" : "match-dot"} />{match.matchType === "exact" ? "A PERFECT MATCH" : "YOUR CLOSEST MATCH"}</div>
      <h2>{item.name}</h2>
      <p className="reveal-description">{item.description}</p>
      <div className="price-line"><ScratchPrice price={item.price} /><span>SKU · {item.sku}</span></div>
      <div className={`availability ${item.stock > 0 ? "" : "sold-out"}`}><span />{item.stock > 0 ? `${item.stock} piece${item.stock === 1 ? "" : "s"} available` : "Currently out of stock"}</div>
      {match.matchType === "closest" && <div className="match-note"><strong>A thoughtful near-match</strong><p>We matched the closest actual abaya in our edit. {match.differentFields.map((field) => {
        const label =
          field === "embellishmentStyle"
            ? "embellishment"
            : field === "color"
              ? "color"
              : field;
        const selected = field === "material" ? getMaterial(selections.material).name : field === "shape" ? getShape(selections.shape).name : field === "color" ? getColor(selections.color).name : style.name;
        const actual = field === "material" ? getMaterial(item.material).name : field === "shape" ? getShape(item.shape).name : field === "color" ? getColor(item.color).name : getEmbellishment(item.embellishmentStyle).name;
        const title = `${label.charAt(0).toUpperCase()}${label.slice(1)}`;
        return `Your ${title}: ${selected}; this piece's ${label}: ${actual}.`;
      }).join(" ")}</p></div>}
      <div className="your-choices"><div className="choices-header"><h3>Your original choices</h3><button onClick={onEdit}>Edit</button></div><SelectionSummary selections={selections} />
        <div className="work-summary"><span>WORK DETAILS</span><p>{style.workType} · {style.workColor}</p><small>{style.placement.join(" + ")}</small></div>
      </div>
      {!revealed ? <button className="button button-dark reveal-button" onClick={() => setRevealed(true)}>Reveal My Abaya <ArrowRight /></button> : <div className="revealed-message"><span>✦</span><div><strong>Your discovery is ready.</strong><p>This is a curated inventory match, not a made-to-order design.</p></div></div>}
      <button className="start-again" onClick={onRestart}>Start a new discovery <span>↗</span></button>
    </div>
  </div>;
}

function Footer() {
  return <footer className="site-footer"><Brand onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} /><p>A considered collection, found for you.</p><span>© 2025 ABAYA MAGIC</span></footer>;
}

export default function App() {
  const [isWizard, setIsWizard] = useState(false);
  const [step, setStep] = useState<Step>(0);
  const [selections, setSelections] = useState<Partial<AbayaSelections>>(emptySelections);

  const goHome = () => {
    setIsWizard(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const start = () => {
    setIsWizard(true);
    setStep(0);
    setSelections({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const updateSelection = <K extends keyof AbayaSelections>(field: K, value: AbayaSelections[K]) => {
    setSelections((current) => ({ ...current, [field]: value }));
  };
  const onContinue = () => {
    setStep((current) => Math.min(current + 1, 4) as Step);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const canContinue = [
    selections.material !== undefined,
    selections.shape !== undefined,
    selections.color !== undefined,
    selections.embellishmentStyle !== undefined,
    true,
  ][step];
  const completeSelections = (): AbayaSelections => {
    if (!selections.material || !selections.shape || !selections.color || !selections.embellishmentStyle) {
      throw new Error("All four selections are required before showing the matching inventory.");
    }
    return {
      material: selections.material,
      shape: selections.shape,
      color: selections.color,
      embellishmentStyle: selections.embellishmentStyle,
    };
  };

  return <>
    <Header onHome={goHome} onStart={start} isWizard={isWizard} />
    {isWizard ? <WizardShell
      step={step}
      onHome={goHome}
      onBack={() => setStep((current) => Math.max(current - 1, 0) as Step)}
      onContinue={onContinue}
      canContinue={canContinue}
    >
      {step === 0 && <MaterialStep value={selections.material} onSelect={(value) => updateSelection("material", value)} />}
      {step === 1 && <ShapeStep value={selections.shape} onSelect={(value) => updateSelection("shape", value)} />}
      {step === 2 && <ColorStep value={selections.color} onSelect={(value) => updateSelection("color", value)} />}
      {step === 3 && <EmbellishmentStep value={selections.embellishmentStyle} onSelect={(value) => updateSelection("embellishmentStyle", value)} />}
      {step === 4 && <RevealStep selections={completeSelections()} onEdit={() => setStep(0)} onRestart={start} />}
    </WizardShell> : <LandingPage onStart={start} />}
  </>;
}
