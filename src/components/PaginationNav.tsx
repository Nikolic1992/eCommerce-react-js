import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

interface PaginationNavProps {
  page: number;
  pageCount: number;
}

function PaginationNav({ page, pageCount }: PaginationNavProps) {
  if (pageCount < 2) return null;

  const step = (target: number, label: string) => {
    const disabled = target < 1 || target > pageCount;
    return (
      <Button asChild={!disabled} variant="outline" disabled={disabled}>
        {disabled ? (
          label
        ) : (
          <Link
            from="/products"
            to="."
            search={(current) => ({ ...current, page: target })}
          >
            {label}
          </Link>
        )}
      </Button>
    );
  };

  return (
    <nav
      aria-label="Pages"
      className="mt-12 flex items-center justify-between gap-2 border-t pt-6"
    >
      {step(page - 1, "Previous")}
      <ul className="hidden gap-1 sm:flex">
        {Array.from({ length: pageCount }, (_, index) => index + 1).map(
          (number) => (
            <li key={number}>
              <Button asChild variant="ghost" size="icon">
                <Link
                  from="/products"
                  to="."
                  search={(current) => ({ ...current, page: number })}
                  aria-label={`Page ${number}`}
                  aria-current={number === page ? "page" : undefined}
                  className="tabular-nums aria-[current=page]:bg-lilac"
                >
                  {number}
                </Link>
              </Button>
            </li>
          ),
        )}
      </ul>
      <p className="tabular-nums sm:hidden">
        Page {page} of {pageCount}
      </p>
      {step(page + 1, "Next")}
    </nav>
  );
}

export default PaginationNav;
