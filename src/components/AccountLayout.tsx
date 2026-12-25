import { Link, Outlet } from "@tanstack/react-router";
import { ACCOUNT_LINKS } from "@/lib/accountLinks";

function AccountLayout() {
  return (
    <div className="wrap grid gap-8 pt-8 pb-20 lg:grid-cols-[12rem_1fr] lg:gap-16 lg:pt-14">
      <nav aria-label="Account" className="min-w-0">
        <ul className="-mx-4 flex scrollbar-none gap-6 overflow-x-auto border-b px-4 pb-3 lg:mx-0 lg:flex-col lg:gap-3 lg:border-0 lg:px-0">
          {ACCOUNT_LINKS.map(({ to, label }) => (
            <li key={to} className="shrink-0">
              <Link
                to={to}
                activeOptions={{ exact: to === "/account" }}
                className="py-1 decoration-2 underline-offset-8 hover:underline aria-[current=page]:font-semibold aria-[current=page]:underline"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
}

export default AccountLayout;
