# 学びの図解ギャラリー

学習用の図解を掲載する静的ギャラリーです。フレームワークや実行時サービスは不要で、このリポジトリからCloudflare Pagesでビルドできます。

## 図解の追加方法

1. `diagrams/` の下に、小文字でURLに使いやすい名前のフォルダを作成します（例：`diagrams/example-topic/`）。
2. 図解の入口となるHTMLを `index.html` として保存します。画像、スタイルシート、スクリプト、フォントなどの関連ファイルも同じフォルダに置き、相対パスで参照してください。
3. 同じフォルダに `meta.json` を作成します。

   ```json
   {
     "title": "図解のタイトル",
     "description": "読者が学べる内容を簡潔に説明します。",
     "createdAt": "2026-12-30",
     "tags": ["テーマ", "基礎"]
   }
   ```

   作成日は実際の日付を `YYYY-MM-DD` 形式で設定してください。タイトル、説明、作成日、タグが提供された資料から判断できない場合、推測で補わず依頼者に確認してください。
4. `npm run build` を実行し、ギャラリー上で図解を確認します。ビルド時に必須のメタ情報とHTMLファイルを検証し、公開用の `dist/` フォルダを生成します。
5. `main` ブランチにコミットしてpushします。リポジトリがCloudflare PagesのGit連携に接続されていれば、ビルドとデプロイが実行されます。Cloudflare Pagesで結果を確認し、状態と公開URLを報告してください。

HTMLの整形から公開確認までの詳しい手順は `.agents/skills/register-learning-diagram/SKILL.md` を参照してください。

## ビルドとプレビュー

Node.js 18以降が必要です。npmパッケージへの依存はありません。

```sh
npm run build
npm run preview
```

プレビューサーバーは `dist/` を `http://localhost:4173` で配信します。

## Cloudflare Pagesの設定

GitHubリポジトリをCloudflare Pagesに接続し、次のように設定してください。

- 本番ブランチ：`main`
- ビルドコマンド：`npm run build`
- ビルド出力ディレクトリ：`dist`
- ルートディレクトリ：`/`

`main` にコミットがpushされると再デプロイされます。Cloudflareのアカウント識別子や認証情報は、このリポジトリに保存しません。

## フォルダ構成

```text
diagrams/<slug>/index.html   図解本体と関連ファイル
diagrams/<slug>/meta.json    一覧表示用の共通メタ情報
scripts/build.mjs            図解を検証してdist/を生成
```
