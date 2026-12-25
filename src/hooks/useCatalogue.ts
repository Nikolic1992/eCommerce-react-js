import { queryOptions, useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import CategoryService from "@/services/CategoryService";
import ProductService from "@/services/ProductService";
import type { Product } from "@/types";

const CATALOGUE_STALE_TIME = 10 * 60_000;

export const catalogueQuery = queryOptions({
  queryKey: ["products"],
  queryFn: ({ signal }) => ProductService.getAllProducts(signal),
  staleTime: CATALOGUE_STALE_TIME,
});

export const categoriesQuery = queryOptions({
  queryKey: ["categories"],
  queryFn: ({ signal }) => CategoryService.getAllCategories(signal),
  staleTime: CATALOGUE_STALE_TIME,
});

export const productQuery = (id: string) =>
  queryOptions<Product>({
    queryKey: ["products", id],
    queryFn: ({ signal }) => ProductService.getSingleProduct(id, signal),
    // Coming from a listing, the page can render before the request finishes.
    placeholderData: () =>
      queryClient
        .getQueryData<Product[]>(catalogueQuery.queryKey)
        ?.find((product) => product.id === id),
  });

export const useCatalogue = () => useQuery(catalogueQuery);
