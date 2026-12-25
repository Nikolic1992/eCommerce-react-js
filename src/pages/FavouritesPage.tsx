import { Link } from "@tanstack/react-router";
import CardComponent from "@/components/CardComponent";
import CardSkeletons from "@/components/CardSkeleton";
import StatePanel, { ErrorPanel } from "@/components/StatePanel";
import { Button } from "@/components/ui/button";
import { useCatalogue } from "@/hooks/useCatalogue";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useWishlist } from "@/hooks/useWishlist";
import { useShop } from "@/store/ShopContext";

function FavouritesPage() {
  useDocumentTitle("Wishlist");
  const { ids } = useWishlist();
  const { session } = useShop();
  const { data: catalogue, error, refetch } = useCatalogue();
  const saved = catalogue?.filter((product) => ids.includes(product.id));

  if (error && !catalogue) {
    return (
      <div className="wrap">
        <ErrorPanel error={error} onRetry={() => void refetch()} />
      </div>
    );
  }
  if (!ids.length || saved?.length === 0) {
    return (
      <div className="wrap">
        <StatePanel
          as="h1"
          title="Your wishlist is empty"
          action={
            <Button asChild>
              <Link to="/products" search={{}}>
                Find something you like
              </Link>
            </Button>
          }
        >
          Tap the heart on any product to keep it here for later.
        </StatePanel>
      </div>
    );
  }

  return (
    <div className="wrap pt-10 pb-20 lg:pt-14">
      <h1 className="text-5xl display lg:text-7xl">Wishlist</h1>
      <p className="mt-3 mb-8 text-muted-foreground lg:mb-12">
        {session
          ? "Synced with your store account."
          : "Saved on this device. Connect a store account to sync it."}
      </p>
      <h2 className="sr-only">Saved products</h2>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
        {saved ? (
          saved.map((product) => (
            <li key={product.id}>
              <CardComponent product={product} />
            </li>
          ))
        ) : (
          <CardSkeletons count={Math.min(ids.length, 4)} />
        )}
      </ul>
    </div>
  );
}

export default FavouritesPage;
