import type {
  AbayaSelections,
  CuratedConfiguration,
  EmbellishmentStyle,
  EmbellishmentId,
  InventoryItem,
  MaterialId,
  ShapeId,
  ColorId,
} from "./types";

export const materials: {
  id: MaterialId;
  name: string;
  description: string;
  image: string;
  detail: string;
}[] = [
  {
    id: "nida",
    name: "Nida",
    description: "Soft, lightweight and beautifully flowing.",
    image: "/images/materials/nida.webp",
    detail: "A fluid, feather-light drape with a soft matte finish.",
  },
  {
    id: "korean-crepe",
    name: "Korean Crepe",
    description: "Smooth, elegant and beautifully structured.",
    image: "/images/materials/korean-crepe.webp",
    detail: "A smooth, subtly textured finish with graceful structure.",
  },
];

export const shapes: {
  id: ShapeId;
  name: string;
  description: string;
  image: string;
}[] = [
  {
    id: "umbrella",
    name: "Umbrella",
    description: "A soft, sweeping drape with graceful movement.",
    image: "/images/shapes/umbrella.webp",
  },
  {
    id: "a-line",
    name: "A-Line",
    description: "A clean, gently tailored line from shoulder to hem.",
    image: "/images/shapes/a-line.webp",
  },
];

export const colors: {
  id: ColorId;
  name: string;
  image: string;
  tone: string;
}[] = [
  { id: "black", name: "Black", image: "/images/colors/black.webp", tone: "#201e1c" },
  { id: "pink", name: "Pink", image: "/images/colors/pink.webp", tone: "#c99291" },
  { id: "emerald", name: "Emerald", image: "/images/colors/emerald.webp", tone: "#31574a" },
  {
    id: "chocolate",
    name: "Chocolate Brown",
    image: "/images/colors/chocolate.webp",
    tone: "#60483a",
  },
];

export const embellishments: EmbellishmentStyle[] = [
  {
    id: "silver-elegance",
    name: "Silver Elegance",
    description: "Fine silver embroidery tracing a timeless neckline.",
    workType: "Embroidery",
    workColor: "Silver",
    designId: "SE-01",
    placement: ["Neck", "Sleeves"],
    mainImage: "/images/embellishments/silver-elegance/main.webp",
    closeUpImage: "/images/embellishments/silver-elegance/closeup.webp",
  },
  {
    id: "golden-grace",
    name: "Golden Grace",
    description: "Delicate golden lace with a soft, romantic finish.",
    workType: "Lace",
    workColor: "Golden",
    designId: "GG-02",
    placement: ["Sleeves", "Bottom"],
    mainImage: "/images/embellishments/golden-grace/main.webp",
    closeUpImage: "/images/embellishments/golden-grace/closeup.webp",
  },
  {
    id: "midnight-beauty",
    name: "Midnight Beauty",
    description: "Black-on-black embroidery for a quiet statement.",
    workType: "Embroidery",
    workColor: "Black",
    designId: "MB-03",
    placement: ["Back", "Neck"],
    mainImage: "/images/embellishments/midnight-beauty/main.webp",
    closeUpImage: "/images/embellishments/midnight-beauty/closeup.webp",
  },
  {
    id: "royal-sparkle",
    name: "Royal Sparkle",
    description: "Light-catching silver accents, placed with intention.",
    workType: "Diamond",
    workColor: "Silver",
    designId: "RS-04",
    placement: ["Neck", "Sleeves"],
    mainImage: "/images/embellishments/royal-sparkle/main.webp",
    closeUpImage: "/images/embellishments/royal-sparkle/closeup.webp",
  },
  {
    id: "golden-heritage",
    name: "Golden Heritage",
    description: "Artful golden embroidery inspired by heirloom detail.",
    workType: "Embroidery",
    workColor: "Golden",
    designId: "GH-05",
    placement: ["Neck", "Bottom"],
    mainImage: "/images/embellishments/golden-heritage/main.webp",
    closeUpImage: "/images/embellishments/golden-heritage/closeup.webp",
  },
  {
    id: "elegant-lace",
    name: "Elegant Lace",
    description: "A modern, tonal lace finish with understated texture.",
    workType: "Lace",
    workColor: "Black",
    designId: "EL-06",
    placement: ["Sleeves", "Back"],
    mainImage: "/images/embellishments/elegant-lace/main.webp",
    closeUpImage: "/images/embellishments/elegant-lace/closeup.webp",
  },
];

