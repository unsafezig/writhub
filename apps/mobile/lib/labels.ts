export const bookStatus: Record<string, string> = {
  idea: "Idea",
  in_progress: "In progress",
  first_draft: "First draft",
  editing: "Editing",
  completed: "Completed",
  seeking_publisher: "Seeking publisher",
  under_consideration: "Under consideration",
  contracted: "Contracted",
  withdrawn: "Withdrawn",
};

export const accessStatus: Record<string, string> = {
  requested: "Waiting for an answer",
  approved: "Access granted",
  rejected: "Declined",
  revoked: "Access withdrawn",
  expired: "Access ended",
};

export const verification: Record<string, string> = {
  pending: "Under review",
  verified: "Verified",
  rejected: "Not approved",
  suspended: "Suspended",
  revoked: "Revoked",
};

export const material: Record<string, string> = { sample: "Sample", full: "Full manuscript" };

/** A value a newer backend may send that this build does not know reads as "Other". */
export function label(map: Record<string, string>, value: string): string {
  return map[value] ?? "Other";
}

export function day(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function dayTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function words(count: number): string {
  return count > 0 ? `${count.toLocaleString()} words` : "Length not set";
}

export function splitList(text: string): string[] {
  return text
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 12);
}
