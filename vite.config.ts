import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Vite config — https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const isDev = mode === "development";

  return {
    base: "/",
    build: {
      sourcemap: isDev ? "inline" : false,
      minify: !isDev,
      rollupOptions: {
        input: {
          main: path.resolve(import.meta.dirname, "index.html"),
          kit: path.resolve(import.meta.dirname, "kit.html"),
        },
      },
    },
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },
    server: {
      host: "0.0.0.0",
      port: parseInt(process.env.PORT || "5173"),
      strictPort: Boolean(process.env.PORT),
      proxy: {
        "/api": {
          target: process.env.VITE_PROXY_TARGET || "http://localhost:3000",
          changeOrigin: true,
        },
      },
      watch: {
        ignored: ["**/server/**"],
      },
    },
    preview: {
      host: "0.0.0.0",
      port: parseInt(process.env.PORT || "5173"),
    },
  };
});