export const inventory: InventoryItem[] = [
  {
    id: "abaya-001",
    sku: "AM-ND-UB-BK-SE",
    name: "The Serein Abaya",
    material: "nida",
    shape: "umbrella",
    color: "black",
    embellishmentStyle: "silver-elegance",
    price: 289,
    stock: 5,
    description: "An easy, flowing Nida silhouette with silver hand-finished accents.",
    images: {
      front: "/images/inventory/abaya-001/front.webp",
      back: "/images/inventory/abaya-001/back.webp",
      full: "/images/inventory/abaya-001/full.webp",
      closeup: "/images/inventory/abaya-001/closeup.webp",
    },
  },
  {
    id: "abaya-002",
    sku: "AM-ND-AL-PS-GG",
    name: "The Rosa Abaya",
    material: "nida",
    shape: "a-line",
    color: "pink",
    embellishmentStyle: "golden-grace",
    price: 315,
    stock: 3,
    description: "A soft rose A-line in airy Nida with delicate golden lace.",
    images: {
      front: "/images/inventory/abaya-002/front.webp",
      back: "/images/inventory/abaya-002/back.webp",
      full: "/images/inventory/abaya-002/full.webp",
      closeup: "/images/inventory/abaya-002/closeup.webp",
    },
  },
  {
    id: "abaya-003",
    sku: "AM-KC-AL-EM-MB",
    name: "The Nocturne Abaya",
    material: "korean-crepe",
    shape: "a-line",
    color: "emerald",
    embellishmentStyle: "midnight-beauty",
    price: 329,
    stock: 2,
    description: "Rich emerald crepe with discreet, tonal embroidery across the back.",
    images: {
      front: "/images/inventory/abaya-003/front.webp",
      back: "/images/inventory/abaya-003/back.webp",
      full: "/images/inventory/abaya-003/full.webp",
      closeup: "/images/inventory/abaya-003/closeup.webp",
    },
  },
  {
    id: "abaya-004",
    sku: "AM-KC-UB-CH-GH",
    name: "The Heirloom Abaya",
    material: "korean-crepe",
    shape: "umbrella",
    color: "chocolate",
    embellishmentStyle: "golden-heritage",
    price: 348,
    stock: 4,
    description: "A graceful chocolate-brown sweep, finished with heirloom-inspired goldwork.",
    images: {
      front: "/images/inventory/abaya-004/front.webp",
      back: "/images/inventory/abaya-004/back.webp",
      full: "/images/inventory/abaya-004/full.webp",
      closeup: "/images/inventory/abaya-004/closeup.webp",
    },
  },
  {
    id: "abaya-005",
    sku: "AM-ND-AL-BK-EL",
    name: "The Poise Abaya",
    material: "nida",
    shape: "a-line",
    color: "black",
    embellishmentStyle: "elegant-lace",
    price: 278,
    stock: 0,
    description: "A timeless black A-line with tonal lace details and a clean, modern drape.",
    images: {
      front: "/images/inventory/abaya-005/front.webp",
      back: "/images/inventory/abaya-005/back.webp",
      full: "/images/inventory/abaya-005/full.webp",
      closeup: "/images/inventory/abaya-005/closeup.webp",
    },
  },
  {
    id: "abaya-006",
    sku: "AM-KC-UB-PS-RS",
    name: "The Celeste Abaya",
    material: "korean-crepe",
    shape: "umbrella",
    color: "pink",
    embellishmentStyle: "royal-sparkle",
    price: 365,
    stock: 1,
    description: "Structured crepe in rose with luminous silver embellishment.",
    images: {
      front: "/images/inventory/abaya-006/front.webp",
      back: "/images/inventory/abaya-006/back.webp",
      full: "/images/inventory/abaya-006/full.webp",
      closeup: "/images/inventory/abaya-006/closeup.webp",
    },
  },
  {
    id: "abaya-007",
    sku: "AM-ND-UB-EM-SE",
    name: "The Fern Abaya",
    material: "nida",
    shape: "umbrella",
    color: "emerald",
    embellishmentStyle: "silver-elegance",
    price: 302,
    stock: 6,
    description: "A deep green Nida abaya, brought to life with fine silver embroidery.",
    images: {
      front: "/images/inventory/abaya-007/front.webp",
      back: "/images/inventory/abaya-007/back.webp",
      full: "/images/inventory/abaya-007/full.webp",
      closeup: "/images/inventory/abaya-007/closeup.webp",
    },
  },
  {
    id: "abaya-008",
    sku: "AM-KC-AL-BK-GG",
    name: "The Sable Abaya",
    material: "korean-crepe",
    shape: "a-line",
    color: "black",
    embellishmentStyle: "golden-grace",
    price: 319,
    stock: 2,
    description: "A sleek crepe A-line with golden lace along the sleeves and hem.",
    images: {
      front: "/images/inventory/abaya-008/front.webp",
      back: "/images/inventory/abaya-008/back.webp",
      full: "/images/inventory/abaya-008/full.webp",
      closeup: "/images/inventory/abaya-008/closeup.webp",
    },
  },
];

