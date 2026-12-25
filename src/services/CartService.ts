import { z } from "zod";
import { cartSchema } from "@/schemas/api";
import type { Cart } from "@/types";
import { ApiError, request } from "./http";

export const EMPTY_CART: Cart = {
  id: null,
  counts: {},
  total: 0,
  discountedTotal: null,
};

const itemPath = (id: string) => `/v2/cart/${encodeURIComponent(id)}`;

const updateItem = (token: string, id: string, count: number) =>
  request(itemPath(id), cartSchema, { method: "PUT", body: { count }, token });

const CartService = {
  getCart: (token: string, signal?: AbortSignal) =>
    request("/v2/cart", cartSchema, { token, signal }),

  /** Sets an absolute quantity. The API itself can only add a new item one at a time. */
  async setCount(
    token: string,
    id: string,
    count: number,
    isNew: boolean,
  ): Promise<Cart> {
    if (count <= 0) {
      try {
        return await request(itemPath(id), cartSchema, {
          method: "DELETE",
          token,
        });
      } catch (error) {
        // 404 means the cart no longer exists, so the item is gone already.
        if (error instanceof ApiError && error.status === 404) {
          return EMPTY_CART;
        }
        throw error;
      }
    }
    if (!isNew) return updateItem(token, id, count);

    const cart = await request("/v2/cart", cartSchema, {
      method: "POST",
      body: { productId: id },
      token,
    });
    return cart.counts[id] === count ? cart : updateItem(token, id, count);
  },

  clear: (token: string) =>
    request("/v2/cart", z.unknown(), { method: "DELETE", token }),

  applyCoupon: (token: string, couponName: string) =>
    request("/v2/cart/applyCoupon", z.unknown(), {
      method: "PUT",
      body: { couponName },
      token,
    }),
};

export default CartService;
