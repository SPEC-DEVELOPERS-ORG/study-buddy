import type { ApiError as ApiErrorPayload } from "@/types";

const DEFAULT_API_URL = "http://localhost:4000";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }

  toPayload(): ApiErrorPayload {
    return {
      error: {
        code: this.code,
        message: this.message,
      },
    };
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}

export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  const base = configured && configured.length > 0 ? configured : DEFAULT_API_URL;
  return base.replace(/\/+$/, "");
}

function buildUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalizedPath}`;
}

function parseErrorPayload(body: unknown): { code?: string; message?: string } {
  if (typeof body !== "object" || body === null) {
    return {};
  }
  const maybeEnvelope = body as { error?: unknown };
  if (typeof maybeEnvelope.error !== "object" || maybeEnvelope.error === null) {
    return {};
  }
  const errorObj = maybeEnvelope.error as { code?: unknown; message?: unknown };
  return {
    code: typeof errorObj.code === "string" ? errorObj.code : undefined,
    message: typeof errorObj.message === "string" ? errorObj.message : undefined,
  };
}

function defaultCodeForStatus(status: number): string {
  switch (status) {
    case 400:
      return "VALIDATION_ERROR";
    case 401:
      return "UNAUTHORIZED";
    case 403:
      return "FORBIDDEN";
    case 404:
      return "NOT_FOUND";
    case 409:
      return "CONFLICT";
    case 422:
      return "UNPROCESSABLE_ENTITY";
    case 429:
      return "RATE_LIMITED";
    case 502:
      return "AI_UNAVAILABLE";
    default:
      return "REQUEST_FAILED";
  }
}

export interface ApiFetchOptions extends RequestInit {
  /** Optional JSON-serializable body. Ignored when `body` is explicitly set. */
  json?: unknown;
}

export async function apiFetch<T>(
  path: string,
  init: ApiFetchOptions = {},
): Promise<T> {
  const { json, headers: initHeaders, body: initBody, ...rest } = init;
  const headers = new Headers(initHeaders);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  let body: BodyInit | null | undefined = initBody;
  if (json !== undefined) {
    body = JSON.stringify(json);
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
  } else if (typeof initBody === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path), {
      ...rest,
      body,
      headers,
      credentials: "include",
    });
  } catch (error) {
    const message =
      error instanceof Error && error.message
        ? `Unable to reach the server (${error.message}).`
        : "Unable to reach the server. Please check your connection.";
    throw new ApiError(0, "NETWORK_ERROR", message);
  }

  const contentType = response.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");

  if (!response.ok) {
    let parsed: { code?: string; message?: string } = {};
    if (isJson) {
      try {
        const errorBody: unknown = await response.json();
        parsed = parseErrorPayload(errorBody);
      } catch {
        parsed = {};
      }
    }

    throw new ApiError(
      response.status,
      parsed.code ?? defaultCodeForStatus(response.status),
      parsed.message ?? (response.statusText || "Request failed"),
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  if (isJson) {
    return (await response.json()) as T;
  }

  return (await response.text()) as T;
}
