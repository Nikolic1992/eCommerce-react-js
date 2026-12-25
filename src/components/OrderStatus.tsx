import type { Order } from "@/types";

function OrderStatus({ order }: { order: Order }) {
  const payment = order.isPaid
    ? "Paid (test)"
    : order.method === "cash"
      ? "Pay on delivery"
      : "Not paid";
  return (
    <p>
      {payment}, {order.isDelivered ? "delivered" : "not delivered"}
    </p>
  );
}

export default OrderStatus;
