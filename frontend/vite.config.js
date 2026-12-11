import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// API calls to /api are forwarded to the Django backend on port 8000.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    allowedHosts: [".vercel.run", ".v0.build"],
    proxy: {
      "/api": { target: "http://127.0.0.1:8000", changeOrigin: true },
    },
  },
});
