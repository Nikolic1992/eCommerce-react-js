import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import CardComponent from "@/components/CardComponent";
import CardSkeletons from "@/components/CardSkeleton";
import CategoryComponent from "@/components/CategoryComponent";
import HeroComponent from "@/components/HeroComponent";
import NewsletterForm from "@/components/NewsletterForm";
import { ErrorPanel } from "@/components/StatePanel";
import { Button } from "@/components/ui/button";
import { useCatalogue } from "@/hooks/useCatalogue";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import {
  brandFacets,
  mixCategories,
  sortProducts,
  uniqueByTitle,
} from "@/lib/catalogue";
import { cn } from "@/lib/utils";
import type { Product, SortKey } from "@/types";

function SectionHeading({ title, sort }: { title: string; sort: SortKey }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 lg:mb-10">
      <h2 className="text-4xl display lg:text-6xl">{title}</h2>
      <Button asChild variant="link" size="inline">
        <Link to="/products" search={{ sort }}>
          See all
        </Link>
      </Button>
    </div>
  );
}

function Section({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("wrap py-14 lg:py-24", className)}>
      {children}
    </section>
  );
}

function NewArrivals({ products }: { products: Product[] }) {
  return (
    <Section>
      <SectionHeading title="New arrivals" sort="newest" />
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 lg:gap-x-6">
        {products.map((product, index) => (
          <li
            key={product.id}
            className={cn(index === 0 && "col-span-2 md:row-span-2")}
          >
            <CardComponent product={product} feature={index === 0} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function BestSellers({ products }: { products: Product[] }) {
  return (
    <section className="py-14 lg:py-24">
      <div className="wrap">
        <SectionHeading title="Best sellers" sort="popular" />
      </div>
      <ul
        tabIndex={0}
        aria-label="Best sellers, scrollable"
        className="flex snap-x scroll-px-[clamp(1rem,3.5vw,3.5rem)] scrollbar-none gap-4 overflow-x-auto px-[clamp(1rem,3.5vw,3.5rem)] pb-1 lg:gap-6"
      >
        {products.map((product) => (
          <li
            key={product.id}
            className="w-[62vw] max-w-72 shrink-0 snap-start sm:w-64 lg:w-72"
          >
            <CardComponent product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function SaleBanner({
  products,
  exclude,
}: {
  products: Product[];
  exclude: Set<string>;
}) {
  const sale = products
    .filter((product) => product.onSale)
    .sort((a, b) => a.price / a.listPrice - b.price / b.listPrice);
  const best = sale[0];
  if (!best) return null;
  const percent = Math.round((1 - best.price / best.listPrice) * 100);

  return (
    <section className="bg-tomato">
      <div className="wrap grid items-center gap-10 py-14 lg:grid-cols-[1.1fr_1fr] lg:py-20">
        <div>
          <h2 className="text-5xl display sm:text-6xl lg:text-8xl">
            Up to {percent}% off
          </h2>
          <p className="mt-5 max-w-md text-lg leading-snug lg:text-xl">
            {sale.length} products are marked down right now, from knitwear to
            curved monitors.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link to="/products" search={{ sale: true }}>
              Shop the sale
            </Link>
          </Button>
        </div>
        <ul className="grid grid-cols-2 gap-4 lg:gap-6">
          {mixCategories(uniqueByTitle(sale))
            .filter((product) => !exclude.has(product.id))
            .slice(0, 2)
            .map((product, index) => (
              <li
                key={product.id}
                className={cn("bg-white p-3", index === 1 && "mt-10 -mb-10")}
              >
                <CardComponent product={product} />
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
}

function BrandIndex({ products }: { products: Product[] }) {
  return (
    <Section>
      <h2 className="sr-only">Brands</h2>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 lg:gap-x-9">
        {brandFacets(products, {}).map(({ slug, name, count }) => (
          <li key={slug}>
            <Link
              to="/products"
              search={{ brand: slug }}
              className="inline-flex items-start text-[clamp(1.9rem,5.2vw,5rem)] display leading-[1.15] transition-colors hover:bg-lilac"
            >
              {name}
              <span className="mt-[0.35em] ml-1 text-sm font-medium tracking-normal lg:text-base">
                {count}
                <span className="sr-only"> products</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function HomePage() {
  useDocumentTitle();
  const { data: products, error, refetch } = useCatalogue();

  let content: ReactNode;
  if (products) {
    const distinct = (sort: SortKey) =>
      mixCategories(uniqueByTitle(sortProducts(products, sort)));
    const arrivals = distinct("newest").slice(0, 5);
    const shown = new Set(arrivals.map((product) => product.id));
    const bestSellers = distinct("popular")
      .filter((product) => !shown.has(product.id))
      .slice(0, 10);

    content = (
      <>
        <NewArrivals products={arrivals} />
        <Section className="pt-0 lg:pt-0">
          <h2 className="mb-7 text-4xl display lg:mb-10 lg:text-6xl">
            Departments
          </h2>
          <CategoryComponent products={products} />
        </Section>
        <SaleBanner products={products} exclude={shown} />
        <BestSellers products={bestSellers} />
        <BrandIndex products={products} />
      </>
    );
  } else if (error) {
    content = (
      <div className="wrap">
        <ErrorPanel error={error} onRetry={() => void refetch()} />
      </div>
    );
  } else {
    content = (
      <Section>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-6">
          <CardSkeletons count={8} />
        </div>
      </Section>
    );
  }

  return (
    <>
      <HeroComponent />
      {content}
      <section className="bg-accent">
        <div className="wrap grid gap-8 py-14 lg:grid-cols-2 lg:items-end lg:py-20">
          <div>
            <h2 className="text-4xl display lg:text-6xl">
              Hear about new stock first
            </h2>
            <p className="mt-4 max-w-md text-lg leading-snug">
              One email when something new lands. Nothing else.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}

export default HomePage;
