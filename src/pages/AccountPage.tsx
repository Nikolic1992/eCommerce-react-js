import { Link } from "@tanstack/react-router";
import ConnectStorePanel from "@/components/ConnectStorePanel";
import { Button } from "@/components/ui/button";
import { useBag } from "@/hooks/useBag";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useOrders } from "@/hooks/useOrders";
import { useWishlist } from "@/hooks/useWishlist";
import { formatNumber } from "@/lib/format";
import { useAuthState } from "@/store/AuthContext";
import { useShop } from "@/store/ShopContext";

function AccountPage() {
  useDocumentTitle("Your account");
  const auth = useAuthState();
  const { session, disconnect } = useShop();
  const { itemCount } = useBag();
  const { ids } = useWishlist();
  const orders = useOrders();
  if (auth.status !== "signed-in") return null;

  const stats = [
    { to: "/cart", label: "In your bag", value: itemCount },
    { to: "/wishlist", label: "On your wishlist", value: ids.length },
    ...(orders.data
      ? [
          {
            to: "/account/orders",
            label: "Orders",
            value: orders.data.length,
          } as const,
        ]
      : []),
  ] as const;

  return (
    <div className="space-y-14">
      <div>
        <h1 className="text-4xl display break-words lg:text-6xl">
          {auth.user.name}
        </h1>
        {auth.user.email && (
          <p className="mt-3 break-words text-muted-foreground">
            {auth.user.email}
          </p>
        )}
        <Button
          className="mt-6"
          variant="outline"
          onClick={() => void auth.signOut()}
        >
          Sign out
        </Button>
      </div>

      <ul className="grid gap-px sm:grid-cols-3">
        {stats.map(({ to, label, value }) => (
          <li key={to}>
            <Link
              to={to}
              className="block bg-lilac p-5 transition-colors hover:bg-accent"
            >
              <span className="block text-5xl display tabular-nums">
                {formatNumber(value)}
              </span>
              <span className="mt-2 block">{label}</span>
            </Link>
          </li>
        ))}
      </ul>

      {session ? (
        <section>
          <h2 className="text-2xl display">Store account</h2>
          <p className="mt-3 mb-5">
            Connected as {session.name}. Your bag and wishlist are in sync.
          </p>
          <Button variant="outline" onClick={disconnect}>
            Disconnect
          </Button>
        </section>
      ) : (
        <ConnectStorePanel reason="Connect to see your orders and addresses, and to sync your bag and wishlist between devices." />
      )}
    </div>
  );
}

export default AccountPage;
