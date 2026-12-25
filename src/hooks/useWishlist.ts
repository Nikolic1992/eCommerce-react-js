import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import WishlistService from "@/services/WishlistService";
import {
  useDeviceState,
  useShop,
  type StoreSession,
} from "@/store/ShopContext";
import type { Product } from "@/types";

export const wishlistQuery = (session: StoreSession | null) =>
  queryOptions({
    queryKey: ["wishlist", session?.accountId],
    queryFn: ({ signal }) => WishlistService.getIds(session!.token, signal),
    enabled: session !== null,
  });

const withId = (ids: string[], id: string, saved: boolean) =>
  saved ? [...new Set([...ids, id])] : ids.filter((other) => other !== id);

const notify = (product: Product, saved: boolean) =>
  toast.success(saved ? "Saved to wishlist" : "Removed from wishlist", {
    description: product.title,
  });

/** Saved products; backed by the account or this device, like `useBag`. */
export function useWishlist() {
  const queryClient = useQueryClient();
  const { device, session } = useShop();
  const deviceState = useDeviceState();
  const options = wishlistQuery(session);
  const wishlist = useQuery(options);
  const ids = (session && wishlist.data) || deviceState.saved;

  const mutation = useMutation({
    mutationKey: ["wishlist"],
    scope: { id: "wishlist" },
    meta: { errorTitle: "Your wishlist wasn't updated" },
    mutationFn: ({ product, saved }: { product: Product; saved: boolean }) =>
      WishlistService.setSaved(session!.token, product.id, saved),
    onMutate: async ({ product, saved }) => {
      await queryClient.cancelQueries({ queryKey: options.queryKey });
      queryClient.setQueryData(
        options.queryKey,
        (current) => current && withId(current, product.id, saved),
      );
    },
    onSuccess: (next, { product, saved }) => {
      // Not on mutate(): removing the last item unmounts the card that asked.
      notify(product, saved);
      if (queryClient.isMutating({ mutationKey: ["wishlist"] }) > 1) return;
      queryClient.setQueryData(options.queryKey, next);
      device.update(({ synced }) => ({
        saved: next,
        synced: synced && { ...synced, saved: next },
      }));
    },
    onError: () =>
      queryClient.invalidateQueries({ queryKey: options.queryKey }),
  });

  function toggle(product: Product) {
    const saved = !ids.includes(product.id);
    if (session) {
      mutation.mutate({ product, saved });
    } else {
      device.update((state) => ({
        saved: withId(state.saved, product.id, saved),
      }));
      notify(product, saved);
    }
  }

  return { ids, toggle };
}
