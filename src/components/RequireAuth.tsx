import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuthState } from "@/store/AuthContext";
import AuthUnavailable from "./AuthUnavailable";
import PageFallback from "./PageFallback";
import Redirect from "./Redirect";

/** Remembers where it was mounted: the location changes once it redirects. */
function SignInRedirect() {
  const { href } = useLocation();
  const [origin] = useState(href);
  return <Redirect href={`/sign-in?redirect=${encodeURIComponent(origin)}`} />;
}

/** Layout route for everything that needs a signed-in shopper. */
function RequireAuth() {
  const { status } = useAuthState();

  switch (status) {
    case "signed-in":
      return <Outlet />;
    case "loading":
      return <PageFallback />;
    case "signed-out":
      return <SignInRedirect />;
    default:
      return (
        <div className="wrap">
          <AuthUnavailable
            status={status}
            action={
              <Button asChild>
                <Link to="/products" search={{}}>
                  Keep shopping
                </Link>
              </Button>
            }
          />
        </div>
      );
  }
}

export default RequireAuth;
