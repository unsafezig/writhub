import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/permissions.$id";

export const Route = createFileRoute("/api/public/permissions/$id")({ server: { handlers } });
