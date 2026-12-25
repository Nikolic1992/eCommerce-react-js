import { useNavigate } from "@tanstack/react-router";
import { useId, type ReactNode } from "react";
import DebouncedInput from "@/components/DebouncedInput";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { brandFacets, categoryFacets, parseBrands } from "@/lib/catalogue";
import type { Product, ProductSearch } from "@/types";

interface ProductFiltersProps {
  products: Product[];
  search: ProductSearch;
}

const ALL = "all";

function Option(props: {
  label: string;
  count?: number;
  children: (id: string) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="flex min-h-9 items-center gap-3">
      {props.children(id)}
      <Label
        htmlFor={id}
        className="flex-1 cursor-pointer text-[0.9375rem] leading-tight font-normal"
      >
        {props.label}
        {props.count !== undefined && (
          <span className="text-muted-foreground tabular-nums">
            ({props.count})
          </span>
        )}
      </Label>
    </div>
  );
}

function ProductFilters({ products, search }: ProductFiltersProps) {
  const navigate = useNavigate({ from: "/products" });
  const brands = parseBrands(search.brand);

  /** Any filter change goes back to page one. */
  const update = (change: Partial<ProductSearch>) =>
    void navigate({
      search: (current) => ({ ...current, ...change, page: 1 }),
      replace: true,
      resetScroll: false,
    });
  function updatePrice(key: "min" | "max", value: string) {
    const amount = Number.parseInt(value, 10);
    update({ [key]: amount >= 0 ? amount : undefined });
  }

  function toggleBrand(slug: string, checked: boolean) {
    const next = checked
      ? [...brands, slug]
      : brands.filter((brand) => brand !== slug);
    update({ brand: next.join(",") || undefined });
  }

  const categories = categoryFacets(products, search);
  const brandOptions = brandFacets(products, search);

  return (
    <div>
      <div className="border-b pb-4">
        <Option label="On sale only">
          {(id) => (
            <Checkbox
              id={id}
              checked={!!search.sale}
              onCheckedChange={(checked) =>
                update({ sale: checked === true || undefined })
              }
            />
          )}
        </Option>
      </div>
      <Accordion type="multiple" defaultValue={["category", "price", "brand"]}>
        <AccordionItem value="category">
          <AccordionTrigger className="text-base font-semibold">
            Department
          </AccordionTrigger>
          <AccordionContent>
            <RadioGroup
              aria-label="Department"
              className="gap-0"
              value={search.category ?? ALL}
              onValueChange={(value) =>
                update({
                  category: value === ALL ? undefined : value,
                  brand: undefined,
                })
              }
            >
              <Option label="All departments">
                {(id) => <RadioGroupItem id={id} value={ALL} />}
              </Option>
              {categories.map(({ slug, name, count }) => (
                <Option key={slug} label={name} count={count}>
                  {(id) => <RadioGroupItem id={id} value={slug} />}
                </Option>
              ))}
            </RadioGroup>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="price">
          <AccordionTrigger className="text-base font-semibold">
            Price (A$)
          </AccordionTrigger>
          <AccordionContent>
            <div className="flex items-center gap-2 p-1">
              {(["min", "max"] as const).map((key) => (
                <DebouncedInput
                  key={key}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  className="h-11"
                  aria-label={key === "min" ? "Lowest price" : "Highest price"}
                  placeholder={key === "min" ? "From" : "To"}
                  value={search[key]?.toString() ?? ""}
                  onCommit={(value) => updatePrice(key, value)}
                />
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="brand">
          <AccordionTrigger className="text-base font-semibold">
            Brand
          </AccordionTrigger>
          <AccordionContent>
            {brandOptions.map(({ slug, name, count }) => (
              <Option key={slug} label={name} count={count}>
                {(id) => (
                  <Checkbox
                    id={id}
                    checked={brands.includes(slug)}
                    onCheckedChange={(checked) =>
                      toggleBrand(slug, checked === true)
                    }
                  />
                )}
              </Option>
            ))}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

export default ProductFilters;
