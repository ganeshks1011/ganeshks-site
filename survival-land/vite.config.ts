import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Static GitHub Pages deploy under /friends-vs-monsters/chapter3/.
// Relative base keeps every asset same-origin and path-independent.
export default defineConfig({
  base: "./",
  root: "src",
  publicDir: "../public",
  plugins: [react()],
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    target: "es2022",
    sourcemap: false,
    chunkSizeWarningLimit: 4096,
  },
});
