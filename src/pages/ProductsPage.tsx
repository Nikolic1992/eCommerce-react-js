import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react";
import CardComponent from "@/components/CardComponent";
import CardSkeletons from "@/components/CardSkeleton";
import DebouncedInput from "@/components/DebouncedInput";
import PaginationNav from "@/components/PaginationNav";
import ProductFilters from "@/components/ProductFilters";
import StatePanel, { ErrorPanel } from "@/components/StatePanel";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useCatalogue } from "@/hooks/useCatalogue";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import {
  filterProducts,
  paginate,
  parseBrands,
  PRODUCTS_PER_PAGE,
  sortProducts,
} from "@/lib/catalogue";
import { formatAud, pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SORT_OPTIONS } from "@/schemas/search";
import type { Product, ProductSearch, SortKey } from "@/types";

const GRID = "grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 xl:gap-x-6";
const VIEWS = [
  { value: "grid", label: "Grid view", Icon: LayoutGrid },
  { value: "list", label: "List view", Icon: List },
] as const;

function getTitle(products: Product[], { category, sale }: ProductSearch) {
  const name = products.find((product) => product.category.slug === category)
    ?.category.name;
  if (sale) return name ? `${name} on sale` : "Sale";
  return name ?? "All products";
}

/** One removable chip per active filter. */
function getChips(products: Product[], search: ProductSearch) {
  const chips: { label: string; change: Partial<ProductSearch> }[] = [];
  const { q, min, max, sale } = search;
  if (q) chips.push({ label: `“${q}”`, change: { q: undefined } });
  if (sale) chips.push({ label: "On sale", change: { sale: undefined } });
  if (min !== undefined) {
    chips.push({
      label: `From ${formatAud(min)}`,
      change: { min: undefined },
    });
  }
  if (max !== undefined) {
    chips.push({
      label: `Up to ${formatAud(max)}`,
      change: { max: undefined },
    });
  }
  const brands = parseBrands(search.brand);
  for (const slug of brands) {
    const name = products.find((product) => product.brand?.slug === slug)?.brand
      ?.name;
    const rest = brands.filter((brand) => brand !== slug).join(",");
    chips.push({
      label: name ?? slug,
      change: { brand: rest || undefined },
    });
  }
  return chips;
}

function ProductsPage() {
  const search = useSearch({ from: "/products" });
  const navigate = useNavigate({ from: "/products" });
  const { data: products = [], error, isPending, refetch } = useCatalogue();

  const matches = sortProducts(filterProducts(products, search), search.sort);
  const { items, page, pageCount } = paginate(
    matches,
    search.page,
    PRODUCTS_PER_PAGE,
  );
  const title = getTitle(products, search);
  const chips = getChips(products, search);
  useDocumentTitle(title);

  const update = (change: Partial<ProductSearch>) =>
    void navigate({
      search: (current) => ({ ...current, page: 1, ...change }),
      replace: true,
      resetScroll: false,
    });

  if (error && !products.length) {
    return (
      <div className="wrap">
        <ErrorPanel error={error} onRetry={() => void refetch()} />
      </div>
    );
  }

  return (
    <div className="wrap pt-10 pb-20 lg:pt-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6 lg:mb-12">
        <div>
          <h1 className="text-5xl display lg:text-7xl">{title}</h1>
          <p className="mt-3 text-muted-foreground" role="status">
            {isPending ? "Loading…" : pluralize(matches.length, "product")}
          </p>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
            aria-hidden
          />
          <DebouncedInput
            type="search"
            aria-label="Search in this list"
            placeholder="Search in this list"
            className="pl-10"
            value={search.q ?? ""}
            onCommit={(q) => update({ q: q || undefined })}
          />
        </div>
      </div>

      <div className="lg:grid lg:grid-cols-[15rem_1fr] lg:gap-10 xl:gap-14">
        <aside aria-label="Filters" className="hidden lg:block">
          <h2 className="sr-only">Filters</h2>
          <ProductFilters products={products} search={search} />
        </aside>

        <div>
          <h2 className="sr-only">Results</h2>
          <div className="mb-6 flex items-center gap-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden">
                  <SlidersHorizontal aria-hidden />
                  Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[88%] gap-0">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                  <SheetDescription className="sr-only">
                    Results update as you choose
                  </SheetDescription>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto px-4">
                  <ProductFilters products={products} search={search} />
                </div>
                <SheetFooter>
                  <SheetClose asChild>
                    <Button size="lg">
                      {isPending
                        ? "Loading…"
                        : `Show ${pluralize(matches.length, "product")}`}
                    </Button>
                  </SheetClose>
                </SheetFooter>
              </SheetContent>
            </Sheet>

            <Select
              value={search.sort}
              onValueChange={(value) => update({ sort: value as SortKey })}
            >
              <SelectTrigger
                aria-label="Sort by"
                className="ml-auto h-11! w-44 rounded-full border-input px-4 text-[0.9375rem] shadow-none sm:w-52"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" align="end">
                {Object.entries(SORT_OPTIONS).map(([value, label]) => (
                  <SelectItem key={value} value={value} className="py-2">
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="hidden sm:flex" role="group" aria-label="Layout">
              {VIEWS.map(({ value, label, Icon }) => (
                <Button
                  key={value}
                  variant="ghost"
                  size="icon"
                  aria-label={label}
                  aria-pressed={search.view === value}
                  className="aria-pressed:bg-lilac"
                  onClick={() => update({ view: value, page })}
                >
                  <Icon className="size-5" aria-hidden />
                </Button>
              ))}
            </div>
          </div>

          {chips.length > 0 && (
            <ul className="mb-6 flex flex-wrap items-center gap-2">
              {chips.map(({ label, change }) => (
                <li key={label}>
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-label={`Remove filter ${label}`}
                    onClick={() => update(change)}
                  >
                    {label}
                    <X className="size-3.5" aria-hidden />
                  </Button>
                </li>
              ))}
              <li>
                <Button asChild variant="link" size="inline" className="ml-2">
                  <Link
                    to="/products"
                    search={{ category: search.category }}
                    resetScroll={false}
                  >
                    Clear all
                  </Link>
                </Button>
              </li>
            </ul>
          )}

          {!isPending && !matches.length ? (
            <StatePanel
              title="Nothing matches those filters"
              className="py-8 lg:py-10"
              action={
                <Button asChild>
                  <Link to="/products" search={{}}>
                    Show all products
                  </Link>
                </Button>
              }
            >
              Try removing a filter, or search for a brand such as Adidas.
            </StatePanel>
          ) : (
            <ul
              className={cn(search.view === "grid" && GRID)}
              aria-busy={isPending}
            >
              {isPending ? (
                <CardSkeletons count={6} view={search.view} />
              ) : (
                items.map((product, index) => (
                  <li key={product.id}>
                    <CardComponent
                      product={product}
                      view={search.view}
                      priority={index < 3}
                    />
                  </li>
                ))
              )}
            </ul>
          )}
          <PaginationNav page={page} pageCount={pageCount} />
        </div>
      </div>
    </div>
  );
}

export default ProductsPage;
