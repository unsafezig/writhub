import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/publisher-application";

export const Route = createFileRoute("/api/public/publisher-application")({ server: { handlers } });
