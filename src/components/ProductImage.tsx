import { useState } from "react";
import { cn } from "@/lib/utils";

interface ProductImageProps {
  src: string;
  alt: string;
  /** Load immediately, for images visible when the page opens. */
  priority?: boolean;
  className?: string;
}

/** Product photo that blends its white studio backdrop into the tile behind it. */
function ProductImage({ src, alt, priority, className }: ProductImageProps) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );

  if (status === "failed") {
    return (
      <span
        className={cn(
          "grid place-items-center p-3 text-center text-sm text-muted-foreground",
          className,
        )}
      >
        Photo unavailable
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      width={660}
      height={900}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onLoad={() => setStatus("ready")}
      onError={() => setStatus("failed")}
      className={cn(
        "object-cover mix-blend-multiply transition-opacity duration-500",
        status === "loading" && "opacity-0",
        className,
      )}
    />
  );
}

export default ProductImage;
