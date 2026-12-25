import { Link, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState, type RefObject, type SyntheticEvent } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCatalogue } from "@/hooks/useCatalogue";
import { useDebouncedCallback } from "@/hooks/useDebouncedCallback";
import { filterProducts, sortProducts } from "@/lib/catalogue";
import { pluralize } from "@/lib/format";
import Price from "./Price";
import ProductImage from "./ProductImage";

const PREVIEW_COUNT = 5;

interface SearchDialogProps {
  onClose: () => void;
  /** Gets focus back when the dialog closes. */
  triggerRef: RefObject<HTMLButtonElement | null>;
}

function SearchDialog({ onClose, triggerRef }: SearchDialogProps) {
  const navigate = useNavigate();
  const { data: products = [], isPending } = useCatalogue();
  const [query, setQuery] = useState("");
  const updateQuery = useDebouncedCallback(setQuery, 200);

  const results = query.trim()
    ? sortProducts(filterProducts(products, { q: query }), "popular")
    : [];

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const typed = new FormData(event.currentTarget).get("q");
    const q = typeof typed === "string" ? typed.trim() : "";
    onClose();
    void navigate({ to: "/products", search: q ? { q } : {} });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        onCloseAutoFocus={() => triggerRef.current?.focus()}
        className="top-0 max-w-full translate-y-0 gap-0 rounded-none border-0 p-0 sm:top-20 sm:max-w-2xl"
      >
        <DialogTitle className="sr-only">Search products</DialogTitle>
        <DialogDescription className="sr-only">
          Results appear as you type. Press Enter to see all of them.
        </DialogDescription>
        <form
          role="search"
          onSubmit={handleSubmit}
          className="flex items-center gap-3 border-b py-2 pr-14 pl-5"
        >
          <Search className="size-5 shrink-0" aria-hidden />
          <input
            name="q"
            type="search"
            autoComplete="off"
            aria-label="Search products"
            placeholder="Search by product, brand or department"
            onChange={(event) => updateQuery(event.target.value)}
            className="h-14 w-full min-w-0 text-lg outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          />
        </form>

        <div className="max-h-[70svh] overflow-y-auto" aria-live="polite">
          {query.trim() && (
            <p className="px-5 pt-4 pb-1 text-sm text-muted-foreground">
              {isPending
                ? "Loading the catalogue…"
                : results.length
                  ? pluralize(results.length, "match", "matches")
                  : `Nothing matches “${query.trim()}”. Try a brand or a product type.`}
            </p>
          )}
          <ul className="pb-2">
            {results.slice(0, PREVIEW_COUNT).map((product) => (
              <li key={product.id}>
                <Link
                  to="/products/$productId"
                  params={{ productId: product.id }}
                  onClick={onClose}
                  className="flex items-center gap-4 px-5 py-2.5 -outline-offset-2 hover:bg-secondary"
                >
                  <span className="relative h-16 w-12 shrink-0 bg-secondary">
                    <ProductImage
                      src={product.cover}
                      alt=""
                      className="size-full"
                    />
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    {product.title}
                  </span>
                  <Price
                    product={product}
                    className="shrink-0 justify-end text-sm"
                  />
                </Link>
              </li>
            ))}
          </ul>
          {results.length > PREVIEW_COUNT && (
            <Link
              to="/products"
              search={{ q: query.trim() }}
              onClick={onClose}
              className="block border-t px-5 py-4 font-medium underline-offset-4 hover:underline"
            >
              See all {results.length} matches
            </Link>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default SearchDialog;
