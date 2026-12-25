import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import CartService from "@/services/CartService";
import {
  useDeviceState,
  useShop,
  type StoreSession,
} from "@/store/ShopContext";
import type { BagCounts, BagLine, Cart } from "@/types";
import { useCatalogue } from "./useCatalogue";

export const cartQuery = (session: StoreSession | null) =>
  queryOptions({
    queryKey: ["cart", session?.accountId],
    queryFn: ({ signal }) => CartService.getCart(session!.token, signal),
    enabled: session !== null,
  });

function withCount(counts: BagCounts, id: string, count: number): BagCounts {
  const { [id]: _previous, ...rest } = counts;
  return count > 0 ? { ...counts, [id]: count } : rest;
}

/**
 * The shopping bag. Backed by the store account when one is connected, and by
 * this device otherwise. Account changes are mirrored to the device, so the bag
 * survives a reload even though the account's token doesn't.
 */
export function useBag() {
  const queryClient = useQueryClient();
  const { device, session } = useShop();
  const deviceState = useDeviceState();
  const catalogue = useCatalogue();
  const options = cartQuery(session);
  const cart = useQuery(options);
  const counts = (session && cart.data?.counts) || deviceState.bag;

  const mutation = useMutation({
    mutationKey: ["cart"],
    // Runs one at a time, so quick clicks can't overtake each other.
    scope: { id: "cart" },
    meta: { errorTitle: "Your bag wasn't updated" },
    mutationFn: ({
      id,
      count,
      isNew,
    }: {
      id: string;
      count: number;
      isNew: boolean;
    }) => CartService.setCount(session!.token, id, count, isNew),
    onMutate: async ({ id, count }) => {
      await queryClient.cancelQueries({ queryKey: options.queryKey });
      queryClient.setQueryData<Cart>(
        options.queryKey,
        (current) =>
          current && {
            ...current,
            counts: withCount(current.counts, id, count),
          },
      );
    },
    onSuccess: (next) => {
      // With more clicks queued, this response is already out of date.
      if (queryClient.isMutating({ mutationKey: ["cart"] }) > 1) return;
      queryClient.setQueryData(options.queryKey, next);
      device.update(({ synced }) => ({
        bag: next.counts,
        synced: synced && { ...synced, bag: next.counts },
      }));
    },
    onError: () =>
      queryClient.invalidateQueries({ queryKey: options.queryKey }),
  });

  /** Resolves to whether it worked. Failures are reported by a toast. */
  async function setCount(id: string, count: number) {
    if (!session) {
      device.update(({ bag }) => ({ bag: withCount(bag, id, count) }));
      return true;
    }
    try {
      await mutation.mutateAsync({ id, count, isNew: !(id in counts) });
      return true;
    } catch {
      return false;
    }
  }

  const lines: BagLine[] = Object.entries(counts).flatMap(([id, count]) => {
    const product = catalogue.data?.find((item) => item.id === id);
    return product ? [{ product, count }] : [];
  });
  const sum = (price: (line: BagLine) => number) =>
    lines.reduce((total, line) => total + price(line) * line.count, 0);

  return {
    lines,
    counts,
    itemCount: Object.values(counts).reduce((total, count) => total + count, 0),
    subtotal: sum(({ product }) => product.price),
    listSubtotal: sum(({ product }) => product.listPrice),
    cart: session ? cart.data : undefined,
    isPending: catalogue.isPending,
    error: catalogue.error,
    refetch: catalogue.refetch,
    isSaving: mutation.isPending,
    setCount,
  };
}
