// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import { iso, isoOrNull, rpcFail } from "../lib/api-db";
import { apiGet, apiHandlers, apiPost } from "../lib/api-route";
import { AccessStatus, Material, Ts } from "../lib/api-schemas/writhub";

const Item = z.object({
  id: z.uuid(),
  bookId: z.uuid(),
  bookTitle: z.string(),
  organization: z.string(),
  material: Material,
  interest: z.string(),
  purpose: z.string(),
  message: z.string(),
  status: AccessStatus,
  createdAt: Ts,
  permissionId: z.uuid().nullable(),
  versionId: z.uuid().nullable(),
  expiresAt: Ts.nullable(),
});

const COLUMNS =
  "id, book_id, organization_id, material, interest, purpose, message, status, created_at, author_id, requester_id";

export const handlers = apiHandlers(
      apiGet({
        name: "listRequests",
        output: z.object({ incoming: z.array(Item), outgoing: z.array(Item) }),
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase
            .from("manuscript_access_requests")
            .select(COLUMNS)
            .or(`author_id.eq.${userId},requester_id.eq.${userId}`)
            .order("created_at", { ascending: false })
            .order("id")
            .limit(200);
          if (error) throw error;
          const ids = data.map((r) => r.id);
          const bookIds = [...new Set(data.map((r) => r.book_id))];
          const orgIds = [...new Set(data.map((r) => r.organization_id))];
          const none = { data: [], error: null };
          const [permissions, books, orgs] = await Promise.all([
            ids.length
              ? supabase
                  .from("manuscript_permissions")
                  .select("id, request_id, version_id, expires_at, revoked_at")
                  .in("request_id", ids)
              : none,
            bookIds.length ? supabase.from("books").select("id, title").in("id", bookIds) : none,
            orgIds.length ? supabase.from("organizations").select("id, name").in("id", orgIds) : none,
          ]);
          if (permissions.error) throw permissions.error;
          if (books.error) throw books.error;
          if (orgs.error) throw orgs.error;
          const perm = new Map((permissions.data ?? []).map((p) => [p.request_id, p]));
          const titles = new Map((books.data ?? []).map((b) => [b.id, b.title]));
          const names = new Map((orgs.data ?? []).map((o) => [o.id, o.name]));
          const now = Date.now();
          const items = data.map((r) => {
            const p = perm.get(r.id);
            let status: z.infer<typeof AccessStatus> = r.status;
            const live = Boolean(p && !p.revoked_at && (!p.expires_at || new Date(p.expires_at).getTime() > now));
            if (status === "approved" && p && !p.revoked_at && !live) status = "expired";
            return {
              mine: r.author_id === userId,
              item: {
                id: r.id,
                bookId: r.book_id,
                bookTitle: titles.get(r.book_id) ?? "Book no longer listed",
                organization: names.get(r.organization_id) ?? "Publisher no longer verified",
                material: r.material,
                interest: r.interest,
                purpose: r.purpose,
                message: r.message,
                status,
                createdAt: iso(r.created_at),
                permissionId: p && live ? p.id : null,
                versionId: p && live ? p.version_id : null,
                expiresAt: p && live ? isoOrNull(p.expires_at) : null,
              },
            };
          });
          return {
            incoming: items.filter((i) => i.mine).map((i) => i.item),
            outgoing: items.filter((i) => !i.mine).map((i) => i.item),
          };
        },
      }),
      apiPost({
        name: "requestAccess",
        input: z.object({
          bookId: z.uuid(),
          material: Material,
          interest: z.string().trim().min(1).max(2000),
          purpose: z.string().trim().min(1).max(500),
          message: z.string().trim().max(2000).optional(),
        }),
        output: z.object({ id: z.uuid() }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.rpc("request_access", {
            _book: input.bookId,
            _material: input.material,
            _interest: input.interest,
            _purpose: input.purpose,
            _message: input.message ?? "",
          });
          if (error) rpcFail(error);
          return { id: data as string };
        },
      }),
    );
