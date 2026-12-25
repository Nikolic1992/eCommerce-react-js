import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import StatePanel from "./StatePanel";

function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="wrap" role="alert">
      <StatePanel
        as="h1"
        title="This page hit a problem"
        action={
          <>
            <Button
              onClick={() => {
                reset();
                void router.invalidate();
              }}
            >
              Try again
            </Button>
            <Button asChild variant="outline">
              <a href="/">Go to the homepage</a>
            </Button>
          </>
        }
      >
        Your bag and wishlist are safe. Trying again usually fixes it.
      </StatePanel>
    </div>
  );
}

export default RouteError;
