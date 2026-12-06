# Solid2 投稿

名前なしで投稿できる掲示板です。投稿への返信といいねができます。返信への返信はありません。

## 技術スタック

| 役割 | 採用 |
| --- | --- |
| UI | [Solid 2](https://v2.solidjs.com)（`solid-js` / `@solidjs/web`） |
| ルーティング | `@solidjs/router` |
| ビルド | Vite（`@solidjs/vite-plugin`） |
| フォーム | Formisch（`@formisch/solid`）+ Valibot |
| API | Hono（`@hono/node-server`） |
| DB | PostgreSQL 19（Docker） |
| ORM | Drizzle ORM + postgres.js |
| 日時 | dayjs |

画面は `http://localhost:3000`、API は `http://127.0.0.1:3001` です。

## 必要なもの

- Node.js（npm）
- Docker

## 環境構築

### 1. 依存関係を入れる

```bash
npm install
```

### 2. 環境変数を置く

プロジェクト直下に `.env` を作ります。

```bash
DATABASE_URL=postgres://app:app@127.0.0.1:5432/posts
API_ORIGIN=http://127.0.0.1:3001
```

`DATABASE_URL` は API と Drizzle Kit が読みます。`API_ORIGIN` は API の待受先で、ブラウザからも参照します。

### 3. PostgreSQL を起動する

```bash
docker compose up -d
```

`127.0.0.1:5432` を使います。別の PostgreSQL が同じポートを掴んでいると起動に失敗します。

### 4. マイグレーションを適用する

```bash
npm run db:migrate
```

スキーマを変えたあとは、次の順で反映します。

```bash
npm run db:generate
npm run db:migrate
```

### 5. 開発サーバーを起動する

```bash
npm run dev
```

Vite（画面）と Hono（API）が同時に起動します。ブラウザで [http://localhost:3000](http://localhost:3000) を開きます。

## スクリプト

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 画面と API を起動する |
| `npm run dev:web` | 画面だけ起動する |
| `npm run dev:api` | API だけ起動する |
| `npm run build` | 画面を `dist/client` にビルドする |
| `npm run serve` | ビルド結果をローカルで配信する |
| `npm run db:generate` | スキーマからマイグレーションを生成する |
| `npm run db:migrate` | マイグレーションを適用する |
| `npm run format` | Prettier で整形する |
