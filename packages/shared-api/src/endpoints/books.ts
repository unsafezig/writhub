// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import { apiGet, apiHandlers, apiPost } from "../lib/api-route";
import {
  BOOK_SUMMARY_COLUMNS,
  BookFields,
  BookSummary,
  bookColumns,
  toBookSummary,
} from "../lib/api-schemas/writhub";

export const handlers = apiHandlers(
      apiGet({
        name: "listMyBooks",
        output: z.object({
          books: z.array(BookSummary.extend({ pendingRequests: z.number(), activeReaders: z.number() })),
        }),
        handler: async ({ supabase, userId }) => {
          const [books, requests, permissions] = await Promise.all([
            supabase
              .from("books")
              .select(BOOK_SUMMARY_COLUMNS)
              .eq("author_id", userId)
              .order("updated_at", { ascending: false })
              .order("id")
              .limit(200),
            supabase
              .from("manuscript_access_requests")
              .select("book_id")
              .eq("author_id", userId)
              .eq("status", "requested"),
            supabase
              .from("manuscript_permissions")
              .select("book_id, expires_at")
              .eq("author_id", userId)
              .is("revoked_at", null),
          ]);
          if (books.error) throw books.error;
          if (requests.error) throw requests.error;
          if (permissions.error) throw permissions.error;
          const pending = new Map<string, number>();
          for (const r of requests.data) pending.set(r.book_id, (pending.get(r.book_id) ?? 0) + 1);
          const active = new Map<string, number>();
          const now = Date.now();
          for (const p of permissions.data) {
            if (p.expires_at && new Date(p.expires_at).getTime() <= now) continue;
            active.set(p.book_id, (active.get(p.book_id) ?? 0) + 1);
          }
          return {
            books: books.data.map((row) => ({
              ...toBookSummary(row),
              pendingRequests: pending.get(row.id) ?? 0,
              activeReaders: active.get(row.id) ?? 0,
            })),
          };
        },
      }),
      apiPost({
        name: "createBook",
        input: BookFields,
        output: BookSummary,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("books")
            .insert({ ...bookColumns(input), title: input.title, author_id: userId })
            .select(BOOK_SUMMARY_COLUMNS)
            .single();
          if (error) throw error;
          if (input.authorNotes) {
            const notes = await supabase
              .from("book_notes")
              .insert({ book_id: data.id, author_id: userId, notes: input.authorNotes });
            if (notes.error) throw notes.error;
          }
          return toBookSummary(data);
        },
      }),
    );
