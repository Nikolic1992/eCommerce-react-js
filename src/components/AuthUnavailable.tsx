import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import StatePanel from "./StatePanel";

interface AuthUnavailableProps {
  status: "unconfigured" | "error";
  action?: ReactNode;
}

function AuthUnavailable({ status, action }: AuthUnavailableProps) {
  if (status === "error") {
    return (
      <StatePanel
        as="h1"
        title="Sign-in isn't responding"
        action={
          <>
            <Button onClick={() => window.location.reload()}>Try again</Button>
            {action}
          </>
        }
      >
        We couldn't reach the sign-in service. An ad blocker or a network filter
        can cause this. Your bag still works in the meantime.
      </StatePanel>
    );
  }
  return (
    <StatePanel as="h1" title="Accounts aren't set up yet" action={action}>
      Sign-in needs a Clerk publishable key. Add{" "}
      <code className="text-base text-foreground">
        VITE_CLERK_PUBLISHABLE_KEY
      </code>{" "}
      to your .env file and restart the server. Browsing, the bag and the
      wishlist work without it.
    </StatePanel>
  );
}

export default AuthUnavailable;
