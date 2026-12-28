// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import type { Database } from "../integrations/supabase/types";
import { apiGet, apiHandlers, apiPatch } from "../lib/api-route";
import { Profile, ProfileUpdate, Role, VerificationStatus } from "../lib/api-schemas/writhub";

const COLUMNS =
  "display_name, bio, country, languages, genres, experience, published_works, website, public_fields";

type Row = {
  display_name: string;
  bio: string;
  country: string;
  languages: string[];
  genres: string[];
  experience: string;
  published_works: string;
  website: string;
  public_fields: string[];
};

const toProfile = (row: Row) => ({
  displayName: row.display_name,
  bio: row.bio,
  country: row.country,
  languages: row.languages,
  genres: row.genres,
  experience: row.experience,
  publishedWorks: row.published_works,
  website: row.website,
  publicFields: row.public_fields,
});

export const handlers = apiHandlers(
      apiGet({
        name: "getMe",
        output: z.object({
          id: z.uuid(),
          profile: Profile,
          roles: z.array(Role),
          organization: z
            .object({ id: z.uuid(), name: z.string(), status: VerificationStatus, decisionNote: z.string() })
            .nullable(),
          unreadNotifications: z.number(),
        }),
        handler: async ({ supabase, userId }) => {
          const [profile, roles, org, unread] = await Promise.all([
            supabase.from("profiles").select(COLUMNS).eq("id", userId).single(),
            supabase.from("user_roles").select("role").eq("user_id", userId),
            supabase.from("organizations").select("id, name, status").eq("owner_id", userId).maybeSingle(),
            supabase
              .from("notifications")
              .select("id", { count: "exact", head: true })
              .eq("user_id", userId)
              .is("read_at", null),
          ]);
          if (profile.error) throw profile.error;
          if (roles.error) throw roles.error;
          if (org.error) throw org.error;
          let decisionNote = "";
          if (org.data) {
            const { data } = await supabase
              .from("publisher_verifications")
              .select("decision_note")
              .eq("organization_id", org.data.id)
              .order("created_at", { ascending: false })
              .limit(1)
              .maybeSingle();
            decisionNote = data?.decision_note ?? "";
          }
          return {
            id: userId,
            profile: toProfile(profile.data),
            roles: roles.data.map((r) => r.role),
            organization: org.data ? { ...org.data, decisionNote } : null,
            unreadNotifications: unread.count ?? 0,
          };
        },
      }),
      apiPatch({
        name: "updateProfile",
        input: ProfileUpdate,
        output: Profile,
        handler: async ({ input, supabase, userId }) => {
          const map: Record<string, unknown> = {
            display_name: input.displayName,
            bio: input.bio,
            country: input.country,
            languages: input.languages,
            genres: input.genres,
            experience: input.experience,
            published_works: input.publishedWorks,
            website: input.website,
            public_fields: input.publicFields,
            updated_at: new Date().toISOString(),
          };
          const changes = Object.fromEntries(
            Object.entries(map).filter(([, v]) => v !== undefined),
          ) as Database["public"]["Tables"]["profiles"]["Update"];
          const { data, error } = await supabase
            .from("profiles")
            .update(changes)
            .eq("id", userId)
            .select(COLUMNS)
            .single();
          if (error) throw error;
          return toProfile(data);
        },
      }),
    );
