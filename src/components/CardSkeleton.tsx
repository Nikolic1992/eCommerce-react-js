import { Skeleton } from "@/components/ui/skeleton";

interface CardSkeletonsProps {
  count: number;
  view?: "grid" | "list";
}

function CardSkeletons({ count, view = "grid" }: CardSkeletonsProps) {
  return Array.from({ length: count }, (_, index) =>
    view === "list" ? (
      <div key={index} className="flex gap-6 border-b py-4" aria-hidden>
        <Skeleton className="aspect-3/4 w-24 rounded-none sm:w-32" />
        <Skeleton className="h-5 w-1/3 self-center" />
      </div>
    ) : (
      <div key={index} className="space-y-3" aria-hidden>
        <Skeleton className="aspect-3/4 rounded-none" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    ),
  );
}

export default CardSkeletons;
