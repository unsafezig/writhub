import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/books";

export const Route = createFileRoute("/api/public/books")({ server: { handlers } });
