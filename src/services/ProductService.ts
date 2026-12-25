import { z } from "zod";
import { pageOf, productSchema } from "@/schemas/api";
import type { Product } from "@/types";
import { request } from "./http";

const productPage = pageOf(productSchema);
const productResponse = z.object({ data: productSchema });

/** The API caps `limit` at 50 whatever is asked for. */
const PAGE_SIZE = 50;

const getPage = (page: number, signal?: AbortSignal) =>
  request(`/v1/products?limit=${PAGE_SIZE}&page=${page}`, productPage, {
    signal,
  });

const ProductService = {
  /**
   * Loads the full catalogue (56 products, two requests).
   *
   * Listing filters run on this in memory because the API can't answer them
   * correctly: `keyword` always returns nothing, and price filters and sorting
   * ignore sale prices. See `lib/catalogue.ts`.
   */
  async getAllProducts(signal?: AbortSignal): Promise<Product[]> {
    const first = await getPage(1, signal);
    const rest = await Promise.all(
      Array.from({ length: first.metadata.numberOfPages - 1 }, (_, index) =>
        getPage(index + 2, signal),
      ),
    );
    return [first, ...rest].flatMap((page) => page.data);
  },

  async getSingleProduct(id: string, signal?: AbortSignal): Promise<Product> {
    const path = `/v1/products/${encodeURIComponent(id)}`;
    return (await request(path, productResponse, { signal })).data;
  },
};

export default ProductService;
