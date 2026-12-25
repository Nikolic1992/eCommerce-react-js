import { Link } from "@tanstack/react-router";
import StatePanel from "@/components/StatePanel";
import { Button } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

/**
 * Stripe sends shoppers here after a test payment. The URL carries no proof of
 * payment and anyone can open it, so this page doesn't claim there was one.
 */
function StripeReturnPage() {
  useDocumentTitle("Back from Stripe");
  return (
    <div className="wrap">
      <StatePanel
        as="h1"
        title="You're back from Stripe"
        action={
          <>
            <Button asChild>
              <Link to="/account/orders">Check my orders</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/products" search={{}}>
                Keep shopping
              </Link>
            </Button>
          </>
        }
      >
        If the test payment went through, the order appears in your order
        history. You'll need to reconnect your store account to see it.
      </StatePanel>
    </div>
  );
}

export default StripeReturnPage;
