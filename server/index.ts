import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import * as v from "valibot";
import { PostSchema } from "../src/schemas/post";
import { db } from "./db";
import { posts, replies } from "./db/schema";
import { asc, count, desc, eq, sql } from "drizzle-orm";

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

app.get("/api/posts", async (c) => {
  const pageSize = 10;
  const page = Math.max(1, Number(c.req.query("page") ?? 1) || 1);
  const offset = (page - 1) * pageSize;
  const [{ total }] = await db.select({ total: count() }).from(posts);
  const rows = await db
    .select()
    .from(posts)
    .orderBy(desc(posts.createdAt), desc(posts.id))
    .limit(pageSize)
    .offset(offset);

  return c.json({
    posts: rows,
    page,
    pageSize,
    total,
    totalPages: Math.ceil(total / pageSize),
  });
});

app.post("/api/posts/:id/likes", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id < 1) {
    return c.json({ message: "投稿が見つかりません" }, 404);
  }

  const [post] = await db
    .update(posts)
    .set({ likeCount: sql`${posts.likeCount} + 1` })
    .where(eq(posts.id, id))
    .returning();

  if (!post) {
    return c.json({ message: "投稿が見つかりません" }, 404);
  }

  return c.json(post);
});

app.post("/api/replies/:id/likes", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id < 1) {
    return c.json({ message: "返信が見つかりません" }, 404);
  }

  const [reply] = await db
    .update(replies)
    .set({ likeCount: sql`${replies.likeCount} + 1` })
    .where(eq(replies.id, id))
    .returning();

  if (!reply) {
    return c.json({ message: "返信が見つかりません" }, 404);
  }

  return c.json(reply);
});

app.get("/api/posts/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id < 1) {
    return c.json({ message: "投稿が見つかりません" }, 404);
  }

  const [post] = await db.select().from(posts).where(eq(posts.id, id));

  if (!post) {
    return c.json({ message: "投稿が見つかりません" }, 404);
  }

  return c.json(post);
});

app.post("/api/posts/:id/replies", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id < 1) {
    return c.json({ message: "投稿が見つかりません" }, 404);
  }

  const result = v.safeParse(PostSchema, await c.req.json());
  if (!result.success) {
    return c.json({ message: result.issues[0]?.message }, 400);
  }

  const [post] = await db
    .select({ id: posts.id })
    .from(posts)
    .where(eq(posts.id, id));

  if (!post) {
    return c.json({ message: "投稿が見つかりません" }, 404);
  }

  const [reply] = await db
    .insert(replies)
    .values({ postId: id, body: result.output.body })
    .returning();

  const pageSize = 10;
  const [{ total }] = await db
    .select({ total: count() })
    .from(replies)
    .where(eq(replies.postId, id));

  return c.json({ ...reply, page: Math.ceil(total / pageSize) }, 201);
});

app.get("/api/posts/:id/replies", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id < 1) {
    return c.json({ message: "投稿が見つかりません" }, 404);
  }

  const [post] = await db
    .select({ id: posts.id })
    .from(posts)
    .where(eq(posts.id, id));

  if (!post) {
    return c.json({ message: "投稿が見つかりません" }, 404);
  }

  const pageSize = 10;
  const page = Math.max(1, Number(c.req.query("page") ?? 1) || 1);
  const offset = (page - 1) * pageSize;

  const [{ total }] = await db
    .select({ total: count() })
    .from(replies)
    .where(eq(replies.postId, id));

  const rows = await db
    .select()
    .from(replies)
    .where(eq(replies.postId, id))
    .orderBy(asc(replies.createdAt), asc(replies.id))
    .limit(pageSize)
    .offset(offset);

  return c.json({
    replies: rows,
    page,
    pageSize,
    total,
    totalPages: Math.ceil(total / pageSize),
  });
});

serve(
  { fetch: app.fetch, hostname: url.hostname, port: Number(url.port) },
  () => {
    console.log(apiOrigin);
  },
);
