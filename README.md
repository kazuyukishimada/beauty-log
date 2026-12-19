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

## E2E テスト

課金（プラン切替）とプラン制限を中心に、Playwright で画面と API を通しで確認します。

```bash
npx supabase start          # ローカルの Supabase を起動（Docker が必要）
npx playwright install chromium
npm run test:e2e            # next build → next start してテストを実行
```

- テストはローカル Supabase の公開デモキーを使います（本番の値は使いません）
- `NEXT_PUBLIC_ENABLE_DEV_PLAN_TOGGLE=true` でビルドし、課金連携の代わりに開発用プラン切替を使います
- PR（develop / main 向け）では GitHub Actions の `E2E` ワークフローで自動実行します
