import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/admin.verifications";

export const Route = createFileRoute("/api/public/admin/verifications")({ server: { handlers } });
