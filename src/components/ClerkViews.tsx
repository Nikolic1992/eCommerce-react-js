import { SignIn, SignUp, UserProfile } from "@clerk/react";

interface AuthFormProps {
  mode: "sign-in" | "sign-up";
  redirectTo: string;
}

export function AuthForm({ mode, redirectTo }: AuthFormProps) {
  const query = `?redirect=${encodeURIComponent(redirectTo)}`;
  const shared = {
    routing: "path",
    path: `/${mode}`,
    fallbackRedirectUrl: redirectTo,
  } as const;

  return mode === "sign-in" ? (
    <SignIn {...shared} signUpUrl={`/sign-up${query}`} />
  ) : (
    <SignUp {...shared} signInUrl={`/sign-in${query}`} />
  );
}

export function ProfileSettings() {
  return <UserProfile routing="hash" />;
}
