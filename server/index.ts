import { serve } from "@hono/node-server";
import { Hono } from "hono";
const app = new Hono();
app.get("/api/health", (c) => c.json({ ok: true }));
serve({ fetch: app.fetch, port: 3001, hostname: "127.0.0.1" }, (info) => {
  console.log(`http://${info.address}:${info.port}`);
});