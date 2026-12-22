# Abaya Magic — Complete Project Flow

This document describes the current project so future change requests can be precise. It covers the user journey, state, UI components, catalog data, matching logic, images, and the best files to edit.

## 1. Project Summary

Abaya Magic is a mobile-friendly, cinematic fashion discovery experience built with:

- React
- TypeScript
- Vite
- Tailwind CSS (imported through `src/styles.css`)
- Custom CSS and animations

The customer completes four fashion choices and receives the closest abaya in the current inventory, followed by a personal scratch-card reveal.

There is currently:

- No backend
- No database
- No authentication
- No checkout or payment flow
- No persistence in local storage or a URL
- One in-memory React state journey

## 2. User Journey

```text
Welcome screen
  -> Start Creating
Fabric / Material step
  -> Select one fabric
Silhouette / Shape step
  -> Select one silhouette
Colour step
  -> Select one colour
Embellishment step
  -> Select one embellishment style
Matched abaya reveal
  -> Browse full/front/back/close-up views
  -> Continue
Personal scratch-card summary
  -> Scratch to reveal or press Enter / Space
  -> Explore My Abaya
  -> Start Again
```

## 3. Main State Flow

The complete journey state is managed in [src/App.tsx](/Users/imac/Desktop/hd/clones/applications/magic/src/App.tsx).

### State

- `hasStarted`: whether the welcome experience has been left
- `step`: journey stage, `0` to `5`
- `direction`: forward or backward transition direction
- `selections`: selected fabric, shape, colour, and embellishment
- `pendingSelection`: temporarily locks the carousel during auto-advance
- `advanceTimerRef`: 380 ms selection delay before moving to the next step

### Step mapping

| Step | Screen | Component | Required selection |
|---|---|---|---|
| 0 | Welcome | `WelcomeScreen` | None |
| 0 | Fabric | `MaterialStep` | `material` |
| 1 | Silhouette | `ShapeStep` | `shape` |
| 2 | Colour | `ColorStep` | `color` |
| 3 | Embellishment | `EmbellishmentStep` | `embellishmentStyle` |
| 4 | Matched Abaya | `RevealView` | All four selections |
| 5 | Personal Message | `EmotionalScratchCard` | All four selections |

Starting again clears every selection and returns to step 0. The `Back` button clears any pending timer and moves to the previous step. On step 0, Back returns to the welcome screen.

### Selection behaviour

When a selection is made:

1. The selection is saved in `selections`.
2. `pendingSelection` prevents another immediate selection.
3. A 380 ms timer runs.
4. The next step opens.
5. The page scrolls smoothly to the top.

## 4. Component Map

| Component | File | Responsibility |
|---|---|---|
| `App` | [src/App.tsx](/Users/imac/Desktop/hd/clones/applications/magic/src/App.tsx) | Journey state and route-like step rendering |
| `AppShell` | [src/components/AppShell.tsx](/Users/imac/Desktop/hd/clones/applications/magic/src/components/AppShell.tsx) | Back button, page shell, step animation, reveal/summary styling |
| `WelcomeScreen` | [src/components/WelcomeScreen.tsx](/Users/imac/Desktop/hd/clones/applications/magic/src/components/WelcomeScreen.tsx) | Intro screen and start action |
| `StepHeader` | [src/components/StepHeader.tsx](/Users/imac/Desktop/hd/clones/applications/magic/src/components/StepHeader.tsx) | Step eyebrow and cinematic heading |
| `SelectionSteps` | [src/components/SelectionSteps.tsx](/Users/imac/Desktop/hd/clones/applications/magic/src/components/SelectionSteps.tsx) | Fabric, shape, colour, and embellishment option screens |
| `CoverflowCarousel` | [src/components/CoverflowCarousel.tsx](/Users/imac/Desktop/hd/clones/applications/magic/src/components/CoverflowCarousel.tsx) | Shared coverflow UI, drag/swipe, autoplay, keyboard navigation |
| `RevealView` | [src/components/RevealView.tsx](/Users/imac/Desktop/hd/clones/applications/magic/src/components/RevealView.tsx) | Matched inventory item and multi-view carousel |
| `EmotionalScratchCard` | [src/components/EmotionalScratchCard.tsx](/Users/imac/Desktop/hd/clones/applications/magic/src/components/EmotionalScratchCard.tsx) | Personal message, scratch canvas, petals, final actions |
| `ChoiceCard` | [src/components/ChoiceCard.tsx](/Users/imac/Desktop/hd/clones/applications/magic/src/components/ChoiceCard.tsx) | Legacy/reusable choice-card component, not the main selection renderer |

