import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

interface PriceProps {
  product: Pick<Product, "price" | "listPrice" | "onSale">;
  className?: string;
}

function Price({ product, className }: PriceProps) {
  if (!product.onSale) {
    return (
      <p className={cn("tabular-nums", className)}>
        {formatPrice(product.price)}
      </p>
    );
  }
  return (
    <p className={cn("flex flex-wrap gap-x-2 tabular-nums", className)}>
      <span className="font-semibold text-destructive">
        <span className="sr-only">Sale price </span>
        {formatPrice(product.price)}
      </span>
      <s className="text-muted-foreground">
        <span className="sr-only">Was </span>
        {formatPrice(product.listPrice)}
      </s>
    </p>
  );
}

export default Price;
