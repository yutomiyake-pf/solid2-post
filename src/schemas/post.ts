import * as v from "valibot";
export const PostSchema = v.object({
  body: v.pipe(
    v.string(),
    v.trim(),
    v.nonEmpty("本文を入力してください"),
    v.maxLength(1000, "1000文字以内にしてください"),
  ),
});
