// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import { apiError, apiGet, apiHandlers } from "../lib/api-route";
import { BOOK_SUMMARY_COLUMNS, BookSummary, toBookSummary } from "../lib/api-schemas/writhub";

const PAGE = 30;
const pattern = (value: string) => `%${value.replace(/[%_\\]/g, "")}%`;

export const handlers = apiHandlers(
      apiGet({
        name: "discoverBooks",
        input: z.object({
          q: z.string().trim().max(100).optional(),
          genre: z.string().trim().max(60).optional(),
          language: z.string().trim().max(60).optional(),
          savedOnly: z.boolean().optional(),
          offset: z.number().int().min(0).max(10000).optional(),
        }),
        output: z.object({ books: z.array(BookSummary.extend({ saved: z.boolean() })), nextOffset: z.number().nullable() }),
        handler: async ({ input, supabase, userId }) => {
          // Row-level security already hides every listing from unverified accounts; this gives a clear answer.
          const org = await supabase.rpc("my_org");
          if (org.error) throw org.error;
          if (!org.data) throw apiError(403, "Publisher verification required");
          const saved = await supabase.from("saved_books").select("book_id").eq("user_id", userId).limit(1000);
          if (saved.error) throw saved.error;
          const savedIds = saved.data.map((s) => s.book_id);
          if (input.savedOnly && !savedIds.length) return { books: [], nextOffset: null };
          const offset = input.offset ?? 0;
          let query = supabase
            .from("books")
            .select(BOOK_SUMMARY_COLUMNS)
            .eq("visibility", "discoverable")
            .neq("status", "withdrawn")
            .neq("author_id", userId);
          if (input.q) query = query.ilike("title", pattern(input.q));
          if (input.genre) query = query.ilike("genre", pattern(input.genre));
          if (input.language) query = query.ilike("language", pattern(input.language));
          if (input.savedOnly) query = query.in("id", savedIds);
          const { data, error } = await query
            .order("updated_at", { ascending: false })
            .order("id")
            .range(offset, offset + PAGE - 1);
          if (error) throw error;
          const savedSet = new Set(savedIds);
          return {
            books: data.map((row) => ({ ...toBookSummary(row), saved: savedSet.has(row.id) })),
            nextOffset: data.length === PAGE ? offset + data.length : null,
          };
        },
      }),
    );
