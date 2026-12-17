import { colors, embellishments, materials, shapes } from "../data/catalog";
import type { ColorId, EmbellishmentId, MaterialId, ShapeId } from "../data/types";
import { ChoiceCard } from "./ChoiceCard";
import { StepHeader } from "./StepHeader";

interface StepProps<T extends string> {
  value?: T;
  pendingId: T | null;
  onSelect: (id: T) => void;
}

export function MaterialStep({ value, pendingId, onSelect }: StepProps<MaterialId>) {
  return (
    <section className="step-section" aria-label="Choose your fabric">
      <StepHeader
        eyebrow="Step 01 · Fabric"
        title={
          <>
            Begin with the <em>Fabric</em>
          </>
        }
        subtitle="The feeling begins with the drape. Choose the texture you love."
      />
      <div className="choice-grid choice-grid--two">
        {materials.map((item, index) => (
          <ChoiceCard
            key={item.id}
            variant="editorial"
            image={item.image}
            imageAlt={`${item.name} fabric`}
            title={item.name}
            description={item.description}
            badge={`0${index + 1}`}
            cardIndex={index}
            selected={value === item.id}
            justSelected={pendingId === item.id}
            dimmed={pendingId !== null && pendingId !== item.id}
            onSelect={() => onSelect(item.id)}
          />
        ))}
      </div>
    </section>
  );
}

export function ShapeStep({ value, pendingId, onSelect }: StepProps<ShapeId>) {
  return (
    <section className="step-section" aria-label="Choose your silhouette">
      <StepHeader
        eyebrow="Step 02 · Silhouette"
        title={
          <>
            Find Your <em>Silhouette</em>
          </>
        }
        subtitle="A graceful cut shapes every movement from morning to evening."
      />
      <div className="choice-grid choice-grid--two">
        {shapes.map((item, index) => (
          <ChoiceCard
            key={item.id}
            variant="editorial"
            image={item.image}
            imageAlt={`${item.name} abaya silhouette`}
            title={item.name}
            description={item.description}
            badge={`0${index + 1}`}
            cardIndex={index}
            selected={value === item.id}
            justSelected={pendingId === item.id}
            dimmed={pendingId !== null && pendingId !== item.id}
            onSelect={() => onSelect(item.id)}
          />
        ))}
      </div>
    </section>
  );
}

export function ColorStep({ value, pendingId, onSelect }: StepProps<ColorId>) {
  return (
    <section className="step-section" aria-label="Choose your color">
      <StepHeader
        eyebrow="Step 03 · Colour"
        title={
          <>
            Choose Your <em>Colour</em>
          </>
        }
        subtitle="A signature tone that feels effortlessly your own."
      />
      <div className="choice-grid choice-grid--four">
        {colors.map((item, index) => (
          <ChoiceCard
            key={item.id}
            variant="swatch"
            image={item.image}
            imageAlt={`${item.name} abaya`}
            title={item.name}
            swatchTone={item.tone}
            badge={`0${index + 1}`}
            cardIndex={index}
            selected={value === item.id}
            justSelected={pendingId === item.id}
            dimmed={pendingId !== null && pendingId !== item.id}
            onSelect={() => onSelect(item.id)}
          />
        ))}
      </div>
    </section>
  );
}

export function EmbellishmentStep({
  value,
  pendingId,
  onSelect,
}: StepProps<EmbellishmentId>) {
  return (
    <section className="step-section" aria-label="Choose your embellishment details">
      <StepHeader
        eyebrow="Step 04 · Details"
        title={
          <>
            Add a Touch of <em>Elegance</em>
          </>
        }
        subtitle="Six considered finishes. Tap the detail that speaks to you."
      />
      <div className="choice-grid choice-grid--six">
        {embellishments.map((style, index) => (
          <ChoiceCard
            key={style.id}
            variant="detail"
            image={style.mainImage}
            imageAlt={`${style.name} embellishment detail`}
            title={style.name}
            description={style.description}
            badge={`0${index + 1}`}
            cardIndex={index}
            selected={value === style.id}
            justSelected={pendingId === style.id}
            dimmed={pendingId !== null && pendingId !== itemId(style.id)}
            onSelect={() => onSelect(style.id)}
            meta={
              <div className="choice-card-meta">
                <div className="choice-tags">
                  <span>{style.workType}</span>
                  <span>{style.workColor}</span>
                </div>
                <p className="choice-placement">{style.placement.join(" + ")}</p>
              </div>
            }
          />
        ))}
      </div>
    </section>
  );
}

function itemId(id: EmbellishmentId) {
  return id;
}
