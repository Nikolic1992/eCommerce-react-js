import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface StatePanelProps {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  /** `h1` when the panel is the whole page. */
  as?: "h1" | "h2";
  className?: string;
}

/** Shared layout for empty, blocked and error states. */
function StatePanel({
  title,
  children,
  action,
  as: Heading = "h2",
  className,
}: StatePanelProps) {
  return (
    <div className={cn("max-w-xl py-14 lg:py-20", className)}>
      <Heading className="text-3xl display sm:text-4xl">{title}</Heading>
      {children && (
        <div className="mt-4 text-lg leading-relaxed text-pretty text-muted-foreground">
          {children}
        </div>
      )}
      {action && <div className="mt-7 flex flex-wrap gap-3">{action}</div>}
    </div>
  );
}

export function ErrorPanel({
  error,
  onRetry,
  title = "That didn't load",
}: {
  error: Error;
  onRetry: () => void;
  title?: string;
}) {
  return (
    <div role="alert">
      <StatePanel
        title={title}
        action={<Button onClick={onRetry}>Try again</Button>}
      >
        {error.message}
      </StatePanel>
    </div>
  );
}

export default StatePanel;
