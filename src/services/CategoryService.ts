import { categorySchema, pageOf } from "@/schemas/api";
import { request } from "./http";

const categoryPage = pageOf(categorySchema);

const CategoryService = {
  getAllCategories: async (signal?: AbortSignal) =>
    (await request("/v1/categories", categoryPage, { signal })).data,
};

export default CategoryService;
