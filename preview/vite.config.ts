// Builds the game as one self-contained HTML file for quick previews (no server needed).
// The production app is the Next.js app in /src/app.
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  root,
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: {
    alias: [
      // No server here: use the browser-only game and editor.
      { find: /^@\/lib\/client$/, replacement: fileURLToPath(new URL("../src/lib/client/local.ts", import.meta.url)) },
      { find: /^@\/lib\/admin$/, replacement: fileURLToPath(new URL("../src/lib/admin/local.ts", import.meta.url)) },
      { find: "@", replacement: fileURLToPath(new URL("../src", import.meta.url)) },
    ],
  },
  define: { "process.env.NEXT_PUBLIC_SITE_URL": JSON.stringify(process.env.NEXT_PUBLIC_SITE_URL ?? "") },
  build: { outDir: "../dist-preview", emptyOutDir: true },
});
