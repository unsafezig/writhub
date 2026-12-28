import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/books.$id";

export const Route = createFileRoute("/api/public/books/$id")({ server: { handlers } });
