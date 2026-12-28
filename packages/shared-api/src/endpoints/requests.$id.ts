// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import { rpcFail } from "../lib/api-db";
import { apiHandlers, apiPost } from "../lib/api-route";

export const handlers = apiHandlers(
      apiPost({
        name: "decideRequest",
        input: z.object({
          id: z.uuid(),
          approve: z.boolean(),
          versionId: z.uuid().optional(),
          days: z.number().int().min(1).max(365).nullable().optional(),
        }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase }) => {
          // The database function takes null for "no version" and "no expiry"; the generated types omit null.
          const { error } = await supabase.rpc("decide_request", {
            _request: input.id,
            _approve: input.approve,
            _version: (input.versionId ?? null) as unknown as string,
            _days: (input.days ?? null) as unknown as number,
          });
          if (error) rpcFail(error);
          return { ok: true };
        },
      }),
    );
