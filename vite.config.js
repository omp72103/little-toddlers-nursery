import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import path from "node:path";

// The app talks to its Base44 backend through same-origin /api calls:
// - on Base44 hosting, /api is served natively,
// - on Vercel, vercel.json rewrites /api/* to the Base44 app,
// - in local dev, this proxy does the same.
const BASE44_APP_URL = process.env.VITE_BASE44_APP_URL || "https://little-toddlers-nursery-fa864c47.base44.app";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  server: { proxy: { "/api": { target: BASE44_APP_URL, changeOrigin: true } } },
  build: { chunkSizeWarningLimit: 1600 },
});
