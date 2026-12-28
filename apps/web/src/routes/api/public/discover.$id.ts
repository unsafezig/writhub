import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/discover.$id";

export const Route = createFileRoute("/api/public/discover/$id")({ server: { handlers } });
