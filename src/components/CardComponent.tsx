import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAddToBag } from "@/hooks/useAddToBag";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";
import Price from "./Price";
import ProductImage from "./ProductImage";
import Rating from "./Rating";
import SaveButton from "./SaveButton";

interface CardProps {
  product: Product;
  view?: "grid" | "list";
  /** Fills its grid cell, for the oversized tile in editorial layouts. */
  feature?: boolean;
  priority?: boolean;
}

function SaleTag({ product }: { product: Product }) {
  if (!product.onSale) return null;
  const percent = Math.round((1 - product.price / product.listPrice) * 100);
  if (percent < 1) return null;
  return (
    <span className="absolute top-3 left-3 bg-tomato px-2 py-0.5 text-sm font-semibold">
      −{percent}%
    </span>
  );
}

function CardComponent({
  product,
  view = "grid",
  feature = false,
  priority,
}: CardProps) {
  const { addToBag } = useAddToBag();
  const { title, cover, images, brand, stock } = product;
  const isList = view === "list";
  // The first extra photo usually repeats the cover.
  const alternate = images[1];

  return (
    <article
      className={cn(
        "group relative flex",
        isList ? "gap-4 border-b py-4 sm:gap-6" : "h-full flex-col",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-secondary",
          isList ? "aspect-3/4 w-24 shrink-0 sm:w-32" : "aspect-3/4 w-full",
          feature && "md:aspect-auto md:min-h-0 md:flex-1",
        )}
      >
        <ProductImage
          src={cover}
          alt=""
          priority={priority}
          className="absolute inset-0 size-full"
        />
        {alternate && !isList && (
          <div className="absolute inset-0 hidden bg-secondary opacity-0 transition-opacity duration-300 group-hover:opacity-100 [@media(hover:hover)]:block">
            <ProductImage
              src={alternate}
              alt=""
              className="absolute inset-0 size-full"
            />
          </div>
        )}
        {!isList && <SaleTag product={product} />}
      </div>

      <div
        className={cn(
          "flex min-w-0 gap-3",
          isList ? "flex-1 items-center" : "items-start pt-3",
        )}
      >
        <div className="min-w-0 flex-1 space-y-1">
          <h3
            className={cn(
              "leading-snug font-medium",
              isList || feature ? "text-lg" : "text-[0.9375rem]",
            )}
          >
            <Link
              to="/products/$productId"
              params={{ productId: product.id }}
              className="line-clamp-2 underline-offset-4 group-hover:underline after:absolute after:inset-0"
            >
              {title}
            </Link>
          </h3>
          {brand && (
            <p className="text-sm text-muted-foreground">{brand.name}</p>
          )}
          <Price product={product} className="text-[0.9375rem]" />
          {isList && <Rating product={product} />}
        </div>
        <div
          className={cn(
            "relative z-10 -mr-2 flex",
            isList ? "flex-row" : "-mt-2 flex-col",
          )}
        >
          <SaveButton product={product} />
          <Button
            variant="ghost"
            size="icon"
            disabled={stock < 1}
            aria-label={`Add ${title} to bag`}
            onClick={() => void addToBag(product)}
          >
            <Plus className="size-5" aria-hidden />
          </Button>
        </div>
      </div>
    </article>
  );
}

export default CardComponent;
