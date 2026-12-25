import { MutationCache, QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/services/http";

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      /** Title of the toast shown on failure. Omit to handle it in the UI. */
      errorTitle?: string;
    };
  }
}

/** Client errors won't fix themselves; network and server errors might. */
const isRetryable = (error: Error) =>
  !(error instanceof ApiError) || error.status === 0 || error.status >= 500;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: (failures, error) => failures < 2 && isRetryable(error),
    },
  },
  mutationCache: new MutationCache({
    onError: (error, _variables, _result, mutation) => {
      const title = mutation.meta?.errorTitle;
      // A 401 already gets its own "disconnected" message.
      if (title && !(error instanceof ApiError && error.status === 401)) {
        toast.error(title, { description: error.message });
      }
    },
  }),
});
