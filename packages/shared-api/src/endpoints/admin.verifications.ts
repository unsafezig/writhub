// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import { iso, rpcFail } from "../lib/api-db";
import { apiError, apiGet, apiHandlers, apiPost } from "../lib/api-route";
import { Ts, VerificationStatus } from "../lib/api-schemas/writhub";

export const handlers = apiHandlers(
      apiGet({
        name: "listVerifications",
        output: z.object({
          applications: z.array(
            z.object({
              organizationId: z.uuid(),
              status: VerificationStatus,
              legalName: z.string(),
              registrationNumber: z.string(),
              country: z.string(),
              website: z.string(),
              businessEmail: z.string(),
              address: z.string(),
              contactPerson: z.string(),
              activities: z.string(),
              decisionNote: z.string(),
              appliedAt: Ts,
            }),
          ),
        }),
        handler: async ({ supabase, userId }) => {
          const admin = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
          if (admin.error) throw admin.error;
          if (!admin.data) throw apiError(403, "Administrators only");
          const { data, error } = await supabase
            .from("publisher_verifications")
            .select(
              "organization_id, legal_name, registration_number, country, website, business_email, address, contact_person, activities, decision_note, created_at",
            )
            .order("created_at", { ascending: false })
            .limit(200);
          if (error) throw error;
          const orgIds = [...new Set(data.map((row) => row.organization_id))];
          const orgs = orgIds.length
            ? await supabase.from("organizations").select("id, status").in("id", orgIds)
            : { data: [], error: null };
          if (orgs.error) throw orgs.error;
          const status = new Map((orgs.data ?? []).map((o) => [o.id, o.status]));
          const seen = new Set<string>();
          const applications = [];
          for (const row of data) {
            const current = status.get(row.organization_id);
            if (seen.has(row.organization_id) || !current) continue;
            seen.add(row.organization_id);
            applications.push({
              organizationId: row.organization_id,
              status: current,
              legalName: row.legal_name,
              registrationNumber: row.registration_number,
              country: row.country,
              website: row.website,
              businessEmail: row.business_email,
              address: row.address,
              contactPerson: row.contact_person,
              activities: row.activities,
              decisionNote: row.decision_note,
              appliedAt: iso(row.created_at),
            });
          }
          return { applications };
        },
      }),
      apiPost({
        name: "reviewVerification",
        input: z.object({
          organizationId: z.uuid(),
          decision: z.enum(["verified", "rejected", "suspended", "revoked"]),
          note: z.string().trim().max(1000).optional(),
        }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.rpc("review_publisher", {
            _org: input.organizationId,
            _status: input.decision,
            _note: input.note ?? "",
          });
          if (error) rpcFail(error);
          return { ok: true };
        },
      }),
    );
