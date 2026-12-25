import { createContext, use, useSyncExternalStore } from "react";
import type { DeviceStore } from "./deviceStore";

/** A connected Route API account. Lives in memory only, so a reload ends it. */
export interface StoreSession {
  token: string;
  accountId: string;
  name: string;
}

interface ShopContextValue {
  device: DeviceStore;
  session: StoreSession | null;
  connect: (session: StoreSession) => void;
  disconnect: () => void;
}

export const ShopContext = createContext<ShopContextValue | null>(null);

export function useShop() {
  const value = use(ShopContext);
  if (!value) throw new Error("useShop needs a ShopProvider");
  return value;
}

export function useDeviceState() {
  const { device } = useShop();
  return useSyncExternalStore(device.subscribe, device.getSnapshot);
}
