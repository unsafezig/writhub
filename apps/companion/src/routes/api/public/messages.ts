import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/messages";

export const Route = createFileRoute("/api/public/messages")({ server: { handlers } });
