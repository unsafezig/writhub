import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/me";

export const Route = createFileRoute("/api/public/me")({ server: { handlers } });
