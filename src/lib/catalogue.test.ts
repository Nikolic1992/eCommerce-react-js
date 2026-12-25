import { describe, expect, it } from "vitest";
import { productSchema } from "@/schemas/api";
import { productSearchSchema } from "@/schemas/search";
import {
  brandFacets,
  filterProducts,
  mixCategories,
  paginate,
  parseDescription,
  sortProducts,
} from "./catalogue";

const reference = (name: string) => ({
  _id: name,
  name,
  slug: name.toLowerCase(),
  image: "https://example.com/image.png",
});

const make = (id: string, overrides: Record<string, unknown> = {}) =>
  productSchema.parse({
    _id: id,
    title: id,
    price: 100,
    imageCover: "cover.jpeg",
    category: reference("Men"),
    brand: reference("Puma"),
    createdAt: "2023-01-01",
    ...overrides,
  });

const products = [
  make("Logo T-Shirt", { price: 744, priceAfterDiscount: 379 }),
  make("Track Pants", { price: 500, brand: reference("Adidas") }),
  make("Headphones", {
    price: 1949,
    category: reference("Electronics"),
    brand: reference("Sony"),
  }),
];
const titles = (list: typeof products) => list.map(({ title }) => title);

describe("productSchema", () => {
  it("treats a sale price of 0 as no sale", () => {
    const tv = make("TV", { price: 8999, priceAfterDiscount: 0 });
    expect(tv).toMatchObject({ onSale: false, price: 8999 });
  });

  it("completes bare image file names", () => {
    expect(products[0]?.cover).toMatch(
      /^https:.*\/Route-Academy-products\/cover\.jpeg$/,
    );
  });
});

describe("filterProducts", () => {
  it("matches every search word across title and brand", () => {
    expect(titles(filterProducts(products, { q: "SHIRT puma" }))).toEqual([
      "Logo T-Shirt",
    ]);
    expect(filterProducts(products, { q: "shirt sony" })).toEqual([]);
  });

  it("filters in dollars on the sale price, not the list price", () => {
    expect(titles(filterProducts(products, { max: 11 }))).toEqual([
      "Logo T-Shirt",
    ]);
  });

  it("combines brands with OR and other filters with AND", () => {
    const filters = { brand: "puma,adidas,sony", category: "men" };
    expect(filterProducts(products, filters)).toHaveLength(2);
  });
});

describe("sortProducts", () => {
  it("sorts by the price shoppers pay", () => {
    expect(titles(sortProducts(products, "price-asc"))).toEqual([
      "Logo T-Shirt",
      "Track Pants",
      "Headphones",
    ]);
  });
});

describe("brandFacets", () => {
  it("ignores the brand filter itself but respects the others", () => {
    const facets = brandFacets(products, { brand: "puma", category: "men" });
    expect(facets.map(({ slug }) => slug)).toEqual(["puma", "adidas"]);
  });
});

describe("helpers", () => {
  it("alternates categories", () => {
    expect(titles(mixCategories(products))).toEqual([
      "Logo T-Shirt",
      "Headphones",
      "Track Pants",
    ]);
  });

  it("clamps a page past the end", () => {
    expect(paginate([1, 2, 3], 9, 2)).toEqual({
      items: [3],
      page: 2,
      pageCount: 2,
    });
  });

  it("splits descriptions into specs and text", () => {
    expect(
      parseDescription("Material\tPolyester\nA soft scarf\n\nEmpty\t"),
    ).toEqual({
      specs: [{ label: "Material", value: "Polyester" }],
      paragraphs: ["A soft scarf", "Empty"],
    });
  });
});

describe("productSearchSchema", () => {
  it("falls back on invalid URL values", () => {
    expect(
      productSearchSchema.parse({ q: 501, sort: "x", page: -2, min: "a" }),
    ).toEqual({ q: "501", sort: "newest", page: 1, view: "grid" });
  });
});
