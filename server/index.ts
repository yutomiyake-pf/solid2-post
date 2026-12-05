import { serve } from "@hono/node-server";
import { Hono } from "hono";

const apiOrigin = process.env.API_ORIGIN;
if (!apiOrigin) throw new Error("API_ORIGIN is not set");

const url = new URL(apiOrigin);

const app = new Hono();
app.get("/api/health", (c) => c.json({ ok: true }));

serve({ fetch: app.fetch, hostname: url.hostname, port: Number(url.port) }, () => {
  console.log(apiOrigin);
});