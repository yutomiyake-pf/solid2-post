import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import * as v from "valibot";
import { PostSchema } from "../src/schemas/post";
import { db } from "./db";
import { posts } from "./db/schema";

const apiOrigin = process.env.API_ORIGIN;
if (!apiOrigin) throw new Error("API_ORIGIN is not set");
const url = new URL(apiOrigin);
const app = new Hono();

app.use("/api/*", cors({ origin: "http://localhost:3000" }));
app.get("/api/health", (c) => c.json({ ok: true }));

app.post("/api/posts", async (c) => {
  const result = v.safeParse(PostSchema, await c.req.json());
  if (!result.success) {
    return c.json({ message: result.issues[0]?.message }, 400);
  }
  const [post] = await db
    .insert(posts)
    .values({ body: result.output.body })
    .returning();
  return c.json(post, 201);
});

serve(
  { fetch: app.fetch, hostname: url.hostname, port: Number(url.port) },
  () => {
    console.log(apiOrigin);
  },
);
