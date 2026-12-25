import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { categoriesQuery } from "@/hooks/useCatalogue";
import { categoryFacets } from "@/lib/catalogue";
import { pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";
import ProductImage from "./ProductImage";

const TILES = ["bg-lilac md:mt-24", "bg-secondary", "bg-[#d5e3da] md:mt-12"];

/** Department tiles, staggered so they read as a spread rather than a grid. */
function CategoryComponent({ products }: { products: Product[] }) {
  const categories = useQuery(categoriesQuery);
  // Empty categories are left out: they would only lead to an empty page.
  const stocked = categoryFacets(products).slice(0, TILES.length);

  return (
    <ul className="grid items-start gap-4 md:grid-cols-3 lg:gap-6">
      {stocked.map(({ slug, name, image, count }, index) => (
        <li key={slug} className={cn("group relative", TILES[index])}>
          <div className="aspect-4/5 overflow-hidden">
            <ProductImage
              src={
                categories.data?.find((item) => item.slug === slug)?.image ??
                image
              }
              alt=""
              className="size-full transition-transform duration-700 ease-out-soft group-hover:scale-[1.03]"
            />
          </div>
          <div className="flex items-end justify-between gap-3 p-4 lg:p-5">
            <div>
              <h3 className="text-2xl display lg:text-3xl">
                <Link
                  to="/products"
                  search={{ category: slug }}
                  className="after:absolute after:inset-0"
                >
                  {name}
                </Link>
              </h3>
              <p className="mt-1.5">{pluralize(count, "product")}</p>
            </div>
            <ArrowUpRight
              className="size-7 shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
              aria-hidden
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default CategoryComponent;
