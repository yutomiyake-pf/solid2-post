import { createForm, Field, Form, reset } from "@formisch/solid/v2";
import { apiOrigin } from "../../config";
import * as v from "valibot";
import { PostSchema } from "../../schemas/post";



const Top = () => {
    const postForm = createForm({
        schema: PostSchema,
    });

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
    };

    return (
        <div>
            <div>
                <Form
                    of={postForm}
                    onSubmit={handleSubmit}
                >
                    <Field of={postForm} path={["body"]}>
                        {(field) => (
                            <div>
                                <textarea
                                    {...field.props}
                                    value={field.input}
                                    placeholder="投稿を入力してください"
                                />
                                {field.errors?.[0] && <p>{field.errors[0]}</p>}
                            </div>
                        )}
                    </Field>
                    <button type="submit" disabled={postForm.isSubmitting}>{postForm.isSubmitting ? "投稿中..." : "投稿"}</button>
                </Form>
            </div>
        </div>
    )
};

export default Top;