import { wishlistSchema } from "@/schemas/api";
import { request } from "./http";

/** Every call resolves to the ids currently in the wishlist. */
const WishlistService = {
  getIds: (token: string, signal?: AbortSignal) =>
    request("/v1/wishlist", wishlistSchema, { token, signal }),

  setSaved: (token: string, id: string, saved: boolean) =>
    saved
      ? request("/v1/wishlist", wishlistSchema, {
          method: "POST",
          body: { productId: id },
          token,
        })
      : request(`/v1/wishlist/${encodeURIComponent(id)}`, wishlistSchema, {
          method: "DELETE",
          token,
        }),
};

export default WishlistService;
