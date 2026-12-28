// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import { iso, isoOrNull } from "../lib/api-db";
import { apiDelete, apiError, apiGet, apiHandlers, apiPatch } from "../lib/api-route";
import {
  BOOK_SUMMARY_COLUMNS,
  BookFields,
  BookSummary,
  Material,
  Ts,
  bookColumns,
  toBookSummary,
} from "../lib/api-schemas/writhub";

const Detail = BookSummary.extend({
  secondaryGenres: z.array(z.string()),
  synopsis: z.string(),
  targetAudience: z.string(),
  completionPercent: z.number().nullable(),
  authorNotes: z.string(),
  versions: z.array(
    z.object({ id: z.uuid(), label: z.string(), kind: Material, wordCount: z.number(), createdAt: Ts }),
  ),
  readers: z.array(
    z.object({
      permissionId: z.uuid(),
      organization: z.string(),
      versionId: z.uuid(),
      purpose: z.string(),
      grantedAt: Ts,
      expiresAt: Ts.nullable(),
      active: z.boolean(),
    }),
  ),
  activity: z.array(z.object({ id: z.uuid(), organization: z.string(), versionId: z.uuid(), at: Ts })),
});

export const handlers = apiHandlers(
      apiGet({
        name: "getBook",
        input: z.object({ id: z.uuid() }),
        output: Detail,
        handler: async ({ input, supabase, userId }) => {
          const book = await supabase
            .from("books")
            .select(`${BOOK_SUMMARY_COLUMNS}, secondary_genres, synopsis, target_audience, completion_percent`)
            .eq("id", input.id)
            .eq("author_id", userId)
            .maybeSingle();
          if (book.error) throw book.error;
          if (!book.data) throw apiError(404, "Book not found");
          const [notes, versions, permissions, logs] = await Promise.all([
            supabase.from("book_notes").select("notes").eq("book_id", input.id).maybeSingle(),
            supabase
              .from("manuscript_versions")
              .select("id, label, kind, word_count, created_at")
              .eq("book_id", input.id)
              .order("created_at", { ascending: false }),
            supabase
              .from("manuscript_permissions")
              .select("id, organization_id, version_id, purpose, granted_at, expires_at, revoked_at")
              .eq("book_id", input.id)
              .eq("author_id", userId)
              .order("granted_at", { ascending: false })
              .limit(100),
            supabase
              .from("manuscript_access_logs")
              .select("id, organization_id, version_id, accessed_at")
              .eq("book_id", input.id)
              .eq("author_id", userId)
              .order("accessed_at", { ascending: false })
              .limit(30),
          ]);
          if (notes.error) throw notes.error;
          if (versions.error) throw versions.error;
          if (permissions.error) throw permissions.error;
          if (logs.error) throw logs.error;
          const orgIds = [
            ...new Set([...permissions.data.map((p) => p.organization_id), ...logs.data.map((l) => l.organization_id)]),
          ];
          const orgs = orgIds.length
            ? await supabase.from("organizations").select("id, name").in("id", orgIds)
            : { data: [], error: null };
          if (orgs.error) throw orgs.error;
          const names = new Map((orgs.data ?? []).map((o) => [o.id, o.name]));
          const orgName = (id: string) => names.get(id) ?? "Publisher no longer verified";
          const now = Date.now();
          return {
            ...toBookSummary(book.data),
            secondaryGenres: book.data.secondary_genres,
            synopsis: book.data.synopsis,
            targetAudience: book.data.target_audience,
            completionPercent: book.data.completion_percent,
            authorNotes: notes.data?.notes ?? "",
            versions: versions.data.map((v) => ({
              id: v.id,
              label: v.label,
              kind: v.kind,
              wordCount: v.word_count,
              createdAt: iso(v.created_at),
            })),
            readers: permissions.data.map((p) => ({
              permissionId: p.id,
              organization: orgName(p.organization_id),
              versionId: p.version_id,
              purpose: p.purpose,
              grantedAt: iso(p.granted_at),
              expiresAt: isoOrNull(p.expires_at),
              active: !p.revoked_at && (!p.expires_at || new Date(p.expires_at).getTime() > now),
            })),
            activity: logs.data.map((l) => ({
              id: l.id,
              organization: orgName(l.organization_id),
              versionId: l.version_id,
              at: iso(l.accessed_at),
            })),
          };
        },
      }),
      apiPatch({
        name: "updateBook",
        input: BookFields.partial().extend({ id: z.uuid() }),
        output: BookSummary,
        handler: async ({ input, supabase, userId }) => {
          const { id, authorNotes, ...fields } = input;
          const { data, error } = await supabase
            .from("books")
            .update({ ...bookColumns(fields), updated_at: new Date().toISOString() })
            .eq("id", id)
            .eq("author_id", userId)
            .select(BOOK_SUMMARY_COLUMNS)
            .maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Book not found");
          if (authorNotes !== undefined) {
            const notes = await supabase
              .from("book_notes")
              .upsert({ book_id: id, author_id: userId, notes: authorNotes });
            if (notes.error) throw notes.error;
          }
          return toBookSummary(data);
        },
      }),
      apiDelete({
        name: "deleteBook",
        input: z.object({ id: z.uuid() }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("books")
            .delete()
            .eq("id", input.id)
            .eq("author_id", userId)
            .select("id");
          if (error) throw error;
          if (!data.length) throw apiError(404, "Book not found");
          return { ok: true };
        },
      }),
    );
