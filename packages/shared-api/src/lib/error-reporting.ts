// Error reporting hook for React error boundaries and window handlers.
// Formerly forwarded to the Lovable editor preview; now reports to the console
// (wire to your own observability here if desired).
export type ReportContext = Record<string, unknown>;

function describeThrown(error: unknown): string {
  if (error instanceof Response) {
    return `Response ${error.status}${error.url ? ` at ${error.url}` : ""}`;
  }
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  const { message } = (error ?? {}) as { message?: unknown };
  if (typeof message === "string" && message.length > 0) return message;
  try {
    return JSON.stringify(error)?.slice(0, 2000) ?? String(error);
  } catch {
    return String(error);
  }
}

export function reportError(error: unknown, context: ReportContext = {}) {
  const description = describeThrown(error);
  if (error instanceof Error) {
    console.error(`[reportError] ${description}`, { ...context, stack: error.stack });
  } else {
    console.error(`[reportError] ${description}`, context);
  }
}
