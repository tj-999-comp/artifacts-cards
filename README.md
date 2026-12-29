# Learning Diagrams

勉強用の構成図・アルゴリズム図を、検索・タグ絞り込み付きで閲覧できる静的HTMLギャラリーです。サーバーやデータベースは不要です。

## 図解を追加する

`diagrams/` にHTMLファイルを追加し、`<head>` 内に次のメタ情報を記述します。

```html
<meta name="title" content="Webリクエストの流れ">
<meta name="description" content="DNSからWebサーバーまでを図解します。">
<meta name="date" content="2026-12-18">
<meta name="tags" content="Web, ネットワーク, 基礎">
```

日付は `YYYY-MM-DD` 形式、タグはカンマ区切りです。HTMLは単独で閲覧できる完結したページとして作成してください。サブフォルダー内のHTMLもビルド対象です。

## 開発

Node.js 20以降で実行します。外部依存パッケージはありません。

```bash
npm run build
npm test
npm run preview
```

`npm run build` が `diagrams/` を走査し、一覧用の `dist/diagrams.json` を生成して、静的サイトを `dist/` に出力します。必須メタ情報がない、または日付が不正なHTMLがある場合、ビルドは失敗します。

## Cloudflare Pages

Cloudflare Pagesのビルド設定で、次を指定します。

- Build command: `npm run build`
- Build output directory: `dist`
