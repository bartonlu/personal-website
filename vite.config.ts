import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // The 3D scene chunk is ~1 MB (mostly three.js). It's lazy-loaded after
    // the page text, so the default 500 kB warning isn't useful here.
    chunkSizeWarningLimit: 1200,
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
