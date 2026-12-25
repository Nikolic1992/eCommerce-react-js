import { Link } from "@tanstack/react-router";
import StatePanel from "@/components/StatePanel";
import { Button } from "@/components/ui/button";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

function NotFoundPage() {
  useDocumentTitle("Page not found");
  return (
    <div className="wrap">
      <StatePanel
        as="h1"
        title="There's nothing at this address"
        action={
          <Button asChild>
            <Link to="/products" search={{}}>
              Browse all products
            </Link>
          </Button>
        }
      >
        The link may be old, or the product may have been taken off sale.
      </StatePanel>
    </div>
  );
}

export default NotFoundPage;
