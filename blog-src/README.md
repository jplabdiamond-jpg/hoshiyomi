# コラム（ブログ）生成ツール

`public/blog/` 以下の静的HTML（コラム一覧＋記事ページ）を生成します。
※ このフォルダは配信対象外（Cloudflare Pages は `public/` のみ配信）。生成物＝`public/blog/**` をコミットします。

## 使い方
1. 記事を追加・編集 → `blog-src/posts.cjs` の配列に記事オブジェクトを足す
2. 生成 → リポジトリ直下で `node blog-src/build.cjs`
3. `public/sitemap.xml` に新URL（`/blog/<slug>/`）を追記
4. dev へ push → プレビュー確認 → 本番は承認後に main へ

## サムネイル/ヒーロー画像（使い回しプール）
- 実体＝ショート動画から書き出したスクリーンショット。`public/blog/img/pool/` に保存
  - `palm-1..3`（手相の手スキャン）／`numerology-1..3`（数秘の数字）／`astro-1..3`（十二星座ホイール）／`bazi-1..3`（陰陽ホイール）／`seimei-1..3`（姓名の金文字）
- 追加で書き出す場合: `ffmpeg -ss <秒> -i public/<name>-scan.mp4 -frames:v 1 -q:v 2 public/blog/img/pool/<name>-N.jpg`
- 記事オブジェクトに `image` を**書かなければ**、`build.cjs` の `POOL` から記事の `tag`（または `pool` キー）に応じて自動割り当て。
  - 各占術プールを順送りで使い、記事リスト上で**連続して同じ画像にならない**よう調整（`assignImage`）。
  - 特定画像を固定したいときだけ記事に `image: '/blog/img/pool/xxx.jpg'` を明示。

## 記事オブジェクトの主なキー
`path`（/blog/<slug>/）, `title`, `h1`, `desc`, `excerpt`, `lead`, `tag`（占術名＝プール選択に使用）, `date`/`dateLabel`, `crumbs`, `body`（HTML）, `related`, `ctaHref`/`ctaLabel`/`ctaSub`, 任意で `pool`・`image`・`imageAlt`。
