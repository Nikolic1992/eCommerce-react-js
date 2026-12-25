import { Link } from "@tanstack/react-router";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { ACCOUNT_LINKS } from "@/lib/accountLinks";
import { useAuthState } from "@/store/AuthContext";

function AccountMenu() {
  const auth = useAuthState();

  if (auth.status === "loading") {
    return <Skeleton className="mx-2 size-7 rounded-full" />;
  }

  if (auth.status !== "signed-in") {
    return (
      <Button asChild variant="ghost" size="icon">
        <Link to="/sign-in/$" aria-label="Sign in">
          <User className="size-5" aria-hidden />
        </Link>
      </Button>
    );
  }

  const { user, signOut } = auth;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Your account">
          {user.imageUrl ? (
            <img
              src={user.imageUrl}
              alt=""
              className="size-7 rounded-full object-cover"
            />
          ) : (
            <span className="grid size-7 place-items-center rounded-full bg-lilac text-sm font-semibold">
              {user.name.charAt(0).toUpperCase()}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="truncate">{user.name}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {ACCOUNT_LINKS.map(({ to, label }) => (
          <DropdownMenuItem key={to} asChild className="py-2 text-base">
            <Link to={to}>{label}</Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="py-2 text-base"
          onSelect={() => void signOut()}
        >
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default AccountMenu;
