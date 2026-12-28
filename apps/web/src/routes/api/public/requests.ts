import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/requests";

export const Route = createFileRoute("/api/public/requests")({ server: { handlers } });
