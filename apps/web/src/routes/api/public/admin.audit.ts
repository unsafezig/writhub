import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/admin.audit";

export const Route = createFileRoute("/api/public/admin/audit")({ server: { handlers } });
