import { defineConfig } from "vite";
import { copyFile } from "node:fs/promises";
import path from "node:path";

const port = Number(process.env.PORT || 5173);
const root = import.meta.dirname;
const output = path.join(root, "dist/public");

const copyStandaloneAssets = {
  name: "copy-standalone-assets",
  async closeBundle() {
    await Promise.all([
      copyFile(path.join(root, "script.js"), path.join(output, "script.js")),
      copyFile(path.join(root, "cv.pdf"), path.join(output, "cv.pdf")),
    ]);
  },
};

export default defineConfig({
  base: process.env.BASE_PATH || "/",
  root,
  plugins: [copyStandaloneAssets],
  build: {
    outDir: "dist/public",
    emptyOutDir: true,
  },
  server: {
    host: "0.0.0.0",
    port,
    strictPort: true,
    allowedHosts: true,
  },
  preview: {
    host: "0.0.0.0",
    port,
    allowedHosts: true,
  },
});