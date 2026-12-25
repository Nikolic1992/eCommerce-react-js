import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { StoreSignIn, StoreSignUp } from "@/schemas/forms";
import StoreAuthService from "@/services/StoreAuthService";
import { syncWithAccount } from "@/services/SyncService";
import { useShop } from "@/store/ShopContext";
import { cartQuery } from "./useBag";
import { wishlistQuery } from "./useWishlist";

/** Connects a Route API account and merges this device's bag into it. */
export function useConnectStore() {
  const queryClient = useQueryClient();
  const { device, connect } = useShop();

  return useMutation({
    mutationFn: async (credentials: StoreSignIn | StoreSignUp) => {
      const { token } =
        "name" in credentials
          ? await StoreAuthService.signUp(credentials)
          : await StoreAuthService.signIn(credentials);
      const account = await StoreAuthService.getAccount(token);

      const { bag, saved, synced } = device.getSnapshot();
      const base =
        synced?.accountId === account.id ? synced : { bag: {}, saved: [] };
      const result = await syncWithAccount(token, { bag, saved }, base);
      const session = { token, accountId: account.id, name: account.name };
      return { session, ...result };
    },
    onSuccess: ({ session, cart, saved }) => {
      queryClient.setQueryData(cartQuery(session).queryKey, cart);
      queryClient.setQueryData(wishlistQuery(session).queryKey, saved);
      const snapshot = { bag: cart.counts, saved };
      device.update(() => ({
        ...snapshot,
        synced: { ...snapshot, accountId: session.accountId },
      }));
      connect(session);
      toast.success("Store account connected", {
        description: "Your bag and wishlist are in sync.",
      });
    },
  });
}
