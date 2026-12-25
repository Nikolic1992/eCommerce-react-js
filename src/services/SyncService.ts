import { mergeCounts, mergeIds } from "@/lib/merge";
import type { BagCounts } from "@/types";
import CartService from "./CartService";
import WishlistService from "./WishlistService";

interface Snapshot {
  bag: BagCounts;
  saved: string[];
}

/** Reconciles this device's bag and wishlist with a store account. */
export async function syncWithAccount(
  token: string,
  device: Snapshot,
  base: Snapshot,
) {
  const [accountCart, accountSaved] = await Promise.all([
    CartService.getCart(token),
    WishlistService.getIds(token),
  ]);
  const bag = mergeCounts(device.bag, accountCart.counts, base.bag);
  const wanted = mergeIds(device.saved, accountSaved, base.saved);

  // One write at a time: every call rewrites the same server-side document.
  let cart = accountCart;
  for (const id of new Set([
    ...Object.keys(bag),
    ...Object.keys(accountCart.counts),
  ])) {
    const count = bag[id] ?? 0;
    if (count !== (accountCart.counts[id] ?? 0)) {
      cart = await CartService.setCount(
        token,
        id,
        count,
        !(id in accountCart.counts),
      );
    }
  }

  let saved = accountSaved;
  for (const id of new Set([...wanted, ...accountSaved])) {
    const isWanted = wanted.includes(id);
    if (isWanted !== accountSaved.includes(id)) {
      saved = await WishlistService.setSaved(token, id, isWanted);
    }
  }

  return { cart, saved };
}
