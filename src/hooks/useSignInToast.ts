import { useEffect, useRef } from "react";
import { toast } from "sonner";
import type { AuthState } from "@/store/AuthContext";

const FLAG = "shopfinity.signing-in";

/**
 * Confirms a sign-in that happened on this page. Social sign-in leaves the site
 * and comes back, so the "was signed out" flag has to outlive a page load.
 */
export function useSignInToast(status: AuthState["status"]) {
  const announced = useRef(false);

  useEffect(() => {
    if (status === "signed-out") sessionStorage.setItem(FLAG, "1");
    if (status !== "signed-in" || announced.current) return;
    announced.current = true;
    if (sessionStorage.getItem(FLAG)) toast.success("You're signed in");
    sessionStorage.removeItem(FLAG);
  }, [status]);
}
