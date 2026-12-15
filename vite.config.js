import { existsSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  define: {
    __TEAM_FILES__: JSON.stringify(
      [
        "sumario.pdf",
        "equipo/alejandro.webp",
        "equipo/carlos.webp",
        "equipo/fernando.webp",
      ].filter((file) => existsSync("public/" + file)),
    ),
  },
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
