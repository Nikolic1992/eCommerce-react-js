import { z } from "zod";
import type { BagCounts } from "@/types";

const snapshotSchema = z.object({
  bag: z.record(z.string(), z.number().int().positive()),
  saved: z.array(z.string()),
});

const stateSchema = snapshotSchema.extend({
  /** What this device and a store account last agreed on; see `lib/merge.ts`. */
  synced: snapshotSchema.extend({ accountId: z.string() }).nullable(),
});

export type DeviceState = z.infer<typeof stateSchema>;

const EMPTY: DeviceState = { bag: {}, saved: [], synced: null };
export const GUEST = "guest";

const storageKey = (ownerId: string) => `shopfinity.shop.${ownerId}`;

function read(ownerId: string): DeviceState {
  try {
    const raw = localStorage.getItem(storageKey(ownerId));
    return raw ? stateSchema.parse(JSON.parse(raw)) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function write(ownerId: string, state: DeviceState) {
  try {
    localStorage.setItem(storageKey(ownerId), JSON.stringify(state));
  } catch {
    // Storage is full or blocked: the bag still works until the tab closes.
  }
}

/** What someone picked before signing in moves into their own bag. */
function adoptGuestState(ownerId: string): DeviceState {
  const own = read(ownerId);
  const guest = read(GUEST);
  if (!Object.keys(guest.bag).length && !guest.saved.length) return own;

  const bag: BagCounts = { ...own.bag };
  for (const [id, count] of Object.entries(guest.bag)) {
    bag[id] = Math.max(bag[id] ?? 0, count);
  }
  const state = {
    ...own,
    bag,
    saved: [...new Set([...own.saved, ...guest.saved])],
  };
  write(ownerId, state);
  write(GUEST, EMPTY);
  return state;
}

/**
 * Bag and wishlist kept on this device, one set per signed-in shopper plus one
 * for guests. Holds product ids and quantities only, never credentials.
 */
export function createDeviceStore(ownerId: string) {
  let state = ownerId === GUEST ? read(GUEST) : adoptGuestState(ownerId);
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());

  const onStorage = (event: StorageEvent) => {
    if (event.key !== storageKey(ownerId)) return;
    state = read(ownerId);
    notify();
  };

  return {
    getSnapshot: () => state,

    subscribe(listener: () => void) {
      if (!listeners.size) window.addEventListener("storage", onStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (!listeners.size) window.removeEventListener("storage", onStorage);
      };
    },

    update(change: (current: DeviceState) => Partial<DeviceState>) {
      state = { ...state, ...change(state) };
      write(ownerId, state);
      notify();
    },
  };
}

export type DeviceStore = ReturnType<typeof createDeviceStore>;
