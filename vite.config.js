import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  appType: "mpa",
  server: {
    fs: {
      allow: ["src", "public", "index.html", "node_modules"],
      deny: [
        "**/docs/**",
        "**/research/**",
        "**/*.sqlite*",
        "**/.git/**",
        "**/.env*",
        "**/*.{crt,pem}",
      ],
    },
  },
  plugins: [react()],
  optimizeDeps: { exclude: ["lenis"] },
});