export const curatedConfigurations: CuratedConfiguration[] = [
  {
    id: "curated-01",
    material: "nida",
    shape: "umbrella",
    color: "black",
    embellishmentStyle: "silver-elegance",
    inventoryItemId: "abaya-001",
  },
  {
    id: "curated-02",
    material: "nida",
    shape: "a-line",
    color: "pink",
    embellishmentStyle: "golden-grace",
    inventoryItemId: "abaya-002",
  },
  {
    id: "curated-03",
    material: "korean-crepe",
    shape: "a-line",
    color: "emerald",
    embellishmentStyle: "midnight-beauty",
    inventoryItemId: "abaya-003",
  },
  {
    id: "curated-04",
    material: "korean-crepe",
    shape: "umbrella",
    color: "chocolate",
    embellishmentStyle: "golden-heritage",
    inventoryItemId: "abaya-004",
  },
  {
    id: "curated-05",
    material: "nida",
    shape: "a-line",
    color: "black",
    embellishmentStyle: "elegant-lace",
    inventoryItemId: "abaya-005",
  },
  {
    id: "curated-06",
    material: "korean-crepe",
    shape: "umbrella",
    color: "pink",
    embellishmentStyle: "royal-sparkle",
    inventoryItemId: "abaya-006",
  },
  {
    id: "curated-07",
    material: "nida",
    shape: "umbrella",
    color: "emerald",
    embellishmentStyle: "silver-elegance",
    inventoryItemId: "abaya-007",
  },
  {
    id: "curated-08",
    material: "korean-crepe",
    shape: "a-line",
    color: "black",
    embellishmentStyle: "golden-grace",
    inventoryItemId: "abaya-008",
  },
  {
    id: "curated-09",
    material: "nida",
    shape: "umbrella",
    color: "pink",
    embellishmentStyle: "royal-sparkle",
    inventoryItemId: "abaya-006",
  },
  {
    id: "curated-10",
    material: "korean-crepe",
    shape: "a-line",
    color: "chocolate",
    embellishmentStyle: "silver-elegance",
    inventoryItemId: "abaya-004",
  },
  {
    id: "curated-11",
    material: "nida",
    shape: "a-line",
    color: "emerald",
    embellishmentStyle: "golden-heritage",
    inventoryItemId: "abaya-007",
  },
  {
    id: "curated-12",
    material: "korean-crepe",
    shape: "umbrella",
    color: "black",
    embellishmentStyle: "elegant-lace",
    inventoryItemId: "abaya-008",
  },
];

