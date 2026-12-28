import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/account";

export const Route = createFileRoute("/api/public/account")({ server: { handlers } });
