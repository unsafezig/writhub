// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import { iso } from "../lib/api-db";
import { apiError, apiGet, apiHandlers } from "../lib/api-route";
import { Ts } from "../lib/api-schemas/writhub";

export const handlers = apiHandlers(
      apiGet({
        name: "listAudit",
        output: z.object({ events: z.array(z.object({ id: z.uuid(), action: z.string(), at: Ts })) }),
        handler: async ({ supabase, userId }) => {
          const admin = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
          if (admin.error) throw admin.error;
          if (!admin.data) throw apiError(403, "Administrators only");
          const { data, error } = await supabase
            .from("audit_logs")
            .select("id, action, created_at")
            .order("created_at", { ascending: false })
            .order("id")
            .limit(50);
          if (error) throw error;
          return { events: data.map((row) => ({ id: row.id, action: row.action, at: iso(row.created_at) })) };
        },
      }),
    );
