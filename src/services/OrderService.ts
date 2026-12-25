import { z } from "zod";
import { checkoutSessionSchema, listOf, orderSchema } from "@/schemas/api";
import { request } from "./http";

export interface ShippingAddress {
  details: string;
  phone: string;
  city: string;
}

/**
 * Flat fees the v2 cash-order endpoint adds. The API has no quote endpoint;
 * these were observed on live orders and are only used for the estimate. The
 * confirmation always shows the figures the API returns.
 */
export const CASH_ORDER_FEES = { shipping: 100, tax: 20 };

const createdOrder = z
  .object({ data: orderSchema })
  .transform(({ data }) => data);

const OrderService = {
  getUserOrders: async (userId: string, signal?: AbortSignal) => {
    const path = `/v1/orders/user/${encodeURIComponent(userId)}`;
    const orders = await request(path, listOf(orderSchema), { signal });
    return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  createCashOrder: (
    token: string,
    cartId: string,
    shippingAddress: ShippingAddress,
  ) =>
    request(`/v2/orders/${encodeURIComponent(cartId)}`, createdOrder, {
      method: "POST",
      body: { shippingAddress },
      token,
    }),

  /**
   * Returns a Stripe-hosted checkout URL (test mode). Stripe sends the shopper
   * back to `/allorders` or `/cart` on this origin; the API fixes both paths.
   */
  createCheckoutSession: (
    token: string,
    cartId: string,
    shippingAddress: ShippingAddress,
  ) => {
    const returnUrl = encodeURIComponent(window.location.origin);
    return request(
      `/v1/orders/checkout-session/${encodeURIComponent(cartId)}?url=${returnUrl}`,
      checkoutSessionSchema,
      { method: "POST", body: { shippingAddress }, token },
    );
  },
};

export default OrderService;
