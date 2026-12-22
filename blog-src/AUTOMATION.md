# Sibylla Vision コラム 自動公開（Free BizDoc方式）

> 2026-12-22: 別枠で長編シリーズ「世界の占い・魔術・呪術」を3日に1本公開する仕組みを追加（`blog-src/WORLD.md`）。下の月水金の通常コラムとは在庫も状態も別。

週3記事（月・水・金 JST 09:00に1本ずつ）を**GitHub Actions の cron が自動公開**する（2026-12-21 に1日2本から変更）。Claude（人）の仕事は**記事を書いて在庫に積み、mainへpushする**だけ。以降の公開・デプロイ・一覧/サイトマップ更新・検索通知は全自動。

## 仕組み
- **在庫（キュー）**= `blog-src/posts.cjs` にあるが `blog-src/published.json` に未掲載の記事。ファイルの並び順に公開される。
- **公開ログ** `blog-src/published.json` = `{ "/blog/<slug>/": "YYYY-MM-DD" }`。ここに載った記事だけが本番に出る（日付はここが正）。
- **状態** `blog-src/publish-state.json` = `{ day, count }`。1日の公開本数を管理。
- **毎日の自動公開** `.github/workflows/auto-publish.yml`（cron `0 0 * * *` = JST 09:00）が:
  1. `node blog-src/publish.cjs` … 公開日（月・水・金）だけ、在庫から **1本** を公開ログへ登録（`MAX_PER_DAY=1`、`PUBLISH_WEEKDAYS=[1,3,5]`）
  2. `node blog-src/build.cjs` + `node blog-src/sitemap.cjs` … 公開ログ基準で再生成
     - build.cjs は記事ページ・一覧に加えて、トップ（`public/index.html` の `home-latest` マーカー間＝新着記事6本）と各占術ガイド（`public/uranai/*/index.html` の `related-posts` マーカー間＝同じ占術の関連記事）も公開ログ基準で差し替える。
     - 記事オブジェクトの任意キー：`modified`（YYYY-MM-DD、dateModified と「更新」表示）、`faq`（[{q,a}]、本文末のFAQとFAQPage構造化データ）。`related` の未公開記事リンクは自動で出さない。
  3. 公開があれば `wrangler pages deploy public --branch=main`（本番）→ 状態を **bot commit** → IndexNow通知
- **push即デプロイ** `.github/workflows/deploy.yml` は従来どおり（コード/デザイン反映）。

> 自動公開は bot（GitHub Actions）実行なので人の承認は不要。**人が手でmainへpushする時だけ**「sibylla-vision.com の本番にpushして反映OK」の明示承認が要る。

## 在庫の補充（Claudeの作業）
1. `blog-src/AUTOPUBLISH.md` のトピックバンクから未公開slugを選ぶ（`published.json` と `posts.cjs` を確認）。
2. `blog-src/posts.cjs` の配列末尾（`];` の直前）に記事オブジェクトを追記（スキーマは posts.cjs 先頭の H ヘルパ参照）。`date` は書いても無視される（公開日はcronが付与）。`tag` は 手相/数秘術/西洋占星術/四柱推命/姓名判断 のいずれか。本文1,200字以上、内部リンク＋CTA、テンプレ量産にしない。
3. mainへ push（本人の明示承認）。以降 cron が週3本で自動公開。本文は2,500字以上を目安に、確かめられる事実には出典を付ける。

## 在庫の確認
```
node -e "const a=require('./blog-src/posts.cjs'),p=require('./blog-src/published.json');const q=a.filter(x=>!p[x.path]);console.log('在庫',q.length,'本 ≒',Math.floor(q.length/3),'週分');q.forEach(x=>console.log(' -',x.path,x.tag))"
```
在庫が尽きると自動公開は止まる（事故ではない）。残りが少なくなったら「コラムを補充して」で追記する。

## テスト
GitHub の Actions → `auto-publish-blog` → **Run workflow** → `mode=force` で在庫から今すぐ1本公開して動作確認できる。

## IndexNow
キー `64697cb3...2122` を `public/<key>.txt` に設置済み。公開時に当該URLと一覧を通知してクロールを前倒しする。
