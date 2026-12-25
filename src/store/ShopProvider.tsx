import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { ApiError } from "@/services/http";
import { useAuthState } from "./AuthContext";
import { createDeviceStore, GUEST } from "./deviceStore";
import { ShopContext, type StoreSession } from "./ShopContext";

export function ShopProvider({ children }: { children: ReactNode }) {
  const { user } = useAuthState();
  const queryClient = useQueryClient();
  const ownerId = user?.id ?? GUEST;
  const device = useMemo(() => createDeviceStore(ownerId), [ownerId]);

  const [owned, setOwned] = useState<{
    ownerId: string;
    session: StoreSession;
  } | null>(null);
  // Bound to the shopper who connected it: signing out of Clerk drops it.
  const session = owned?.ownerId === ownerId ? owned.session : null;
  const connected = session !== null;

  // The API rejects expired tokens with a 401, whichever request hits it first.
  useEffect(() => {
    if (!connected) return;
    const onEvent = (event: {
      type: string;
      action?: { type: string; error?: unknown };
    }) => {
      if (event.type !== "updated" || event.action?.type !== "error") return;
      const { error } = event.action;
      if (error instanceof ApiError && error.status === 401) {
        setOwned(null);
        toast.error("Your store account was disconnected", {
          id: "store-disconnected",
          description: "Connect it again to keep syncing. Your bag is safe.",
        });
      }
    };
    const stopQueries = queryClient.getQueryCache().subscribe(onEvent);
    const stopMutations = queryClient.getMutationCache().subscribe(onEvent);
    return () => {
      stopQueries();
      stopMutations();
    };
  }, [connected, queryClient]);

  const value = useMemo(
    () => ({
      device,
      session,
      connect: (next: StoreSession) => setOwned({ ownerId, session: next }),
      disconnect: () => setOwned(null),
    }),
    [device, session, ownerId],
  );

  return <ShopContext value={value}>{children}</ShopContext>;
}
