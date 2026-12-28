import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/books.$id.versions";

export const Route = createFileRoute("/api/public/books/$id/versions")({ server: { handlers } });
