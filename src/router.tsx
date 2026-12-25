import {
  createRootRoute,
  createRoute,
  createRouter,
  lazyRouteComponent,
  redirect,
  stripSearchParams,
} from "@tanstack/react-router";
import { z } from "zod";
import AppLayout from "@/AppLayout";
import PageFallback from "@/components/PageFallback";
import RouteError from "@/components/RouteError";
import { catalogueQuery, productQuery } from "@/hooks/useCatalogue";
import { queryClient } from "@/lib/queryClient";
import HomePage from "@/pages/HomePage";
import NotFoundPage from "@/pages/NotFoundPage";
import {
  authSearchSchema,
  productSearchDefaults,
  productSearchSchema,
} from "@/schemas/search";

const rootRoute = createRootRoute({
  // Started, not awaited: pages show skeletons instead of blocking navigation.
  loader: () => void queryClient.prefetchQuery(catalogueQuery),
  component: AppLayout,
  notFoundComponent: NotFoundPage,
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const productsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/products",
  validateSearch: productSearchSchema,
  search: { middlewares: [stripSearchParams(productSearchDefaults)] },
  component: lazyRouteComponent(() => import("@/pages/ProductsPage")),
});

const productRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/products/$productId",
  loader: ({ params }) =>
    void queryClient.prefetchQuery(productQuery(params.productId)),
  component: lazyRouteComponent(() => import("@/pages/SingleProductPage")),
});

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/cart",
  component: lazyRouteComponent(() => import("@/pages/CartPage")),
});

const wishlistRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/wishlist",
  component: lazyRouteComponent(() => import("@/pages/FavouritesPage")),
});

/** Fixed by the Route API as the page Stripe returns to. */
const stripeReturnRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/allorders",
  component: lazyRouteComponent(() => import("@/pages/StripeReturnPage")),
});

// The splats leave room for Clerk's own steps, such as /sign-in/factor-one.
const signInRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/sign-in/$",
  validateSearch: authSearchSchema,
  component: lazyRouteComponent(
    () => import("@/pages/AuthPages"),
    "SignInPage",
  ),
});

const signUpRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/sign-up/$",
  validateSearch: authSearchSchema,
  component: lazyRouteComponent(
    () => import("@/pages/AuthPages"),
    "SignUpPage",
  ),
});

const protectedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "protected",
  component: lazyRouteComponent(() => import("@/components/RequireAuth")),
});

const checkoutRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/checkout",
  component: lazyRouteComponent(() => import("@/pages/CheckoutPage")),
});

const accountRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/account",
  component: lazyRouteComponent(() => import("@/components/AccountLayout")),
});

const accountHomeRoute = createRoute({
  getParentRoute: () => accountRoute,
  path: "/",
  component: lazyRouteComponent(() => import("@/pages/AccountPage")),
});

const ordersRoute = createRoute({
  getParentRoute: () => accountRoute,
  path: "/orders",
  component: lazyRouteComponent(() => import("@/pages/OrdersPage")),
});

const orderRoute = createRoute({
  getParentRoute: () => accountRoute,
  path: "/orders/$orderId",
  validateSearch: z.object({ placed: z.boolean().optional().catch(undefined) }),
  component: lazyRouteComponent(() => import("@/pages/OrderPage")),
});

const addressesRoute = createRoute({
  getParentRoute: () => accountRoute,
  path: "/addresses",
  component: lazyRouteComponent(() => import("@/pages/AddressesPage")),
});

const settingsRoute = createRoute({
  getParentRoute: () => accountRoute,
  path: "/settings",
  component: lazyRouteComponent(() => import("@/pages/SettingsPage")),
});

// URLs from the previous version of the shop.
const oldFavouritesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/favourites",
  beforeLoad: () => {
    throw redirect({ to: "/wishlist", replace: true });
  },
});

const oldProductRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/singleProduct/$",
  beforeLoad: () => {
    throw redirect({ to: "/products", replace: true });
  },
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  productsRoute,
  productRoute,
  cartRoute,
  wishlistRoute,
  stripeReturnRoute,
  signInRoute,
  signUpRoute,
  oldFavouritesRoute,
  oldProductRoute,
  protectedRoute.addChildren([
    checkoutRoute,
    accountRoute.addChildren([
      accountHomeRoute,
      ordersRoute,
      orderRoute,
      addressesRoute,
      settingsRoute,
    ]),
  ]),
]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  defaultPendingComponent: PageFallback,
  defaultErrorComponent: RouteError,
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
