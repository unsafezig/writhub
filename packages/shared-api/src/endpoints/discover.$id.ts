// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import { isoOrNull } from "../lib/api-db";
import { apiError, apiGet, apiHandlers, apiPost } from "../lib/api-route";
import {
  AccessStatus,
  BOOK_SUMMARY_COLUMNS,
  BookSummary,
  Ts,
  toBookSummary,
} from "../lib/api-schemas/writhub";

const Author = z.object({
  displayName: z.string().nullable(),
  bio: z.string().nullable(),
  country: z.string().nullable(),
  languages: z.array(z.string()).nullable(),
  genres: z.array(z.string()).nullable(),
  experience: z.string().nullable(),
  publishedWorks: z.string().nullable(),
  website: z.string().nullable(),
});

const str = (v: unknown) => (typeof v === "string" && v ? v : null);
const list = (v: unknown) => (Array.isArray(v) && v.length ? v.filter((x): x is string => typeof x === "string") : null);

export const handlers = apiHandlers(
      apiGet({
        name: "getListing",
        input: z.object({ id: z.uuid() }),
        output: BookSummary.extend({
          secondaryGenres: z.array(z.string()),
          synopsis: z.string(),
          targetAudience: z.string(),
          completionPercent: z.number().nullable(),
          saved: z.boolean(),
          author: Author,
          request: z
            .object({
              id: z.uuid(),
              status: AccessStatus,
              versionId: z.uuid().nullable(),
              expiresAt: Ts.nullable(),
            })
            .nullable(),
        }),
        handler: async ({ input, supabase, userId }) => {
          const org = await supabase.rpc("my_org");
          if (org.error) throw org.error;
          if (!org.data) throw apiError(403, "Publisher verification required");
          const book = await supabase
            .from("books")
            .select(
              `${BOOK_SUMMARY_COLUMNS}, author_id, secondary_genres, synopsis, target_audience, completion_percent`,
            )
            .eq("id", input.id)
            .eq("visibility", "discoverable")
            .neq("status", "withdrawn")
            .maybeSingle();
          if (book.error) throw book.error;
          if (!book.data) throw apiError(404, "Book not found");
          const [card, saved, request] = await Promise.all([
            supabase.rpc("author_card", { _author: book.data.author_id }),
            supabase.from("saved_books").select("book_id").eq("user_id", userId).eq("book_id", input.id).maybeSingle(),
            supabase
              .from("manuscript_access_requests")
              .select("id, status")
              .eq("book_id", input.id)
              .eq("requester_id", userId)
              .order("created_at", { ascending: false })
              .limit(1)
              .maybeSingle(),
          ]);
          if (card.error) throw card.error;
          if (saved.error) throw saved.error;
          if (request.error) throw request.error;
          let requestOut = null;
          if (request.data) {
            let status: z.infer<typeof AccessStatus> = request.data.status;
            let versionId: string | null = null;
            let expiresAt: string | null = null;
            if (status === "approved") {
              const permission = await supabase
                .from("manuscript_permissions")
                .select("version_id, expires_at, revoked_at")
                .eq("request_id", request.data.id)
                .maybeSingle();
              if (permission.error) throw permission.error;
              const p = permission.data;
              if (!p || p.revoked_at) status = "revoked";
              else if (p.expires_at && new Date(p.expires_at).getTime() <= Date.now()) status = "expired";
              else {
                versionId = p.version_id;
                expiresAt = isoOrNull(p.expires_at);
              }
            }
            requestOut = { id: request.data.id, status, versionId, expiresAt };
          }
          const c = (card.data ?? {}) as Record<string, unknown>;
          return {
            ...toBookSummary(book.data),
            secondaryGenres: book.data.secondary_genres,
            synopsis: book.data.synopsis,
            targetAudience: book.data.target_audience,
            completionPercent: book.data.completion_percent,
            saved: Boolean(saved.data),
            author: {
              displayName: str(c["display_name"]),
              bio: str(c["bio"]),
              country: str(c["country"]),
              languages: list(c["languages"]),
              genres: list(c["genres"]),
              experience: str(c["experience"]),
              publishedWorks: str(c["published_works"]),
              website: str(c["website"]),
            },
            request: requestOut,
          };
        },
      }),
      apiPost({
        name: "setBookSaved",
        input: z.object({ id: z.uuid(), saved: z.boolean() }),
        output: z.object({ saved: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const org = await supabase.rpc("my_org");
          if (org.error) throw org.error;
          if (!org.data) throw apiError(403, "Publisher verification required");
          if (input.saved) {
            const visible = await supabase.from("books").select("id").eq("id", input.id).maybeSingle();
            if (visible.error) throw visible.error;
            if (!visible.data) throw apiError(404, "Book not found");
            const { error } = await supabase.from("saved_books").upsert({ user_id: userId, book_id: input.id });
            if (error) throw error;
          } else {
            const { error } = await supabase.from("saved_books").delete().eq("user_id", userId).eq("book_id", input.id);
            if (error) throw error;
          }
          return { saved: input.saved };
        },
      }),
    );
