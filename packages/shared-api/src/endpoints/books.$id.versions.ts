// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import { countWords, iso } from "../lib/api-db";
import { apiError, apiHandlers, apiPost } from "../lib/api-route";
import { Material, Ts } from "../lib/api-schemas/writhub";

export const handlers = apiHandlers(
      apiPost({
        name: "addManuscriptVersion",
        input: z.object({
          id: z.uuid(),
          label: z.string().trim().min(1).max(120),
          kind: Material,
          content: z.string().min(1).max(1_000_000),
        }),
        output: z.object({ id: z.uuid(), label: z.string(), kind: Material, wordCount: z.number(), createdAt: Ts }),
        handler: async ({ input, supabase, userId }) => {
          const owned = await supabase
            .from("books")
            .select("id")
            .eq("id", input.id)
            .eq("author_id", userId)
            .maybeSingle();
          if (owned.error) throw owned.error;
          if (!owned.data) throw apiError(404, "Book not found");
          const { data, error } = await supabase
            .from("manuscript_versions")
            .insert({
              book_id: input.id,
              author_id: userId,
              label: input.label,
              kind: input.kind,
              content: input.content,
              word_count: countWords(input.content),
            })
            .select("id, label, kind, word_count, created_at")
            .single();
          if (error) throw error;
          return {
            id: data.id,
            label: data.label,
            kind: data.kind,
            wordCount: data.word_count,
            createdAt: iso(data.created_at),
          };
        },
      }),
    );
