import { defineConfig, loadEnv } from "vite";
import solid from "@solidjs/vite-plugin";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiOrigin = env.API_ORIGIN;
  if (!apiOrigin) throw new Error("API_ORIGIN is not set");
  return {
    envPrefix: ["VITE_", "API_"],
    plugins: [solid({ start: true, diagnostics: true })],
    server: {
      port: 3000,
      proxy: { "/api": apiOrigin },
    },
    build: {
      target: "esnext",
      assetsInlineLimit: 0,
    },
  };
});
