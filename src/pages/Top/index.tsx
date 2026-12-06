import { createForm, Field, Form, reset } from "@formisch/solid/v2";
import { createSignal } from "solid-js";
import { apiOrigin } from "../../config";
import { paths } from "../../router";
import * as v from "valibot";
import { PostSchema } from "../../schemas/post";
import { PostList } from "./_components/PostList";

const Top = () => {
  const postForm = createForm({
    schema: PostSchema,
  });
  const [reload, setReload] = createSignal(0);

  const handleSubmit = async (output: v.InferOutput<typeof PostSchema>) => {
    const response = await fetch(`${apiOrigin}/api/posts`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(output),
    });
    if (!response.ok) {
      throw new Error("投稿に失敗しました");
    }
    reset(postForm);
    setReload(reload() + 1);
  };

  return (
    <main class="page">
      <header class="site-header">
        <a class="site-title" href={paths()}>
          Solid2 投稿
        </a>
      </header>
      <Form class="composer" of={postForm} onSubmit={handleSubmit}>
        <Field of={postForm} path={["body"]}>
          {(field) => (
            <div class="field">
              <textarea
                {...field.props}
                class="field-input"
                value={field.input}
                placeholder="投稿を入力してください"
              />
              {field.errors?.[0] && <p class="field-error">{field.errors[0]}</p>}
            </div>
          )}
        </Field>
        <div class="composer-bar">
          <button class="button" type="submit" disabled={postForm.isSubmitting}>
            {postForm.isSubmitting ? "投稿中..." : "投稿"}
          </button>
        </div>
      </Form>
      <PostList reload={reload()} />
    </main>
  );
};

export default Top;
