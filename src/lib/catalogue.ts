import { toAud } from "./currency";
import type { Product, ProductSearch, SortKey } from "@/types";

export const PRODUCTS_PER_PAGE = 12;

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’]/g, "");

const searchText = (product: Product) =>
  normalize(
    [
      product.title,
      product.brand?.name,
      product.category.name,
      ...product.subcategories.map((sub) => sub.name),
    ].join(" "),
  );

/** Every word has to match somewhere in the title, brand or category. */
function matchesQuery(product: Product, query: string) {
  const haystack = searchText(product);
  return normalize(query)
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

const byNewest = (a: Product, b: Product) =>
  b.createdAt.localeCompare(a.createdAt);

const comparators: Record<SortKey, (a: Product, b: Product) => number> = {
  newest: byNewest,
  popular: (a, b) => b.sold - a.sold,
  rating: (a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
};

export const sortProducts = (products: Product[], sort: SortKey) =>
  products.toSorted(comparators[sort]);

export const parseBrands = (brand?: string) =>
  brand ? brand.split(",").filter(Boolean) : [];

type Filters = Pick<
  ProductSearch,
  "q" | "category" | "brand" | "min" | "max" | "sale"
>;

export function filterProducts(products: Product[], filters: Filters) {
  const { category, min, max, sale } = filters;
  const query = filters.q?.trim();
  const brands = parseBrands(filters.brand);

  return products.filter(
    (product) =>
      (!category || product.category.slug === category) &&
      (!brands.length || brands.includes(product.brand?.slug ?? "")) &&
      (min === undefined || toAud(product.price) >= min) &&
      (max === undefined || toAud(product.price) <= max) &&
      (!sale || product.onSale) &&
      (!query || matchesQuery(product, query)),
  );
}

export interface Facet {
  slug: string;
  name: string;
  image: string;
  count: number;
}

function countBy(
  products: Product[],
  pick: (product: Product) => Omit<Facet, "count"> | null,
) {
  const facets = new Map<string, Facet>();
  for (const product of products) {
    const value = pick(product);
    if (!value) continue;
    const facet = facets.get(value.slug);
    if (facet) facet.count += 1;
    else {
      const { slug, name, image } = value;
      facets.set(slug, { slug, name, image, count: 1 });
    }
  }
  return [...facets.values()].sort((a, b) => b.count - a.count);
}

/**
 * Options for one filter, counted against all the *other* active filters, so a
 * shopper is never offered a choice that leads to an empty page.
 */
export const brandFacets = (products: Product[], filters: Filters) =>
  countBy(
    filterProducts(products, { ...filters, brand: undefined }),
    (product) => product.brand,
  );

export const categoryFacets = (products: Product[], filters: Filters = {}) =>
  countBy(
    filterProducts(products, {
      ...filters,
      category: undefined,
      brand: undefined,
    }),
    (product) => product.category,
  );

export function paginate<T>(items: T[], page: number, size: number) {
  const pageCount = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(page, pageCount);
  return {
    items: items.slice((current - 1) * size, current * size),
    page: current,
    pageCount,
  };
}

/** The catalogue lists some designs several times under one title. */
export function uniqueByTitle(products: Product[]) {
  const seen = new Set<string>();
  return products.filter((product) => {
    if (seen.has(product.title)) return false;
    seen.add(product.title);
    return true;
  });
}

/** Alternates between categories so one department can't fill a whole section. */
export function mixCategories(products: Product[]) {
  const groups = Object.values(
    Object.groupBy(products, (product) => product.category.slug),
  ).filter((group) => group !== undefined);
  const longest = Math.max(0, ...groups.map((group) => group.length));
  return Array.from({ length: longest }, (_, index) =>
    groups.flatMap((group) => group[index] ?? []),
  ).flat();
}

export function relatedProducts(products: Product[], product: Product) {
  const subcategories = new Set(product.subcategories.map((sub) => sub.slug));
  const score = (other: Product) =>
    (other.subcategories.some((sub) => subcategories.has(sub.slug)) ? 2 : 0) +
    (other.brand && other.brand.slug === product.brand?.slug ? 1 : 0);

  return products
    .filter(
      (other) =>
        other.id !== product.id &&
        other.category.slug === product.category.slug,
    )
    .sort((a, b) => score(b) - score(a) || b.sold - a.sold)
    .slice(0, 4);
}

/** Descriptions mix `Label<tab>Value` rows with free text. */
export function parseDescription(description: string) {
  const specs: { label: string; value: string }[] = [];
  const paragraphs: string[] = [];
  for (const line of description.split(/\r?\n/)) {
    const [label = "", ...value] = line.split("\t").map((part) => part.trim());
    const text = value.filter(Boolean).join(" ");
    if (label && text) specs.push({ label, value: text });
    else if (label || text) paragraphs.push(label || text);
  }
  return { specs, paragraphs };
}
