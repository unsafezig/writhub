// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import { apiError, apiHandlers, apiPost } from "../lib/api-route";

export const handlers = apiHandlers(
      apiPost({
        name: "reportUser",
        input: z.object({
          requestId: z.uuid(),
          reason: z.string().trim().min(1).max(2000),
          block: z.boolean().optional(),
        }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          // The reported account is taken from the request the caller is part of, never from the phone.
          const request = await supabase
            .from("manuscript_access_requests")
            .select("author_id, requester_id")
            .eq("id", input.requestId)
            .maybeSingle();
          if (request.error) throw request.error;
          const r = request.data;
          if (!r || (r.author_id !== userId && r.requester_id !== userId)) throw apiError(404, "Request not found");
          const other = r.author_id === userId ? r.requester_id : r.author_id;
          const report = await supabase
            .from("reports")
            .insert({ reporter_id: userId, reported_user_id: other, request_id: input.requestId, reason: input.reason });
          if (report.error) throw report.error;
          if (input.block) {
            const block = await supabase.from("blocks").upsert({ blocker_id: userId, blocked_id: other });
            if (block.error) throw block.error;
          }
          return { ok: true };
        },
      }),
    );
