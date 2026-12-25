import { Link } from "@tanstack/react-router";
import PageFallback from "@/components/PageFallback";
import Price from "@/components/Price";
import ProductImage from "@/components/ProductImage";
import QuantityStepper from "@/components/QuantityStepper";
import StatePanel, { ErrorPanel } from "@/components/StatePanel";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useBag } from "@/hooks/useBag";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { formatPrice, pluralize } from "@/lib/format";
import type { BagLine } from "@/types";

interface LineProps {
  line: BagLine;
  onSetCount: (id: string, count: number) => Promise<boolean>;
}

function CartLine({ line: { product, count }, onSetCount }: LineProps) {
  async function remove() {
    if (await onSetCount(product.id, 0)) {
      toast.success("Removed from bag", {
        description: product.title,
        action: {
          label: "Undo",
          onClick: () => void onSetCount(product.id, count),
        },
      });
    }
  }

  return (
    <li className="grid grid-cols-[6rem_1fr] gap-4 border-b py-5 sm:grid-cols-[8rem_1fr] sm:gap-6">
      <Link
        to="/products/$productId"
        params={{ productId: product.id }}
        tabIndex={-1}
        aria-hidden
        className="bg-secondary"
      >
        <ProductImage
          src={product.cover}
          alt=""
          className="aspect-3/4 w-full"
        />
      </Link>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1">
          <h2 className="max-w-md min-w-0 text-lg leading-snug font-medium">
            <Link
              to="/products/$productId"
              params={{ productId: product.id }}
              className="line-clamp-2 underline-offset-4 hover:underline"
            >
              {product.title}
            </Link>
          </h2>
          <p className="text-lg font-semibold tabular-nums">
            {formatPrice(product.price * count)}
          </p>
        </div>
        <Price product={product} className="text-sm text-muted-foreground" />
        <div className="mt-auto flex items-center gap-5">
          <QuantityStepper
            label={`Quantity of ${product.title}`}
            value={count}
            max={product.stock}
            onChange={(next) => void onSetCount(product.id, next)}
          />
          <Button
            variant="link"
            size="inline"
            aria-label={`Remove ${product.title}`}
            onClick={() => void remove()}
          >
            Remove
          </Button>
        </div>
      </div>
    </li>
  );
}

function CartPage() {
  useDocumentTitle("Bag");
  const bag = useBag();

  if (bag.isPending) return <PageFallback />;
  if (bag.error && !bag.lines.length) {
    return (
      <div className="wrap">
        <ErrorPanel error={bag.error} onRetry={() => void bag.refetch()} />
      </div>
    );
  }
  if (!bag.lines.length) {
    return (
      <div className="wrap">
        <StatePanel
          as="h1"
          title="Your bag is empty"
          action={
            <>
              <Button asChild>
                <Link to="/products" search={{}}>
                  Start shopping
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/products" search={{ sale: true }}>
                  See the sale
                </Link>
              </Button>
            </>
          }
        >
          Products you add will wait here, even if you close the browser.
        </StatePanel>
      </div>
    );
  }

  const savings = bag.listSubtotal - bag.subtotal;
  return (
    <div className="wrap pt-10 pb-20 lg:pt-14">
      <h1 className="text-5xl display lg:text-7xl">Bag</h1>
      <p className="mt-3 text-muted-foreground" role="status">
        {pluralize(bag.itemCount, "item")}
      </p>
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.7fr_1fr] lg:gap-16">
        <ul className="border-t">
          {bag.lines.map((line) => (
            <CartLine
              key={line.product.id}
              line={line}
              onSetCount={bag.setCount}
            />
          ))}
        </ul>
        <section
          aria-labelledby="bag-total"
          className="bg-accent p-6 lg:sticky lg:top-28 lg:self-start lg:p-8"
        >
          <h2 id="bag-total" className="text-2xl display">
            Total
          </h2>
          <dl className="mt-5 space-y-2 tabular-nums">
            {savings > 0 && (
              <>
                <div className="flex justify-between">
                  <dt>Full price</dt>
                  <dd>{formatPrice(bag.listSubtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Sale savings</dt>
                  <dd>−{formatPrice(savings)}</dd>
                </div>
              </>
            )}
            <div className="flex justify-between text-lg font-semibold">
              <dt>Subtotal</dt>
              <dd>{formatPrice(bag.subtotal)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-sm">
            Prices in dollars are approximate. Checkout charges in Egyptian
            pounds (EGP) and adds delivery and tax.
          </p>
          <Button asChild size="lg" className="mt-6 w-full">
            <Link to="/checkout">Go to checkout</Link>
          </Button>
        </section>
      </div>
    </div>
  );
}

export default CartPage;
