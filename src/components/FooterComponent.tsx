import { Link } from "@tanstack/react-router";
import { EGP_PER_AUD } from "@/lib/currency";
import { DEPARTMENTS } from "@/lib/navigation";
import Wordmark from "./Wordmark";

const linkClass = "underline-offset-4 hover:underline";

function FooterComponent() {
  return (
    <footer className="mt-auto overflow-hidden bg-bottle text-bottle-foreground">
      <div className="wrap grid gap-10 pt-14 pb-10 sm:grid-cols-2 lg:grid-cols-4 lg:pt-20">
        <p className="max-w-xs text-lg leading-snug">
          Clothes, shoes and electronics from the brands you already know.
        </p>
        <nav aria-label="Shop">
          <h2 className="mb-3 font-semibold">Shop</h2>
          <ul className="space-y-2">
            <li>
              <Link to="/products" search={{}} className={linkClass}>
                All products
              </Link>
            </li>
            {DEPARTMENTS.map(({ label, search }) => (
              <li key={label}>
                <Link to="/products" search={search} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Your account">
          <h2 className="mb-3 font-semibold">Account</h2>
          <ul className="space-y-2">
            <li>
              <Link to="/account/orders" className={linkClass}>
                Track an order
              </Link>
            </li>
            <li>
              <Link to="/account/addresses" className={linkClass}>
                Addresses
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className={linkClass}>
                Wishlist
              </Link>
            </li>
            <li>
              <Link to="/cart" className={linkClass}>
                Bag
              </Link>
            </li>
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 font-semibold">About this shop</h2>
          <p className="max-w-xs leading-relaxed">
            A portfolio project by Stevan Nikolic. Products and orders come from
            the public{" "}
            <a
              href="https://ecommerce.routemisr.com/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
            >
              Route eCommerce API
            </a>
            .
          </p>
          <p className="mt-3 max-w-xs leading-relaxed">
            Prices are converted at A$1 = EGP {EGP_PER_AUD} and are approximate.
          </p>
        </div>
      </div>
      <Wordmark className="-mb-[0.16em] text-center text-[16.4vw] leading-none text-lilac" />
    </footer>
  );
}

export default FooterComponent;
