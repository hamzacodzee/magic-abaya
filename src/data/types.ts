export type MaterialId = "nida" | "korean-crepe";
export type ShapeId = "umbrella" | "a-line";
export type ColorId = "black" | "pink" | "emerald" | "chocolate";
export type EmbellishmentId =
  | "silver-elegance"
  | "golden-grace"
  | "midnight-beauty"
  | "royal-sparkle"
  | "golden-heritage"
  | "elegant-lace";

export interface AbayaSelections {
  material: MaterialId;
  shape: ShapeId;
  color: ColorId;
  embellishmentStyle: EmbellishmentId;
}

export interface EmbellishmentStyle {
  id: EmbellishmentId;
  name: string;
  description: string;
  workType: "Embroidery" | "Lace" | "Diamond";
  workColor: "Silver" | "Golden" | "Black";
  designId: string;
  placement: string[];
  mainImage: string;
  closeUpImage: string;
}

export interface InventoryImages {
  front: string;
  back: string;
  full: string;
  closeup: string;
}

export interface InventoryItem extends AbayaSelections {
  id: string;
  sku: string;
  name: string;
  price: number;
  stock: number;
  description: string;
  images: InventoryImages;
}

export interface CuratedConfiguration extends AbayaSelections {
  id: string;
  inventoryItemId: string;
}

export interface MatchResult {
  inventoryItemId: string;
  matchType: "exact" | "closest";
  matchedFields: string[];
  differentFields: string[];
  score: number;
}
