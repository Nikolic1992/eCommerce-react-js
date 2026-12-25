import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import CartService, { EMPTY_CART } from "@/services/CartService";
import OrderService, { type ShippingAddress } from "@/services/OrderService";
import { useShop, type StoreSession } from "@/store/ShopContext";
import { cartQuery } from "./useBag";

const ordersQuery = (session: StoreSession | null) =>
  queryOptions({
    queryKey: ["orders", session?.accountId],
    queryFn: ({ signal }) =>
      OrderService.getUserOrders(session!.accountId, signal),
    enabled: session !== null,
  });

export function useOrders() {
  const { session } = useShop();
  return useQuery(ordersQuery(session));
}

export type PaymentMethod = "cash" | "card";

export function usePlaceOrder() {
  const { session, device } = useShop();
  const queryClient = useQueryClient();

  return useMutation({
    meta: { errorTitle: "Your order wasn't placed" },
    mutationFn: async ({
      method,
      cartId,
      address,
    }: {
      method: PaymentMethod;
      cartId: string;
      address: ShippingAddress;
    }) => {
      const { token } = session!;
      if (method === "card") {
        const url = await OrderService.createCheckoutSession(
          token,
          cartId,
          address,
        );
        return { method, url } as const;
      }
      const order = await OrderService.createCashOrder(token, cartId, address);
      return { method, order } as const;
    },
    onSuccess: (result) => {
      if (result.method === "card") return;
      // The API empties the cart itself once a cash order exists.
      queryClient.setQueryData(cartQuery(session).queryKey, EMPTY_CART);
      device.update(({ synced }) => ({
        bag: {},
        synced: synced && { ...synced, bag: {} },
      }));
      queryClient.setQueryData(ordersQuery(session).queryKey, (orders) => [
        result.order,
        ...(orders ?? []),
      ]);
      void queryClient.invalidateQueries({
        queryKey: ordersQuery(session).queryKey,
      });
    },
  });
}

export function useApplyCoupon() {
  const { session } = useShop();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (code: string) => CartService.applyCoupon(session!.token, code),
    onSuccess: () => {
      toast.success("Coupon applied");
      return queryClient.invalidateQueries({
        queryKey: cartQuery(session).queryKey,
      });
    },
  });
}
