import { Outlet } from "@tanstack/react-router";
import { Toaster } from "sonner";
import FooterComponent from "@/components/FooterComponent";
import HeaderComponent from "@/components/HeaderComponent";
import NavBarComponent from "@/components/NavBarComponent";

function AppLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#main"
        className="sr-only z-50 bg-foreground px-4 py-3 text-background focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <HeaderComponent />
      <NavBarComponent />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <FooterComponent />
      <Toaster
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: "rounded-sm! font-sans! text-[0.9375rem]!",
            description: "line-clamp-2 text-muted-foreground!",
          },
        }}
      />
    </div>
  );
}

export default AppLayout;
