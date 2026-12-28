// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import { apiDelete, apiHandlers } from "../lib/api-route";

export const handlers = apiHandlers(
      apiDelete({
        name: "deleteAccount",
        output: z.object({ ok: z.boolean() }),
        handler: async ({ userId }) => {
          // Privileged step, scoped to the verified caller: removes the account and everything it owns.
          const { supabaseAdmin } = await import("../integrations/supabase/client.server");
          const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (error) throw error;
          return { ok: true };
        },
      }),
    );
