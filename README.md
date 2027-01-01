# GENBA-MAP

物流現場向けアプリケーション

## Better Auth の導入

認証基盤に Better Auth を使用します。`lib/auth.ts` が既存の PostgreSQL
接続プールを利用し、`/api/auth/*` で認証 API を提供します。
ブラウザー用クライアントは `lib/auth-client.ts` です。

1. `npm install` を実行します。
2. `.env.local` に `DATABASE_URL`、`BETTER_AUTH_URL`（ローカルでは
   `http://localhost:3000`）、`BETTER_AUTH_SECRET` を設定します。
   秘密鍵は `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`
   で生成し、環境ごとに異なる値を設定します。Gitには登録しません。
3. `npm run db:up`、`npm run db:migrate` を実行します。
4. `npm run auth:check` でスキーマ、未ログイン状態、公開登録の拒否を確認します。

既存の `users` とUUIDを維持し、`auth_sessions`、`auth_accounts`、
`auth_verifications` を追加します。パスワードのハッシュはBetter Authが
`auth_accounts.password` に保存します。既存ユーザーには自動でパスワードを付与しません。
DBの `role` は既存の「システム管理者」「一般」を維持し、一般配車担当は「一般」に対応します。
クライアントからの権限指定は受け付けません。

公開の新規登録は無効です。
初期管理者作成、招待・メール送信、ログイン画面の接続、ページとServer Actionsの
アクセス制御は後続の実装です。現在の画面はまだ認証で保護されていません。

## Cloudflare Workers への公開

アプリ本体は OpenNext（`@opennextjs/cloudflare`）で Cloudflare Workers に載せます。
本番データは Neon の PostgreSQL に置き、Worker からは Hyperdrive 経由で接続します。
マイグレーションだけは Hyperdrive を使わず、Neon へ直接つなぎます。
接続文字列や API トークンは Git に書かず、GitHub Secrets に置きます。

Cloudflare の Workers Builds とは併用しません。デプロイは GitHub Actions だけが行います。

### ローカル確認

1. `npm run db:up` で PostGIS を起動します。
2. `.env.local` に `DATABASE_URL`、`BETTER_AUTH_URL`、`BETTER_AUTH_SECRET` を設定します。
3. `.dev.vars.example` を `.dev.vars` にコピーし、`BETTER_AUTH_SECRET` を設定します。
   preview では `BETTER_AUTH_URL` を preview の URL（既定は `http://localhost:8787`）に合わせます。
4. `npm run db:migrate` を実行します。
5. `npm run preview` で Workers ランタイム上の動作を確認します。
   通常の開発はこれまでどおり `npm run dev` です。`next dev` 中も `DATABASE_URL` を使います。

`wrangler.jsonc` の Hyperdrive は、ローカルでは `localConnectionString` で Docker の
Postgres に繋ぎます。`id` の `00000000000000000000000000000000` は未作成時のプレースホルダです。

### 本番前に用意するもの

Neon、Hyperdrive、GitHub の値は、この変更を `main` にマージする前に用意します。
Secrets が空のまま `main` に入ると、デプロイジョブは失敗します。

1. Neon でプロジェクトを作ります。PostGIS は
   [`db/migrations/001_enable_postgis.sql`](db/migrations/001_enable_postgis.sql)
   が `CREATE EXTENSION IF NOT EXISTS postgis` を実行します。
   接続にはホスト名に `-pooler` が無い直接接続文字列を使います。
2. Hyperdrive を作ります。Neon の直接接続文字列を使い、クエリキャッシュは切ります。

```bash
npx wrangler hyperdrive create genba-map-db \
  --connection-string="postgresql://USER:PASSWORD@HOST/DB?sslmode=require" \
  --caching-disabled
```

Hyperdrive のクエリキャッシュは、書き込み後もしばらく古い `SELECT` 結果を返すことがあります。
ログイン直後のセッション確認や、事故登録直後の一覧が古くならないよう、キャッシュは無効にします。

3. Cloudflare で Workers をデプロイできる API トークンを作ります。
4. GitHub の Settings → Secrets and variables → Actions に次を登録します。

Secrets:

- `NEON_DATABASE_URL`: Neon の直接接続文字列
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `BETTER_AUTH_SECRET`: 32 文字以上の秘密鍵。ローカル用とは別の値にします。

Variables:

- `HYPERDRIVE_ID`: Hyperdrive 作成時に表示された ID
- `BETTER_AUTH_URL`: 公開 URL。例: `https://genba-map.<subdomain>.workers.dev`

### 自動デプロイ

`main` への push で CI のテストが成功すると、GitHub Actions が次の順で実行します。

1. OpenNext で Worker をビルドする
2. `NEON_DATABASE_URL` で Neon に直接つなぎ、`npm run db:migrate` を実行する
3. `HYPERDRIVE_ID` を `wrangler.jsonc` に入れて Cloudflare へデプロイする

`BETTER_AUTH_SECRET` はデプロイ時だけ一時ファイル経由で Worker に渡し、終了後に削除します。
ビルド用の `.env` ファイルには書きません。OpenNext は `.env.local` などの値を Worker の成果物に埋め込むことがあるためです。

マイグレーションは前方互換にしてください。デプロイが途中で失敗すると、DB だけ先に進むことがあります。
新しいマイグレーションは、直前のアプリでも動く変更から入れてください。

### 初回公開時の注意

- [`scripts/bootstrap-admin.ts`](scripts/bootstrap-admin.ts) は、DB に `システム管理者` が1件あることを前提にします。
  新規の Neon DB では、先にそのユーザー行を用意してから初期管理者のパスワードを設定します。
- 公開の新規登録は閉じています。最初の管理者は DB に行を追加し、`npm run auth:bootstrap` でログイン情報を設定します。

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
