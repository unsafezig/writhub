import { createFileRoute } from "@tanstack/react-router";
import { handlers } from "@writhub/shared-api/endpoints/read.$versionId";

export const Route = createFileRoute("/api/public/read/$versionId")({ server: { handlers } });
