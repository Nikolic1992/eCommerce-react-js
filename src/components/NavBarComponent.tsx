import { Link } from "@tanstack/react-router";
import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { lazy, Suspense, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useBag } from "@/hooks/useBag";
import { useWishlist } from "@/hooks/useWishlist";
import { pluralize } from "@/lib/format";
import { DEPARTMENTS } from "@/lib/navigation";
import AccountMenu from "./AccountMenu";
import Wordmark from "./Wordmark";

const loadSearch = () => import("./SearchDialog");
const SearchDialog = lazy(loadSearch);

function CountBadge({ count }: { count: number }) {
  if (!count) return null;
  return (
    <span
      aria-hidden
      className="absolute top-0.5 right-0 grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full bg-tomato px-1 text-[0.6875rem] font-bold tabular-nums"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

function IconLink(props: {
  to: "/cart" | "/wishlist";
  label: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <Button asChild variant="ghost" size="icon" className="relative">
      <Link
        to={props.to}
        aria-label={`${props.label}, ${pluralize(props.count, "item")}`}
      >
        {props.children}
        <CountBadge count={props.count} />
      </Link>
    </Button>
  );
}

function MobileMenu() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="-ml-3 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="size-5" aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-full bg-lilac p-2 sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="text-base">Menu</SheetTitle>
          <SheetDescription className="sr-only">
            Shop departments and your account
          </SheetDescription>
        </SheetHeader>
        <nav aria-label="Mobile" className="flex flex-col px-4">
          {DEPARTMENTS.map(({ label, search }) => (
            <SheetClose asChild key={label}>
              <Link
                to="/products"
                search={search}
                className="py-2.5 text-4xl display"
              >
                {label}
              </Link>
            </SheetClose>
          ))}
        </nav>
        <div className="mt-auto flex gap-6 p-4 text-base underline underline-offset-4">
          <SheetClose asChild>
            <Link to="/account">Account</Link>
          </SheetClose>
          <SheetClose asChild>
            <Link to="/account/orders">Orders</Link>
          </SheetClose>
          <SheetClose asChild>
            <Link to="/wishlist">Wishlist</Link>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function NavBarComponent() {
  const { itemCount } = useBag();
  const { ids } = useWishlist();
  const searchButton = useRef<HTMLButtonElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="wrap grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-4 lg:h-[4.5rem]">
        <div className="flex items-center">
          <MobileMenu />
          <nav aria-label="Departments" className="hidden gap-7 lg:flex">
            {DEPARTMENTS.map(({ label, search }) => (
              <Link
                key={label}
                to="/products"
                search={search}
                activeOptions={{ exact: true, includeSearch: true }}
                className="decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <Link to="/" aria-label="Shopfinity home">
          <Wordmark className="text-xl sm:text-2xl lg:text-[1.75rem]" />
        </Link>

        <div className="-mr-3 flex items-center justify-end">
          <Button
            variant="ghost"
            size="icon"
            ref={searchButton}
            aria-label="Search products"
            onPointerEnter={() => void loadSearch()}
            onFocus={() => void loadSearch()}
            onClick={() => setSearchOpen(true)}
          >
            <Search className="size-5" aria-hidden />
          </Button>
          <div className="hidden sm:block">
            <AccountMenu />
          </div>
          <div className="hidden sm:block">
            <IconLink to="/wishlist" label="Wishlist" count={ids.length}>
              <Heart className="size-5" aria-hidden />
            </IconLink>
          </div>
          <IconLink to="/cart" label="Bag" count={itemCount}>
            <ShoppingBag className="size-5" aria-hidden />
          </IconLink>
        </div>
      </div>
      {searchOpen && (
        <Suspense>
          <SearchDialog
            triggerRef={searchButton}
            onClose={() => setSearchOpen(false)}
          />
        </Suspense>
      )}
    </header>
  );
}

export default NavBarComponent;
