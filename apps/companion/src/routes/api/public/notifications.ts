import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/notifications";

export const Route = createFileRoute("/api/public/notifications")({ server: { handlers } });
