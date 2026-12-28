// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import { rpcFail } from "../lib/api-db";
import { apiDelete, apiHandlers } from "../lib/api-route";

export const handlers = apiHandlers(
      apiDelete({
        name: "revokePermission",
        input: z.object({ id: z.uuid() }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.rpc("revoke_permission", { _permission: input.id });
          if (error) rpcFail(error);
          return { ok: true };
        },
      }),
    );
