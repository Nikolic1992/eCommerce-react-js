/** Departments with stock. The API lists seven more categories, all empty. */
export const DEPARTMENTS = [
  { label: "Women", search: { category: "women's-fashion" } },
  { label: "Men", search: { category: "men's-fashion" } },
  { label: "Electronics", search: { category: "electronics" } },
  { label: "Sale", search: { sale: true } },
] as const;
