// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import { iso, isoOrNull, rpcFail } from "../lib/api-db";
import { apiGet, apiHandlers } from "../lib/api-route";
import { Material, Ts } from "../lib/api-schemas/writhub";

export const handlers = apiHandlers(
      apiGet({
        name: "readManuscript",
        input: z.object({ versionId: z.uuid() }),
        output: z.object({
          title: z.string(),
          label: z.string(),
          kind: Material,
          content: z.string(),
          // The publisher shown on the page; null when the author reads their own work.
          reader: z.string().nullable(),
          accessedAt: Ts,
          expiresAt: Ts.nullable(),
        }),
        handler: async ({ input, supabase }) => {
          // Permission is checked and the read recorded inside this database function on every call.
          const { data, error } = await supabase.rpc("read_manuscript", { _version: input.versionId });
          if (error) rpcFail(error);
          const d = data as {
            title: string;
            label: string;
            kind: "sample" | "full";
            content: string;
            reader: string | null;
            accessed_at: string;
            expires_at: string | null;
          };
          return {
            title: d.title,
            label: d.label,
            kind: d.kind,
            content: d.content,
            reader: d.reader,
            accessedAt: iso(d.accessed_at),
            expiresAt: isoOrNull(d.expires_at),
          };
        },
      }),
    );
