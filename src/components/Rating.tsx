import { Star } from "lucide-react";
import { formatNumber } from "@/lib/format";
import type { Product } from "@/types";

function Rating({ product }: { product: Product }) {
  if (!product.ratingCount) {
    return <p className="text-sm text-muted-foreground">No ratings yet</p>;
  }
  return (
    <p className="flex items-center gap-1 text-sm tabular-nums">
      <Star className="size-3.5 fill-current" aria-hidden />
      <span className="sr-only">Rated </span>
      {product.rating.toFixed(1)}
      <span className="sr-only"> out of 5 from</span>
      <span className="text-muted-foreground">
        ({formatNumber(product.ratingCount)}
        <span className="sr-only"> ratings</span>)
      </span>
    </p>
  );
}

export default Rating;
