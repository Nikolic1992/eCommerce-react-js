import type { z } from "zod";
import { env } from "@/lib/env";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  /** Route API token, sent in its custom `token` header. Never a Clerk token. */
  token?: string;
  signal?: AbortSignal;
}

const TIMEOUT_MS = 20_000;

/** The API reports errors as `{ message }` or `{ message: "fail", errors: { msg } }`. */
function readErrorMessage(payload: unknown, status: number) {
  if (payload && typeof payload === "object") {
    const { errors, message } = payload as {
      errors?: { msg?: unknown };
      message?: unknown;
    };
    if (typeof errors?.msg === "string") return errors.msg.trim();
    if (typeof message === "string" && message !== "fail") return message;
  }
  return status >= 500
    ? "The store is having trouble right now. Please try again shortly."
    : "The store couldn't complete that request.";
}

export async function request<T extends z.ZodType>(
  path: string,
  schema: T,
  { method = "GET", body, token, signal }: RequestOptions = {},
): Promise<z.output<T>> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.token = token;

  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(`${env.apiUrl}/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(
      timeout.aborted
        ? "The store took too long to respond."
        : "Can't reach the store. Check your connection.",
      0,
    );
  }

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(
      readErrorMessage(payload, response.status),
      response.status,
    );
  }

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    throw new ApiError("The store sent a response we don't recognise.", 502);
  }
  return parsed.data;
}
