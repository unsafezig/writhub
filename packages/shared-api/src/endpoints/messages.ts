// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import { iso, rpcFail } from "../lib/api-db";
import { apiGet, apiHandlers, apiPost } from "../lib/api-route";
import { Ts } from "../lib/api-schemas/writhub";

export const handlers = apiHandlers(
      apiGet({
        name: "listMessages",
        input: z.object({ requestId: z.uuid() }),
        output: z.object({
          messages: z.array(z.object({ id: z.uuid(), body: z.string(), mine: z.boolean(), createdAt: Ts })),
        }),
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("messages")
            .select("id, body, sender_id, created_at")
            .eq("request_id", input.requestId)
            .order("created_at", { ascending: false })
            .order("id")
            .limit(200);
          if (error) throw error;
          return {
            messages: data
              .reverse()
              .map((m) => ({ id: m.id, body: m.body, mine: m.sender_id === userId, createdAt: iso(m.created_at) })),
          };
        },
      }),
      apiPost({
        name: "sendMessage",
        input: z.object({ requestId: z.uuid(), body: z.string().trim().min(1).max(4000) }),
        output: z.object({ id: z.uuid() }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.rpc("send_message", { _request: input.requestId, _body: input.body });
          if (error) rpcFail(error);
          return { id: data as string };
        },
      }),
    );
