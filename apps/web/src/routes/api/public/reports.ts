import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/reports";

export const Route = createFileRoute("/api/public/reports")({ server: { handlers } });