## 5. Selection Screens

### Step 1 — Fabric

Options:

- Nida
- Korean Crepe

Display data and descriptions are in [src/data/catalog.ts](/Users/imac/Desktop/hd/clones/applications/magic/src/data/catalog.ts).

Base image:

- `/images/materials/nida.webp`
- `/images/materials/korean-crepe.webp`

### Step 2 — Silhouette

Options:

- Umbrella
- A-Line

The image is selected based on the current fabric:

```text
/images/steps/{material}/{shape}.webp
```

If the requested image is missing, the carousel falls back to:

- `/images/shapes/umbrella.webp`
- `/images/shapes/a-line.webp`

### Step 3 — Colour

Options:

- Black
- Pink
- Emerald
- Chocolate Brown

The image is selected based on fabric and shape:

```text
/images/steps/{material}/{shape}/{color}.webp
```

If missing, it falls back to `/images/colors/{color}.webp`.

### Step 4 — Embellishment

Options:

- Silver Elegance
- Golden Grace
- Midnight Beauty
- Royal Sparkle
- Golden Heritage
- Elegant Lace

For a combination with an exact inventory match, `fallbackImage` uses that inventory item’s full image. Normal generated step images are located under:

```text
/images/steps/{material}/{shape}/{color}/{embellishment}.webp
```

A separate generated set may use:

```text
/images/generated/step04/{material}/{shape}/{color}/{embellishment}.jpg
```

The generated-image allowlist and image fallback rules are in `getEmbellishmentStepImage()` in [src/data/catalog.ts](/Users/imac/Desktop/hd/clones/applications/magic/src/data/catalog.ts).

## 6. Carousel and Interaction Behaviour

The shared `CoverflowCarousel` supports:

- Mouse hover pauses autoplay
- Browser-tab visibility pauses autoplay
- Drag/swipe navigation
- 42 px minimum drag distance to change slide
- Left/right arrow keyboard navigation
- Center card selection
- Side-card click navigates to that card
- 5-second automatic advance
- Progress bar during autoplay
- Selected and pending selection visual states
- Automatic image fallback on `onError`

To change the carousel timing, update `AUTO_ADVANCE_DELAY_MS` in [src/App.tsx](/Users/imac/Desktop/hd/clones/applications/magic/src/App.tsx) or `autoPlayMs` passed to `CoverflowCarousel`.

## 7. Matching Flow

Matching is performed in [src/services/matchInventory.ts](/Users/imac/Desktop/hd/clones/applications/magic/src/services/matchInventory.ts) against the `inventory` array in [src/data/catalog.ts](/Users/imac/Desktop/hd/clones/applications/magic/src/data/catalog.ts).

Every inventory item receives a weighted score:

| Field | Weight |
|---|---:|
| Material | 8 |
| Shape | 4 |
| Colour | 2 |
| Embellishment | 1 |

The total weight is 15. The match score is:

```text
matched weight / 15 × 100
```

The score is rounded to a percentage.

Results are sorted by:

1. Highest score
2. Highest number of matched fields
3. Inventory ID in alphabetical order as a final tie-breaker

If every field matches an item, `matchType` is `exact`. Otherwise it is `closest`.

### Example

An exact match for:

```text
material=nida
shape=umbrella
color=black
embellishment=silver-elegance
```

returns `abaya-001` with a 100% exact match.

