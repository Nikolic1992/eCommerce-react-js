import { z } from "zod";

export const SORT_OPTIONS = {
  newest: "Newest",
  popular: "Best selling",
  rating: "Top rated",
  "price-asc": "Price, low to high",
  "price-desc": "Price, high to low",
} as const;

const sortKeys = Object.keys(SORT_OPTIONS) as (keyof typeof SORT_OPTIONS)[];

/** The router parses `?q=501` as a number, so accept both. */
const text = z.union([z.string(), z.number()]).transform(String);
const price = z.number().int().nonnegative();

export const productSearchDefaults = {
  sort: "newest",
  page: 1,
  view: "grid",
} as const;

/** URL state of the product listing. Invalid values fall back, never throw. */
export const productSearchSchema = z.object({
  q: text.optional().catch(undefined),
  category: text.optional().catch(undefined),
  /** Comma-separated brand slugs. */
  brand: text.optional().catch(undefined),
  /** Price limits in Australian dollars, as shoppers see them. */
  min: price.optional().catch(undefined),
  max: price.optional().catch(undefined),
  sale: z.boolean().optional().catch(undefined),
  sort: z.enum(sortKeys).default("newest").catch("newest"),
  page: z.number().int().positive().default(1).catch(1),
  view: z.enum(["grid", "list"]).default("grid").catch("grid"),
});

export type ProductSearch = z.output<typeof productSearchSchema>;

/** Only same-site paths are allowed, which rules out open redirects. */
export const authSearchSchema = z.looseObject({
  redirect: z
    .string()
    .regex(/^\/(?![/\\])/)
    .optional()
    .catch(undefined),
});
