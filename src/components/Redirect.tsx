import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import PageFallback from "./PageFallback";

/**
 * Replaces the current page once per target. The router's own `<Navigate>`
 * navigates again on every re-render, which loops while a lazy page loads.
 */
function Redirect({ href }: { href: string }) {
  const { history } = useRouter();
  useEffect(() => history.replace(href), [history, href]);
  return <PageFallback />;
}

export default Redirect;