## 8. Current Inventory

All inventory records are in [src/data/catalog.ts](/Users/imac/Desktop/hd/clones/applications/magic/src/data/catalog.ts).

| ID | Name | Material | Shape | Colour | Embellishment | Price | Stock |
|---|---|---|---|---|---|---:|---:|
| `abaya-001` | The Serein Abaya | Nida | Umbrella | Black | Silver Elegance | 289 | 5 |
| `abaya-002` | The Rosa Abaya | Nida | A-Line | Pink | Golden Grace | 315 | 3 |
| `abaya-003` | The Nocturne Abaya | Korean Crepe | A-Line | Emerald | Midnight Beauty | 329 | 2 |
| `abaya-004` | The Heirloom Abaya | Korean Crepe | Umbrella | Chocolate | Golden Heritage | 348 | 4 |
| `abaya-005` | The Poise Abaya | Nida | A-Line | Black | Elegant Lace | 278 | 0 |
| `abaya-006` | The Celeste Abaya | Korean Crepe | Umbrella | Pink | Royal Sparkle | 365 | 1 |
| `abaya-007` | The Fern Abaya | Nida | Umbrella | Emerald | Silver Elegance | 302 | 6 |
| `abaya-008` | The Sable Abaya | Korean Crepe | A-Line | Black | Golden Grace | 319 | 2 |

### Inventory image structure

Each inventory item uses:

```text
/images/inventory/{id}/front.webp
/images/inventory/{id}/back.webp
/images/inventory/{id}/full.webp
/images/inventory/{id}/closeup.webp
```

## 9. Matched Abaya Reveal

After all selections are complete, [src/components/RevealView.tsx](/Users/imac/Desktop/hd/clones/applications/magic/src/components/RevealView.tsx):

1. Runs `matchInventory(selections)`.
2. Finds the selected inventory item.
3. Falls back to the first inventory item if no ID is found.
4. Labels the match as:
   - `Your Edit · Perfect Match` for an exact match
   - `Your Edit · Curated Match` for a closest match
5. Shows four views:
   - Full View
   - Front
   - Back
   - Close-up

The `Continue` button moves to the scratch-card step.

## 10. Personal Scratch Card

The summary is implemented in [src/components/EmotionalScratchCard.tsx](/Users/imac/Desktop/hd/clones/applications/magic/src/components/EmotionalScratchCard.tsx).

It:

- Re-runs inventory matching.
- Finds the matched abaya name.
- Generates a deterministic personal message from the four selections.
- Displays a canvas scratch cover.
- Reveals after approximately 36% of the 18 × 14 grid is scratched.
- Supports keyboard reveal with `Enter` or `Space`.
- Plays animated rose-petal effects after reveal.
- Shows `Explore My Abaya` and `Start Again` actions.

`Explore My Abaya` returns to step 4. `Start Again` clears selections and returns to the initial selection step.

## 11. Assets and Public Files

Static assets live in [public/images/](/Users/imac/Desktop/hd/clones/applications/magic/public/images/).

Important asset folders:

- `hero/` — welcome and editorial imagery
- `materials/` — fabric images
- `shapes/` — silhouette base images
- `colors/` — base colour images
- `embellishments/` — embellishment main and close-up images
- `steps/` — fabric/shape/colour/detail preview combinations
- `generated/step04/` — generated embellishment previews
- `inventory/` — matched abaya front/back/full/close-up images

The welcome image is `/images/hero/hero-editorial.webp`.

The scratch-card cameo is `/images/rose-crowned-abaya.webp`.

Image credits are documented in [public/images/IMAGE-CREDITS.md](/Users/imac/Desktop/hd/clones/applications/magic/public/images/IMAGE-CREDITS.md).

## 12. Styling

Most of the visual system is in [src/styles.css](/Users/imac/Desktop/hd/clones/applications/magic/src/styles.css).

CSS variables include:

