import type { BagCounts } from "@/types";

/**
 * Three-way merges between this device, the store account, and the state both
 * last agreed on (`base`). A change made on this device wins; anything untouched
 * here takes the account's value. So removing an item while disconnected stays
 * removed, and an item added elsewhere still shows up.
 */
export function mergeCounts(
  device: BagCounts,
  account: BagCounts,
  base: BagCounts,
): BagCounts {
  const merged: BagCounts = {};
  for (const id of new Set([...Object.keys(device), ...Object.keys(account)])) {
    const changedHere = (device[id] ?? 0) !== (base[id] ?? 0);
    const count = (changedHere ? device[id] : account[id]) ?? 0;
    if (count > 0) merged[id] = count;
  }
  return merged;
}

export function mergeIds(device: string[], account: string[], base: string[]) {
  const toCounts = (ids: string[]) =>
    Object.fromEntries(ids.map((id) => [id, 1]));
  return Object.keys(
    mergeCounts(toCounts(device), toCounts(account), toCounts(base)),
  );
}
