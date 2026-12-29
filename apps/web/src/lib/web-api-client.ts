// The browser's transport for the same operations the phone app calls under /api/public.
// Every call carries the signed-in person's session token; the server checks it on each operation.
import { supabase } from "@writhub/shared-api/integrations/supabase/client";

// Matches apps/mobile/lib/lovable-api-version.ts: the web workspace speaks the phone's current contract.
const API_VERSION = "1";

// API base URL: empty in development (same origin), https://api.katselin.fi in
// production (the companion server on Fly.io; GitHub Pages cannot serve /api/*).
const API_BASE_URL = (import.meta.env["VITE_API_BASE_URL"] ?? "").replace(/\/+$/, "");

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, body: unknown) {
    const said = body && typeof body === "object" ? (body as { error?: unknown }).error : undefined;
    super(typeof said === "string" && said ? said : "Request failed with status " + status);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers = new Headers({ "API-Version": API_VERSION, "App-Platform": "web" });
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (token) headers.set("Authorization", "Bearer " + token);
  const init: RequestInit = { method, headers };
  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    init.body = JSON.stringify(body);
  }
  const response = await fetch(API_BASE_URL + path, init);
  const text = await response.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }
  if (!response.ok) throw new ApiError(response.status, parsed);
  return parsed as T;
}

export const api = {
  get: <T>(path: string) => request<T>("GET", path),
  post: <T>(path: string, body?: unknown) => request<T>("POST", path, body),
  put: <T>(path: string, body?: unknown) => request<T>("PUT", path, body),
  patch: <T>(path: string, body?: unknown) => request<T>("PATCH", path, body),
  delete: <T>(path: string) => request<T>("DELETE", path),
};

/** The sentence a failed action shows: the service's own words when it answered, a plain one otherwise. */
export function failureText(error: unknown, fallback: string): string {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500 && !error.message.startsWith("Request failed"))
    return error.message;
  return fallback;
}