- `--bg`
- `--surface`
- `--surface-warm`
- `--ink`
- `--muted`
- `--gold`
- `--gold-strong`
- `--line`
- `--shadow-soft`
- `--shadow-hover`
- `--serif`
- `--sans`
- `--ease-luxury`
- `--ease-silk`

Major style sections include:

- Cinematic welcome screen
- App shell and transitions
- Selection pages
- Coverflow carousel
- Reveal screen
- Scratch card
- Rose-petal effects
- Responsive breakpoints

## 13. Build and Run

```sh
npm install
npm run dev
npm run build
npm run preview
```

The production build runs:

```text
tsc -b && vite build
```

The Vite output is written to `dist/`.

Main entry flow:

```text
index.html
  -> src/main.tsx
  -> src/App.tsx
  -> components and catalog
```

## 14. Type Definitions

Core types are in [src/data/types.ts](/Users/imac/Desktop/hd/clones/applications/magic/src/data/types.ts).

```ts
interface AbayaSelections {
  material: MaterialId;
  shape: ShapeId;
  color: ColorId;
  embellishmentStyle: EmbellishmentId;
}
```

Allowed IDs are union types:

- `MaterialId`: `nida`, `korean-crepe`
- `ShapeId`: `umbrella`, `a-line`
- `ColorId`: `black`, `pink`, `emerald`, `chocolate`
- `EmbellishmentId`: six current embellishment IDs

Any new option must be added consistently to:

1. The matching union type
2. The relevant catalog array
3. Selection labels/descriptions
4. Step image helpers
5. Public image assets

## 15. Where to Make Common Changes

| Requested change | Primary file |
|---|---|
| Welcome copy, hero image, CTA | `src/components/WelcomeScreen.tsx`, `src/styles.css` |
| Number or names of journey steps | `src/App.tsx`, `src/components/AppShell.tsx` |
| Auto-advance delay | `src/App.tsx` |
| Fabric options | `src/data/catalog.ts`, `src/data/types.ts`, `public/images/materials/` |
| Shape options | `src/data/catalog.ts`, `src/data/types.ts`, `public/images/shapes/` and `public/images/steps/` |
| Colour options | `src/data/catalog.ts`, `src/data/types.ts`, `public/images/colors/` |
| Embellishment options | `src/data/catalog.ts`, `src/data/types.ts`, `public/images/embellishments/` |
| Inventory item details | `src/data/catalog.ts` |
| Inventory images | `public/images/inventory/{id}/` |
| Matching percentages or priorities | `src/services/matchInventory.ts` |
| Reveal text or view labels | `src/components/RevealView.tsx` |
| Scratch headline or paragraph copy | `src/components/EmotionalScratchCard.tsx` |
| Scratch threshold | `src/components/EmotionalScratchCard.tsx` |
| Rose-petal design/count | `src/components/EmotionalScratchCard.tsx`, `src/styles.css` |
| Carousel behaviour | `src/components/CoverflowCarousel.tsx` |
| Global visual design | `src/styles.css` |

## 16. Change Request Template

For future requests, use this format:

```md
### Change title

**Location:**
- [Example: Step 2 — Silhouette]

**What to change:**
- [Describe the exact change]

**Keep unchanged:**
- [List any existing behavior that must remain]

**Expected result:**
- [Describe what the user should see or do]

**Data/content changes:**
- [New copy, names, prices, inventory, images, colors, etc.]

**Assets:**
- [List new image paths or attach/identify assets]

**Validation:**
- [Specific screens or cases to test]
```

Example:

```md
### Change Umbrella silhouette preview

**Location:**
- Step 2 — Silhouette

**What to change:**
- Replace the Umbrella preview for Nida with a new image.

**Keep unchanged:**
- A-Line behavior, Korean Crepe options, and auto-advance.

**Expected result:**
- Nida + Umbrella shows the new image, and missing-image fallback still works.

**Assets:**
- `/images/steps/nida/umbrella.webp`

**Validation:**
- Test Nida Umbrella, Nida A-Line, Korean Crepe Umbrella.
```
