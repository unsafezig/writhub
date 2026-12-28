import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/discover";

export const Route = createFileRoute("/api/public/discover")({ server: { handlers } });
