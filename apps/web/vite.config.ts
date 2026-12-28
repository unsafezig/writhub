// Web app build: TanStack Start in SPA mode, published as static files
// (GitHub Pages, custom domain katselin.fi — see ../../.github/workflows/pages.yml).
// Server routes under src/routes/api are compiled but not reachable on static
// hosting; the API itself is served by apps/companion on a Node runtime.
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [
    tsConfigPaths(),
    tailwindcss(),
    tanstackStart({
      spa: {
        enabled: true,
        prerender: {
          outputPath: "/index.html",
        },
      },
      server: { entry: "server" },
    }),
    viteReact(),
  ],
});
