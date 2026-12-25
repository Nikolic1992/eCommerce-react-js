import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/hooks/useWishlist";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

interface SaveButtonProps {
  product: Product;
  variant?: "ghost" | "outline";
  className?: string;
}

function SaveButton({
  product,
  variant = "ghost",
  className,
}: SaveButtonProps) {
  const { ids, toggle } = useWishlist();
  const saved = ids.includes(product.id);

  return (
    <Button
      variant={variant}
      size="icon"
      aria-pressed={saved}
      aria-label={`Save ${product.title}`}
      onClick={() => toggle(product)}
      className={className}
    >
      <Heart
        className={cn("size-5", saved && "fill-tomato text-tomato")}
        aria-hidden
      />
    </Button>
  );
}

export default SaveButton;
