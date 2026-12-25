import { Skeleton } from "@/components/ui/skeleton";

function PageFallback() {
  return (
    <div className="wrap min-h-[70svh] py-12" role="status">
      <span className="sr-only">Loading</span>
      <Skeleton className="h-12 w-2/3 max-w-md" />
      <Skeleton className="mt-8 h-72 w-full" />
    </div>
  );
}

export default PageFallback;
