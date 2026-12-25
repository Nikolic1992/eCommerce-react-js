import { useSearch } from "@tanstack/react-router";
import AuthUnavailable from "@/components/AuthUnavailable";
import { AuthForm } from "@/components/ClerkViews";
import Redirect from "@/components/Redirect";
import { Skeleton } from "@/components/ui/skeleton";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useSignInToast } from "@/hooks/useSignInToast";
import { useAuthState } from "@/store/AuthContext";

type Mode = "sign-in" | "sign-up";

function AuthPage({ mode }: { mode: Mode }) {
  const { status } = useAuthState();
  const { redirect: redirectTo = "/account" } = useSearch({
    from: `/${mode}/$`,
  });
  useDocumentTitle(mode === "sign-in" ? "Sign in" : "Create an account");
  useSignInToast(status);

  if (status === "signed-in") return <Redirect href={redirectTo} />;
  if (status === "unconfigured" || status === "error") {
    return (
      <div className="wrap">
        <AuthUnavailable status={status} />
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-2">
      <div className="wrap flex flex-col justify-end bg-lilac py-10 lg:min-h-[calc(100svh-7rem)] lg:py-14">
        <h1 className="text-4xl display sm:text-5xl lg:text-7xl">
          {mode === "sign-in" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="mt-4 max-w-md text-lg">
          Anything already in your bag comes with you.
        </p>
      </div>
      <div className="grid place-items-center px-4 py-12">
        {status === "loading" ? (
          <Skeleton className="h-96 w-full max-w-sm" />
        ) : (
          <AuthForm mode={mode} redirectTo={redirectTo} />
        )}
      </div>
    </div>
  );
}

export const SignInPage = () => <AuthPage mode="sign-in" />;
export const SignUpPage = () => <AuthPage mode="sign-up" />;
