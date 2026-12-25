import { cn } from "@/lib/utils";

function Wordmark({ className }: { className?: string }) {
  return <span className={cn("block display", className)}>Shopfinity</span>;
}

export default Wordmark;
