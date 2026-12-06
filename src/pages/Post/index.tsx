import { createForm, Field, Form, reset } from "@formisch/solid/v2";
import { useParams } from "@solidjs/router";
import dayjs from "dayjs";
import {
  createEffect,
  createMemo,
  createSignal,
  For,
  Loading,
  refresh,
} from "solid-js";
import * as v from "valibot";
import { apiOrigin } from "../../config";
import { paths } from "../../router";
import { PostSchema } from "../../schemas/post";

type PostItem = {
  id: number;
  body: string;
  likeCount: number;
  createdAt: string;
};

type Reply = {
  id: number;
  postId: number;
  body: string;
  likeCount: number;
  createdAt: string;
};

type ReplyPage = {
  replies: Reply[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

const fetchPost = async (id: string): Promise<PostItem> => {
  const response = await fetch(`${apiOrigin}/api/posts/${id}`);
  if (!response.ok) throw new Error("投稿の取得に失敗しました");
  return response.json();
};

const fetchReplies = async (id: string, page: number): Promise<ReplyPage> => {
  const response = await fetch(`${apiOrigin}/api/posts/${id}/replies?page=${page}`);
  if (!response.ok) throw new Error("返信の取得に失敗しました");
  return response.json();
};

const Post = () => {
  const params = useParams<{ id: string }>();
  const [page, setPage] = createSignal(1);
  const [likedIds, setLikedIds] = createSignal<ReadonlySet<number>>(new Set());
  const [likeCounts, setLikeCounts] = createSignal<Record<number, number>>({});
  const post = createMemo(() => fetchPost(params.id));
  const replies = createMemo(() => fetchReplies(params.id, page()));
  const replyForm = createForm({
    schema: PostSchema,
  });

  const like = async (id: number) => {
    if (likedIds().has(id)) return;
    const nextIds = new Set(likedIds());
    nextIds.add(id);
    setLikedIds(nextIds);
    const response = await fetch(`${apiOrigin}/api/replies/${id}/likes`, {
      method: "POST",
    });
    if (!response.ok) {
      const rollback = new Set(likedIds());
      rollback.delete(id);
      setLikedIds(rollback);
      throw new Error("いいねに失敗しました");
    }
    const updated: Reply = await response.json();
    setLikeCounts({ ...likeCounts(), [id]: updated.likeCount });
  };

  const handleSubmit = async (output: v.InferOutput<typeof PostSchema>) => {
    const response = await fetch(`${apiOrigin}/api/posts/${params.id}/replies`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(output),
    });
    if (!response.ok) {
      throw new Error("返信に失敗しました");
    }
    const created: Reply & { page: number } = await response.json();
    reset(replyForm);
    if (created.page === page()) {
      refresh(replies);
    } else {
      setPage(created.page);
    }
  };

  createEffect(
    () => params.id,
    () => {
      setPage(1);
      reset(replyForm);
    },
  );

  return (
    <main class="page">
      <header class="site-header">
        <a class="site-title" href={paths()}>
          Solid2 投稿
        </a>
      </header>
      <a class="back-link" href={paths()}>
        ← 一覧へ
      </a>
      <Loading fallback={<p class="status">読み込み中...</p>} on={params.id}>
        <article class="card card-post">
          <p class="card-body">{post().body}</p>
          <footer class="card-meta">
            <time datetime={post().createdAt}>
              {dayjs(post().createdAt).format("YYYY/MM/DD HH:mm")}
            </time>
            <span class="like is-static">♡ {post().likeCount}</span>
          </footer>
        </article>
        <h2 class="section-title">返信</h2>
        <Form class="composer composer-reply" of={replyForm} onSubmit={handleSubmit}>
          <Field of={replyForm} path={["body"]}>
            {(field) => (
              <div class="field">
                <textarea
                  {...field.props}
                  class="field-input"
                  value={field.input}
                  placeholder="返信を入力してください"
                />
                {field.errors?.[0] && <p class="field-error">{field.errors[0]}</p>}
              </div>
            )}
          </Field>
          <div class="composer-bar">
            <button class="button" type="submit" disabled={replyForm.isSubmitting}>
              {replyForm.isSubmitting ? "返信中..." : "返信"}
            </button>
          </div>
        </Form>
        <Loading fallback={<p class="status">返信を読み込み中...</p>} on={page()}>
          {replies().total === 0 ? (
            <p class="empty">返信はまだありません</p>
          ) : (
            <div class="stack">
              <For each={replies().replies}>
                {(reply) => (
                  <article class="card">
                    <p class="card-body">{reply.body}</p>
                    <footer class="card-meta">
                      <time datetime={reply.createdAt}>
                        {dayjs(reply.createdAt).format("YYYY/MM/DD HH:mm")}
                      </time>
                      <button
                        type="button"
                        class={["like", { "is-done": likedIds().has(reply.id) }]}
                        disabled={likedIds().has(reply.id)}
                        onClick={() => like(reply.id)}
                      >
                        ♡ {likeCounts()[reply.id] ?? reply.likeCount}
                      </button>
                    </footer>
                  </article>
                )}
              </For>
            </div>
          )}
          {replies().totalPages > 1 && (
            <nav class="pager">
              <button
                type="button"
                disabled={replies().page <= 1}
                onClick={() => setPage(replies().page - 1)}
              >
                前へ
              </button>
              <span>
                {replies().page} / {replies().totalPages}
              </span>
              <button
                type="button"
                disabled={replies().page >= replies().totalPages}
                onClick={() => setPage(replies().page + 1)}
              >
                次へ
              </button>
            </nav>
          )}
        </Loading>
      </Loading>
    </main>
  );
};

export default Post;
