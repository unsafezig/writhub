// Node runtime entry for the companion API server.
// The TanStack Start build emits a fetch handler (dist/server/server.js);
// srvx bridges it to a plain Node HTTP server. Run after `npm run build`:
//
//   PORT=3000 node server-node.mjs
import { serve } from "srvx";

import handler from "./dist/server/server.js";

const port = Number(process.env.PORT ?? 3000);
const hostname = process.env.HOST ?? "0.0.0.0";

serve({
  port,
  hostname,
  fetch: (request) => handler.fetch(request, {}, {}),
});
