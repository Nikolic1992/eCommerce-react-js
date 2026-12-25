import { Link, useParams, useSearch } from "@tanstack/react-router";
import ConnectStorePanel from "@/components/ConnectStorePanel";
import OrderStatus from "@/components/OrderStatus";
import PageFallback from "@/components/PageFallback";
import ProductImage from "@/components/ProductImage";
import StatePanel, { ErrorPanel } from "@/components/StatePanel";
import { Button } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useOrders } from "@/hooks/useOrders";
import { formatDate, formatCharge } from "@/lib/format";
import { useShop } from "@/store/ShopContext";
import type { Order } from "@/types";

function OrderDetails({ order }: { order: Order }) {
  const goods = order.items.reduce(
    (total, item) => total + item.price * item.count,
    0,
  );
  const rows = [
    { label: "Products", value: goods },
    { label: "Delivery", value: order.shipping },
    { label: "Tax", value: order.tax },
  ];
  // Whatever the lines don't explain is a coupon applied by the API.
  const discount = goods + order.shipping + order.tax - order.total;
  if (discount > 0) rows.push({ label: "Discount", value: -discount });

  return (
    <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
      <ul className="border-t">
        {order.items.map(({ id, count, price, product }) => (
          <li key={id} className="flex items-center gap-4 border-b py-4">
            <span className="h-24 w-18 shrink-0 bg-secondary">
              {product && (
                <ProductImage
                  src={product.cover}
                  alt=""
                  className="size-full"
                />
              )}
            </span>
            <div className="min-w-0 flex-1">
              {product ? (
                <Link
                  to="/products/$productId"
                  params={{ productId: product.id }}
                  className="line-clamp-2 underline-offset-4 hover:underline"
                >
                  {product.title}
                </Link>
              ) : (
                "This product is no longer listed"
              )}
              <p className="text-muted-foreground tabular-nums">
                {count} × {formatCharge(price)}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <div className="space-y-6 self-start bg-accent p-6">
        <dl className="space-y-2 tabular-nums">
          {rows.map(({ label, value }) => (
            <div key={label} className="flex justify-between">
              <dt>{label}</dt>
              <dd>{formatCharge(value)}</dd>
            </div>
          ))}
          <div className="flex justify-between border-t border-current/20 pt-2 text-lg font-semibold">
            <dt>Total</dt>
            <dd>{formatCharge(order.total)}</dd>
          </div>
        </dl>
        <div>
          <h2 className="font-semibold">Status</h2>
          <OrderStatus order={order} />
        </div>
        {order.address && (
          <div>
            <h2 className="font-semibold">Delivery address</h2>
            <p>
              {[order.address.details, order.address.city]
                .filter(Boolean)
                .join(", ")}
              <br />
              {order.address.phone}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function OrderPage() {
  const { orderId } = useParams({ from: "/protected/account/orders/$orderId" });
  const { placed } = useSearch({ from: "/protected/account/orders/$orderId" });
  const { session } = useShop();
  const { data: orders, error, refetch } = useOrders();
  useDocumentTitle(placed ? "Order placed" : "Order details");

  if (!session) {
    return (
      <ConnectStorePanel reason="Connect the store account you ordered with to see this order." />
    );
  }
  if (error && !orders) {
    return <ErrorPanel error={error} onRetry={() => void refetch()} />;
  }
  if (!orders) return <PageFallback />;

  const order = orders.find((item) => item.id === orderId);
  if (!order) {
    return (
      <StatePanel
        as="h1"
        title="We can't find that order"
        action={
          <Button asChild>
            <Link to="/account/orders">See all orders</Link>
          </Button>
        }
      >
        It may belong to a different store account.
      </StatePanel>
    );
  }

  const name = `Order ${order.number ?? order.id.slice(-6)}`;
  return (
    <>
      <h1 className="text-4xl display lg:text-6xl">
        {placed ? "Test order placed" : name}
      </h1>
      <p className="mt-4 mb-8 max-w-prose text-lg">
        {placed
          ? `${name} is saved in the shop's test system. You haven't been charged, and nothing will be delivered.`
          : `Placed on ${formatDate(order.createdAt)}`}
      </p>
      <OrderDetails order={order} />
    </>
  );
}

export default OrderPage;
