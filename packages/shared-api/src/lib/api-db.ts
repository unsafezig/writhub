import { apiError } from "./api-route";

// Errors raised on purpose by Writhub's database functions carry a message written for the person.
const STATUS: Record<string, number> = { "42501": 403, P0002: 404, "22023": 400, "23505": 409 };

export function rpcFail(error: { code?: string; message?: string }): never {
  const status = error.code ? STATUS[error.code] : undefined;
  if (status) throw apiError(status, error.message ?? "Not allowed");
  throw error;
}

export function iso(value: string): string {
  return new Date(value).toISOString();
}

export function isoOrNull(value: string | null): string | null {
  return value ? iso(value) : null;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}
