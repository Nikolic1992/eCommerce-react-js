import { createContext, use } from "react";

interface AuthUser {
  id: string;
  name: string;
  email: string | null;
  imageUrl: string | null;
}

export type AuthState =
  /** `unconfigured`: no Clerk key. `error`: Clerk couldn't be loaded. */
  | { status: "loading" | "signed-out" | "unconfigured" | "error"; user: null }
  | { status: "signed-in"; user: AuthUser; signOut: () => Promise<void> };

export const AuthContext = createContext<AuthState | null>(null);

export function useAuthState() {
  const value = use(AuthContext);
  if (!value) throw new Error("useAuthState needs an AuthProvider");
  return value;
}
