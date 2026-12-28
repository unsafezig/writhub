// Companion API server: TanStack Start SSR built for a Node runtime
// (output: .output/server/index.mjs — run with `node`, PORT env respected).
// The apiContractPlugin keeps the phone's generated client
// (apps/mobile/lib/api.gen.ts) in sync with the shared endpoints.
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";

import { apiContractPlugin } from "./scripts/api-contract";

export default defineConfig({
  plugins: [
    tsConfigPaths(),
    tailwindcss(),
    tanstackStart({
      server: { entry: "server" },
    }),
    viteReact(),
    apiContractPlugin(),
  ],
});
