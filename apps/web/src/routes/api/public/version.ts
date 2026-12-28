import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/version";

export const Route = createFileRoute("/api/public/version")({ server: { handlers } });
