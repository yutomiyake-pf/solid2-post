import { createEffect, createMemo, createSignal, For, Loading, refresh } from "solid-js";
import { apiOrigin } from "../../../../config";
import { paths } from "../../../../router";
import dayjs from "dayjs";

type Post = {
  id: number;
  body: string;
  likeCount: number;
  createdAt: string;
};

type PostPage = {
  posts: Post[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

const fetchPosts = async (page: number): Promise<PostPage> => {
  const response = await fetch(`${apiOrigin}/api/posts?page=${page}`);
  if (!response.ok) throw new Error("投稿の取得に失敗しました");
  return response.json();
};

export const PostList = (props: { reload: number }) => {
  const [page, setPage] = createSignal(1);
  const result = createMemo(() => fetchPosts(page()));

  createEffect(
    () => props.reload,
    (reload) => {
      if (reload === 0) return;
      if (page() === 1) refresh(result);
      else setPage(1);
    },
  );
  const [likedIds, setLikedIds] = createSignal<ReadonlySet<number>>(new Set());
  const [likeCounts, setLikeCounts] = createSignal<Record<number, number>>({});

  const like = async (id: number) => {
    if (likedIds().has(id)) return;
    const nextIds = new Set(likedIds());
    nextIds.add(id);
    setLikedIds(nextIds);
    const response = await fetch(`${apiOrigin}/api/posts/${id}/likes`, {
      method: "POST",
    });
    if (!response.ok) {
      const rollback = new Set(likedIds());
      rollback.delete(id);
      setLikedIds(rollback);
      throw new Error("いいねに失敗しました");
    }
    const updated: Post = await response.json();
    setLikeCounts({ ...likeCounts(), [id]: updated.likeCount });
  };

  return (
    <Loading fallback={<p class="status">読み込み中...</p>} on={page()}>
      {result().total === 0 ? (
        <p class="empty">投稿はまだありません</p>
      ) : (
        <div class="stack">
          <For each={result().posts}>
            {(post) => (
              <article class="card">
                <a class="card-body" href={paths.posts(post.id)}>
                  {post.body}
                </a>
                <footer class="card-meta">
                  <time datetime={post.createdAt}>
                    {dayjs(post.createdAt).format("YYYY/MM/DD HH:mm")}
                  </time>
                  <button
                    type="button"
                    class={["like", { "is-done": likedIds().has(post.id) }]}
                    disabled={likedIds().has(post.id)}
                    onClick={() => like(post.id)}
                  >
                    ♡ {likeCounts()[post.id] ?? post.likeCount}
                  </button>
                </footer>
              </article>
            )}
          </For>
        </div>
      )}
      {result().totalPages > 1 && (
        <nav class="pager">
          <button
            type="button"
            disabled={result().page <= 1}
            onClick={() => setPage(result().page - 1)}
          >
            前へ
          </button>
          <span>
            {result().page} / {result().totalPages}
          </span>
          <button
            type="button"
            disabled={result().page >= result().totalPages}
            onClick={() => setPage(result().page + 1)}
          >
            次へ
          </button>
        </nav>
      )}
    </Loading>
  );
};
