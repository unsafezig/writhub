import { z } from "zod/v4";

import type { Database } from "../../integrations/supabase/types";

type BookUpdate = Database["public"]["Tables"]["books"]["Update"];

export const Ts = z.iso.datetime({ offset: true });
export const BookStatus = z.enum([
  "idea",
  "in_progress",
  "first_draft",
  "editing",
  "completed",
  "seeking_publisher",
  "under_consideration",
  "contracted",
  "withdrawn",
]);
export const Visibility = z.enum(["private", "discoverable"]);
export const Material = z.enum(["sample", "full"]);
export const AccessStatus = z.enum(["requested", "approved", "rejected", "revoked", "expired"]);
export const VerificationStatus = z.enum(["pending", "verified", "rejected", "suspended", "revoked"]);
export const Role = z.enum(["writer", "publisher", "admin"]);
export const ProfileField = z.enum([
  "display_name",
  "bio",
  "country",
  "languages",
  "genres",
  "experience",
  "published_works",
  "website",
]);

const short = z.string().trim().max(200);
const long = z.string().trim().max(5000);
const tags = z.array(z.string().trim().min(1).max(60)).max(12);

export const Profile = z.object({
  displayName: z.string(),
  bio: z.string(),
  country: z.string(),
  languages: z.array(z.string()),
  genres: z.array(z.string()),
  experience: z.string(),
  publishedWorks: z.string(),
  website: z.string(),
  publicFields: z.array(z.string()),
});

export const ProfileUpdate = z.object({
  displayName: short.optional(),
  bio: long.optional(),
  country: short.optional(),
  languages: tags.optional(),
  genres: tags.optional(),
  experience: long.optional(),
  publishedWorks: long.optional(),
  website: short.optional(),
  publicFields: z.array(ProfileField).optional(),
});

export const BookFields = z.object({
  title: z.string().trim().min(1).max(200),
  subtitle: short.optional(),
  genre: short.optional(),
  secondaryGenres: tags.optional(),
  language: short.optional(),
  shortDescription: z.string().trim().max(600).optional(),
  synopsis: z.string().trim().max(20000).optional(),
  targetAudience: short.optional(),
  wordCount: z.number().int().min(0).max(5_000_000).optional(),
  status: BookStatus.optional(),
  completionPercent: z.number().int().min(0).max(100).nullable().optional(),
  visibility: Visibility.optional(),
  authorNotes: z.string().trim().max(20000).optional(),
});

export const BookSummary = z.object({
  id: z.uuid(),
  title: z.string(),
  subtitle: z.string(),
  genre: z.string(),
  language: z.string(),
  shortDescription: z.string(),
  wordCount: z.number(),
  status: BookStatus,
  visibility: Visibility,
  updatedAt: Ts,
});

export type BookRow = {
  id: string;
  title: string;
  subtitle: string;
  genre: string;
  language: string;
  short_description: string;
  word_count: number;
  status: z.infer<typeof BookStatus>;
  visibility: z.infer<typeof Visibility>;
  updated_at: string;
};

export const BOOK_SUMMARY_COLUMNS =
  "id, title, subtitle, genre, language, short_description, word_count, status, visibility, updated_at";

export function toBookSummary(row: BookRow): z.input<typeof BookSummary> {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    genre: row.genre,
    language: row.language,
    shortDescription: row.short_description,
    wordCount: row.word_count,
    status: row.status,
    visibility: row.visibility,
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

// Maps the phone's book fields to columns; author notes live in their own protected table.
type Fields = z.output<typeof BookFields>;

export function bookColumns(input: { [K in keyof Fields]?: Fields[K] | undefined }): BookUpdate {
  const map: Record<string, unknown> = {
    title: input.title,
    subtitle: input.subtitle,
    genre: input.genre,
    secondary_genres: input.secondaryGenres,
    language: input.language,
    short_description: input.shortDescription,
    synopsis: input.synopsis,
    target_audience: input.targetAudience,
    word_count: input.wordCount,
    status: input.status,
    completion_percent: input.completionPercent,
    visibility: input.visibility,
  };
  return Object.fromEntries(Object.entries(map).filter(([, v]) => v !== undefined)) as BookUpdate;
}
