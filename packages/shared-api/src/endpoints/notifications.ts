// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import { iso } from "../lib/api-db";
import { apiGet, apiHandlers, apiPost } from "../lib/api-route";
import { Ts } from "../lib/api-schemas/writhub";

export const handlers = apiHandlers(
      apiGet({
        name: "listNotifications",
        output: z.object({
          notifications: z.array(
            z.object({
              id: z.uuid(),
              kind: z.string(),
              title: z.string(),
              body: z.string(),
              bookId: z.uuid().nullable(),
              requestId: z.uuid().nullable(),
              read: z.boolean(),
              createdAt: Ts,
            }),
          ),
        }),
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase
            .from("notifications")
            .select("id, kind, title, body, book_id, request_id, read_at, created_at")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .order("id")
            .limit(60);
          if (error) throw error;
          return {
            notifications: data.map((n) => ({
              id: n.id,
              kind: n.kind,
              title: n.title,
              body: n.body,
              bookId: n.book_id,
              requestId: n.request_id,
              read: Boolean(n.read_at),
              createdAt: iso(n.created_at),
            })),
          };
        },
      }),
      apiPost({
        name: "markNotificationsRead",
        output: z.object({ ok: z.boolean() }),
        handler: async ({ supabase }) => {
          const { error } = await supabase.rpc("mark_notifications_read");
          if (error) throw error;
          return { ok: true };
        },
      }),
    );
