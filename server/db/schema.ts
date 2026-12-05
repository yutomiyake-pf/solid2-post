import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const posts = pgTable(
  "posts",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    body: text().notNull(),
    likeCount: integer("like_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check("posts_body_not_empty", sql`char_length(${table.body}) > 0`),
    check("posts_like_count_non_negative", sql`${table.likeCount} >= 0`),
  ],
);

export const replies = pgTable(
  "replies",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    postId: integer("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    body: text().notNull(),
    likeCount: integer("like_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("replies_post_id_created_at_idx").on(table.postId, table.createdAt),
    check("replies_body_not_empty", sql`char_length(${table.body}) > 0`),
    check("replies_like_count_non_negative", sql`${table.likeCount} >= 0`),
  ],
);
