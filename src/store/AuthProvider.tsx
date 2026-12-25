import { ClerkFailed, ClerkProvider, useClerk, useUser } from "@clerk/react";
import { useState, type ReactNode } from "react";
import { env } from "@/lib/env";
import { router } from "@/router";
import { AuthContext, type AuthState } from "./AuthContext";

const appearance = {
  variables: {
    colorPrimary: "#171412",
    colorForeground: "#171412",
    colorMutedForeground: "#67615b",
    colorDanger: "#b92d16",
    borderRadius: "0.25rem",
    fontFamily: '"Archivo Variable", system-ui, sans-serif',
  },
};

function ClerkBridge({ children }: { children: ReactNode }) {
  const { isLoaded, user } = useUser();
  const { signOut } = useClerk();
  const [failed, setFailed] = useState(false);

  let state: AuthState;
  if (user) {
    const email = user.primaryEmailAddress?.emailAddress ?? null;
    state = {
      status: "signed-in",
      user: {
        id: user.id,
        name: user.fullName || user.username || email || "Your account",
        email,
        imageUrl: user.hasImage ? user.imageUrl : null,
      },
      signOut: () => signOut({ redirectUrl: "/" }),
    };
  } else if (isLoaded) {
    state = { status: "signed-out", user: null };
  } else {
    state = { status: failed ? "error" : "loading", user: null };
  }

  return (
    <AuthContext value={state}>
      {/* Mounts its children only when Clerk's script can't be loaded. */}
      <ClerkFailed>
        <span
          hidden
          ref={(node) => {
            if (node) setFailed(true);
          }}
        />
      </ClerkFailed>
      {children}
    </AuthContext>
  );
}

/**
 * Turns Clerk into the app's own `AuthState`. Without a key the shop still
 * runs, with accounts and checkout explaining that they need one.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  if (!env.clerkPublishableKey) {
    return (
      <AuthContext value={{ status: "unconfigured", user: null }}>
        {children}
      </AuthContext>
    );
  }
  return (
    <ClerkProvider
      publishableKey={env.clerkPublishableKey}
      appearance={appearance}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      routerPush={(to: string) => router.history.push(to)}
      routerReplace={(to: string) => router.history.replace(to)}
    >
      <ClerkBridge>{children}</ClerkBridge>
    </ClerkProvider>
  );
}
