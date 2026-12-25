import type { z } from "zod";
import type {
  addressSchema,
  brandSchema,
  cartSchema,
  categorySchema,
  orderSchema,
  productSchema,
} from "@/schemas/api";
import type { ProductSearch } from "@/schemas/search";

export type Category = z.output<typeof categorySchema>;
export type Brand = z.output<typeof brandSchema>;
export type Product = z.output<typeof productSchema>;
export type Cart = z.output<typeof cartSchema>;
export type Address = z.output<typeof addressSchema>;
export type Order = z.output<typeof orderSchema>;

/** Product id → quantity. */
export type BagCounts = Record<string, number>;

export interface BagLine {
  product: Product;
  count: number;
}

export type { ProductSearch };
export type SortKey = ProductSearch["sort"];
