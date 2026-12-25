import { Link } from "@tanstack/react-router";
import ConnectStorePanel from "@/components/ConnectStorePanel";
import OrderStatus from "@/components/OrderStatus";
import ProductImage from "@/components/ProductImage";
import StatePanel, { ErrorPanel } from "@/components/StatePanel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useOrders } from "@/hooks/useOrders";
import { formatDate, formatCharge, pluralize } from "@/lib/format";
import { useShop } from "@/store/ShopContext";

function OrderList() {
  const { data: orders, error, refetch } = useOrders();
  if (error && !orders) {
    return <ErrorPanel error={error} onRetry={() => void refetch()} />;
  }
  if (!orders) return <Skeleton className="h-40 w-full" />;
  if (!orders.length) {
    return (
      <StatePanel
        title="No orders yet"
        className="py-4 lg:py-6"
        action={
          <Button asChild>
            <Link to="/products" search={{}}>
              Browse products
            </Link>
          </Button>
        }
      >
        Orders you place with this store account will show up here.
      </StatePanel>
    );
  }

  return (
    <ul className="border-t">
      {orders.map((order) => (
        <li
          key={order.id}
          className="relative flex flex-wrap items-center gap-x-6 gap-y-3 border-b py-5 transition-colors hover:bg-secondary"
        >
          <div className="flex gap-1.5">
            {order.items.slice(0, 3).map(
              ({ id, product }) =>
                product && (
                  <span key={id} className="h-20 w-15 bg-secondary">
                    <ProductImage
                      src={product.cover}
                      alt=""
                      className="size-full"
                    />
                  </span>
                ),
            )}
          </div>
          <div className="min-w-40 flex-1">
            <h2 className="font-semibold">
              <Link
                to="/account/orders/$orderId"
                params={{ orderId: order.id }}
                className="after:absolute after:inset-0"
              >
                Order {order.number ?? order.id.slice(-6)}
              </Link>
            </h2>
            <p className="text-muted-foreground">
              {formatDate(order.createdAt)},{" "}
              {pluralize(order.items.length, "product")}
            </p>
            <OrderStatus order={order} />
          </div>
          <p className="text-lg font-semibold tabular-nums">
            {formatCharge(order.total)}
          </p>
        </li>
      ))}
    </ul>
  );
}

function OrdersPage() {
  useDocumentTitle("Orders");
  const { session } = useShop();
  return (
    <>
      <h1 className="mb-8 text-4xl display lg:text-6xl">Orders</h1>
      {session ? (
        <OrderList />
      ) : (
        <ConnectStorePanel reason="Your order history is kept by the shop's order system. Connect to see it." />
      )}
    </>
  );
}

export default OrdersPage;
