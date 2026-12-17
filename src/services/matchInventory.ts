import { inventory } from "../data/catalog";
import type { AbayaSelections, InventoryItem, MatchResult } from "../data/types";

const priorityWeights = {
  material: 8,
  shape: 4,
  color: 2,
  embellishmentStyle: 1,
} as const;

const fields = Object.keys(priorityWeights) as (keyof AbayaSelections)[];

function scoreItem(selections: AbayaSelections, item: InventoryItem): MatchResult {
  const matchedFields = fields.filter((field) => selections[field] === item[field]);
  const differentFields = fields.filter((field) => selections[field] !== item[field]);
  const totalWeight = Object.values(priorityWeights).reduce((sum, weight) => sum + weight, 0);
  const score =
    (matchedFields.reduce((sum, field) => sum + priorityWeights[field], 0) / totalWeight) * 100;

  return {
    inventoryItemId: item.id,
    matchType: differentFields.length === 0 ? "exact" : "closest",
    matchedFields,
    differentFields,
    score: Math.round(score),
  };
}

export function matchInventory(selections: AbayaSelections): MatchResult {
  if (inventory.length === 0) {
    throw new Error("Cannot match a configuration because inventory is empty.");
  }

  return inventory
    .map((item) => scoreItem(selections, item))
    .sort((left, right) => {
      if (left.score !== right.score) return right.score - left.score;
      const leftMatchCount = left.matchedFields.length;
      const rightMatchCount = right.matchedFields.length;
      if (leftMatchCount !== rightMatchCount) return rightMatchCount - leftMatchCount;
      return left.inventoryItemId.localeCompare(right.inventoryItemId);
    })[0];
}
