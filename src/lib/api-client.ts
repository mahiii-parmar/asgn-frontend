import type { Paginated } from "@/types/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1";

/**
 * The backend's StaticTokenGuard requires `Authorization: Bearer <STATIC_TOKEN>`
 * on every public endpoint (login, register, OTP, refresh-token, password
 * reset). It ships in the browser bundle, so it identifies "our client"
 * rather than being a secret.
 */
const STATIC_TOKEN = process.env.NEXT_PUBLIC_STATIC_TOKEN;

/** Matches the backend's ApiErrorResponse envelope (HttpExceptionFilter). */
interface ApiErrorBody {
  status: false;
  message: string;
  code: string;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  status: number;
  code: string;
  errors?: Record<string, string[]>;

  constructor(status: number, body: Partial<ApiErrorBody>) {
    super(body.message ?? "Something went wrong");
    this.status = status;
    this.code = body.code ?? "UNKNOWN";
    this.errors = body.errors;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** Public endpoint: send the static client token instead of the user's access token. */
  skipAuth?: boolean;
  /** Internal — prevents infinite refresh loops. */
  skipRefresh?: boolean;
}

/** Query-string builder that drops undefined/empty values. */
export function toQuery(params: object = {}): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    qs.set(key, String(value));
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}

/**
 * Sends the request with the bearer token, retrying once after a silent
 * refresh on 401. Returns the raw Response (status already checked).
 */
async function send(path: string, options: RequestOptions = {}): Promise<Response> {
  const { skipAuth, skipRefresh, body, headers, ...rest } = options;
  // Imported lazily (not at module scope) — auth-store imports apiClient too,
  // and this call happens well after both modules have finished evaluating.
  const { useAuthStore } = await import("@/stores/auth-store");
  const token = skipAuth ? STATIC_TOKEN : useAuthStore.getState().accessToken;

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && !skipAuth && !skipRefresh) {
    const refreshed = await useAuthStore.getState().tryRefresh();
    if (refreshed) {
      return send(path, { ...options, skipRefresh: true });
    }
    useAuthStore.getState().clearSession();
    throw new ApiError(401, { message: "Session expired", code: "AUTH_TOKEN_EXPIRED" });
  }

  if (!res.ok) {
    const text = await res.text();
    let body: Partial<ApiErrorBody> = {};
    try {
      body = text ? (JSON.parse(text) as Partial<ApiErrorBody>) : {};
    } catch {
      // non-JSON error body — keep the generic message
    }
    throw new ApiError(res.status, body);
  }
  return res;
}

async function readJson(res: Response): Promise<Record<string, unknown>> {
  const text = await res.text();
  return text ? (JSON.parse(text) as Record<string, unknown>) : {};
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const json = await readJson(await send(path, options));
  return (json.data ?? json) as T;
}

/** Like `get`, but keeps the pagination fields the envelope flattens next to `data`. */
async function getPage<T>(path: string, options: RequestOptions = {}): Promise<Paginated<T>> {
  const json = await readJson(await send(path, { ...options, method: "GET" }));
  const data = (json.data ?? []) as T[];
  return {
    data,
    total: Number(json.total ?? data.length),
    page: Number(json.page ?? 1),
    limit: Number(json.limit ?? data.length),
    totalPages: Number(json.totalPages ?? 1),
  };
}

/** Authenticated file download — returns the blob and the server's filename. */
async function download(
  path: string,
  fallbackName: string,
): Promise<{ blob: Blob; fileName: string }> {
  const res = await send(path, { method: "GET" });
  const disposition = res.headers.get("Content-Disposition") ?? "";
  const match = /filename="?([^";]+)"?/i.exec(disposition);
  return { blob: await res.blob(), fileName: match?.[1] ?? fallbackName };
}

export const apiClient = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "GET" }),
  getPage,
  download,
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "PATCH", body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "PUT", body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "DELETE" }),
};

/** Saves a downloaded blob as a file in the browser. */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
