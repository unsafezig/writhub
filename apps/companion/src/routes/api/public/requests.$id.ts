import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/requests.$id";

export const Route = createFileRoute("/api/public/requests/$id")({ server: { handlers } });
