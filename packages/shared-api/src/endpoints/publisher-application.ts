// Endpoint handler, shared by apps/web and apps/companion (see packages/shared-api).
import { z } from "zod/v4";
import { rpcFail } from "../lib/api-db";
import { apiHandlers, apiPost } from "../lib/api-route";

const text = (max: number) => z.string().trim().min(1).max(max);

export const handlers = apiHandlers(
      apiPost({
        name: "applyPublisher",
        input: z.object({
          legalName: text(200),
          registrationNumber: text(100),
          country: text(100),
          website: z.url().max(300),
          businessEmail: z.email().max(255),
          address: text(500),
          contactPerson: text(200),
          activities: text(3000),
        }),
        output: z.object({ organizationId: z.uuid() }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.rpc("apply_publisher", {
            _legal_name: input.legalName,
            _registration_number: input.registrationNumber,
            _country: input.country,
            _website: input.website,
            _business_email: input.businessEmail,
            _address: input.address,
            _contact_person: input.contactPerson,
            _activities: input.activities,
          });
          if (error) rpcFail(error);
          return { organizationId: data as string };
        },
      }),
    );