export const selectionLabels: Record<keyof AbayaSelections, string> = {
  material: "Material",
  shape: "Shape",
  color: "Color",
  embellishmentStyle: "Embellishment",
};

export const getMaterial = (id: MaterialId) => materials.find((item) => item.id === id)!;
export const getShape = (id: ShapeId) => shapes.find((item) => item.id === id)!;
export const getColor = (id: ColorId) => colors.find((item) => item.id === id)!;
export const getEmbellishment = (id: EmbellishmentId) =>
  embellishments.find((item) => item.id === id)!;
export const getInventoryItem = (id: string) => inventory.find((item) => item.id === id);

const generatedStep04Images = new Set([
  "nida/a-line/black/golden-grace",
  "nida/a-line/black/golden-heritage",
  "nida/a-line/black/midnight-beauty",
  "nida/a-line/black/royal-sparkle",
  "nida/a-line/black/silver-elegance",
  "nida/a-line/pink/silver-elegance",
  "nida/umbrella/black/elegant-lace",
  "nida/umbrella/black/golden-grace",
  "nida/umbrella/black/golden-heritage",
  "nida/umbrella/black/midnight-beauty",
  "nida/umbrella/black/royal-sparkle",
  "nida/umbrella/chocolate/golden-grace",
  "nida/umbrella/chocolate/golden-heritage",
  "nida/umbrella/chocolate/midnight-beauty",
  "nida/umbrella/chocolate/royal-sparkle",
  "nida/umbrella/chocolate/silver-elegance",
  "nida/umbrella/emerald/elegant-lace",
  "nida/umbrella/emerald/golden-grace",
  "nida/umbrella/emerald/golden-heritage",
  "nida/umbrella/emerald/midnight-beauty",
  "nida/umbrella/emerald/royal-sparkle",
  "nida/umbrella/chocolate/elegant-lace",
  "nida/umbrella/pink/elegant-lace",
  "nida/umbrella/pink/golden-grace",
  "nida/umbrella/pink/golden-heritage",
  "nida/umbrella/pink/midnight-beauty",
  "nida/umbrella/pink/royal-sparkle",
  "nida/umbrella/pink/silver-elegance",
]);

export function getShapeStepImage(shape: ShapeId, material?: MaterialId) {
  const fallbackImage = getShape(shape).image;
  return {
    image: material ? `/images/steps/${material}/${shape}.webp` : fallbackImage,
    fallbackImage,
  };
}

export function getColorStepImage(
  color: ColorId,
  material?: MaterialId,
  shape?: ShapeId,
) {
  const fallbackImage = getColor(color).image;
  return {
    image:
      material && shape
        ? `/images/steps/${material}/${shape}/${color}.webp`
        : fallbackImage,
    fallbackImage,
  };
}

export function getEmbellishmentStepImage(
  embellishment: EmbellishmentId,
  material?: MaterialId,
  shape?: ShapeId,
  color?: ColorId,
) {
  const exactInventory =
    material && shape && color
      ? inventory.find(
          (item) =>
            item.material === material &&
            item.shape === shape &&
            item.color === color &&
            item.embellishmentStyle === embellishment,
        )
      : undefined;
  const fallbackImage =
    exactInventory?.images.full ?? getEmbellishment(embellishment).mainImage;
  const configurationKey =
    material && shape && color
      ? `${material}/${shape}/${color}/${embellishment}`
      : undefined;

  return {
    image:
      configurationKey && generatedStep04Images.has(configurationKey)
        ? `/images/generated/step04/${configurationKey}.jpg`
        : material && shape && color
          ? `/images/steps/${material}/${shape}/${color}/${embellishment}.webp`
          : fallbackImage,
    fallbackImage,
  };
}
