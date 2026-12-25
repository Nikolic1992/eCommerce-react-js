import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { useState } from "react";
import CardComponent from "@/components/CardComponent";
import PageFallback from "@/components/PageFallback";
import Price from "@/components/Price";
import ProductImage from "@/components/ProductImage";
import QuantityStepper from "@/components/QuantityStepper";
import Rating from "@/components/Rating";
import SaveButton from "@/components/SaveButton";
import { ErrorPanel } from "@/components/StatePanel";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { useAddToBag } from "@/hooks/useAddToBag";
import { productQuery, useCatalogue } from "@/hooks/useCatalogue";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { parseDescription, relatedProducts } from "@/lib/catalogue";
import { formatCharge } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ApiError } from "@/services/http";
import type { Product } from "@/types";
import NotFoundPage from "./NotFoundPage";

function Gallery({ product }: { product: Product }) {
  // Some products repeat their cover among the other images.
  const images = [...new Set([product.cover, ...product.images])];
  return (
    <ul
      tabIndex={0}
      aria-label="Product photos"
      className="-mx-[clamp(1rem,3.5vw,3.5rem)] flex snap-x snap-mandatory scrollbar-none gap-2 overflow-x-auto px-[clamp(1rem,3.5vw,3.5rem)] lg:mx-0 lg:grid lg:grid-cols-2 lg:gap-4 lg:overflow-visible lg:px-0"
    >
      {images.map((src, index) => (
        <li
          key={src}
          className={cn(
            "w-[86%] shrink-0 snap-center bg-secondary sm:w-[60%] lg:w-auto",
            index === 0 && images.length % 2 === 1 && "lg:col-span-2",
          )}
        >
          <ProductImage
            src={src}
            alt={`${product.title}, photo ${index + 1} of ${images.length}`}
            priority={index === 0}
            className="aspect-3/4 w-full object-contain"
          />
        </li>
      ))}
    </ul>
  );
}

function Availability({ stock }: { stock: number }) {
  if (stock < 1) {
    return <p className="font-medium text-destructive">Out of stock</p>;
  }
  return <p>{stock < 20 ? `Only ${stock} left` : "In stock"}</p>;
}

function Purchase({ product }: { product: Product }) {
  const { addToBag, isAdding } = useAddToBag();
  const [quantity, setQuantity] = useState(1);
  const soldOut = product.stock < 1;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {!soldOut && (
        <QuantityStepper
          label="Quantity"
          value={quantity}
          max={product.stock}
          onChange={setQuantity}
        />
      )}
      <Button
        size="lg"
        className="h-12 min-w-40 flex-1"
        disabled={soldOut || isAdding}
        onClick={() => void addToBag(product, quantity)}
      >
        {soldOut ? "Out of stock" : isAdding ? "Adding…" : "Add to bag"}
      </Button>
      <SaveButton product={product} variant="outline" className="size-12" />
    </div>
  );
}

function ProductDetails({ product }: { product: Product }) {
  const { category, brand, subcategories } = product;
  const { specs, paragraphs } = parseDescription(product.description);
  const rows = [
    ...(brand ? [{ label: "Brand", value: brand.name }] : []),
    ...(subcategories[0]
      ? [{ label: "Type", value: subcategories[0].name }]
      : []),
    ...specs,
  ];

  return (
    <div className="min-w-0 space-y-7 lg:sticky lg:top-28 lg:self-start">
      <Breadcrumb>
        <BreadcrumbList className="flex-nowrap whitespace-nowrap">
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/products" search={{}}>
                All products
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/products" search={{ category: category.slug }}>
                {category.name}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="block truncate">
              {product.title}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="space-y-4">
        <h1
          className={cn(
            "display leading-[1.05]",
            product.title.length > 60
              ? "text-2xl lg:text-3xl"
              : "text-3xl lg:text-5xl",
          )}
        >
          {product.title}
        </h1>
        <div>
          <Price product={product} className="text-xl" />
          <p className="mt-1 text-sm text-muted-foreground">
            Approximate. The store price is {formatCharge(product.price)}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <Rating product={product} />
          <Availability stock={product.stock} />
        </div>
      </div>

      <Purchase key={product.id} product={product} />

      {paragraphs.length > 0 && (
        <div className="max-w-[60ch] space-y-3 leading-relaxed break-words">
          {paragraphs.map((text, index) => (
            <p key={index}>{text}</p>
          ))}
        </div>
      )}

      <dl className="border-t">
        {rows.map(({ label, value }, index) => (
          <div
            key={index}
            className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-b py-2.5"
          >
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function SingleProductPage() {
  const { productId } = useParams({ from: "/products/$productId" });
  const { data: product, error, refetch } = useQuery(productQuery(productId));
  const { data: catalogue = [] } = useCatalogue();
  useDocumentTitle(product?.title);

  if (error && !product) {
    // 400 is a malformed id, 404 one that doesn't exist.
    if (error instanceof ApiError && [400, 404].includes(error.status)) {
      return <NotFoundPage />;
    }
    return (
      <div className="wrap">
        <ErrorPanel error={error} onRetry={() => void refetch()} />
      </div>
    );
  }
  if (!product) return <PageFallback />;

  const related = relatedProducts(catalogue, product);

  return (
    <div className="wrap pt-4 pb-20 lg:pt-8">
      <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
        <div className="min-w-0">
          <Gallery key={product.id} product={product} />
        </div>
        <ProductDetails product={product} />
      </div>
      {related.length > 0 && (
        <section className="mt-20 lg:mt-28">
          <h2 className="mb-8 text-3xl display lg:text-5xl">
            More in {product.category.name}
          </h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
            {related.map((item) => (
              <li key={item.id}>
                <CardComponent product={item} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default SingleProductPage;
