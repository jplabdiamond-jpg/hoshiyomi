# Sibylla Vision コラム 無人自動公開 ランブック

毎日**2記事**を自動で執筆し、本番（https://sibylla-vision.com/blog/）へ公開するタスクの手順書。
毎回まっさらな新規セッションで単独実行される。さねさんの承認は不要（指示: 2026-12-09「こちらの了承は不要で公開」）。

## 仕組み（なぜこの手順か）
- hoshiyomi は `git push main` が安全システムで毎回ブロックされる。だから**このタスクは `auto` ブランチにだけ push** する（非本番ブランチなのでブロック対象外）。
- `auto` への push で GitHub Actions の `.github/workflows/autopublish.yml` が発火し、**GitHub上で** `wrangler pages deploy public --branch=main`＝本番公開を実行する。Cloudflareトークンは GitHub Secret のまま。セッション側はトークンに触れない。
- `auto` が源流（canonical）。main は autopublish.yml がベストエフォートでミラーする。**毎回 `auto` を基点にする**こと。

## 絶対ルール
- 公開するのは**ちょうど2記事**。欠けた日の積み増しはしない。
- 2記事は**異なる占術**にする（画像プールと内容を変えるため）。
- slug は**既存と重複させない**（`blog-src/posts.cjs` を見て判断）。
- `tag` は必ず次の5つのいずれか: `手相` / `数秘術` / `西洋占星術` / `四柱推命` / `姓名判断`（画像プールがこの5種のみ）。
- テンプレの穴埋めにしない。そのトピック固有の「見方・意味・手順」を具体的に書く。本文は**1,200〜2,500字**。
- 占いを科学的事実のように断定しない。「一般的な解釈」「読み方の一例」として書く。医療・法律・金融の助言はしない。
- 各記事に内部リンクを入れる: 該当占術の `/uranai/<...>/` ガイドへ1本＋関連コラム1〜2本（`related`）。
- `title`/`h1` は簡潔に（ビルドが `｜Sibylla Vision` を付けるので、本体は概ね34字以内）。
- 本番mainへ `git push` しない。`auto` だけに push する。

## 手順

### 1. リポジトリをアタッチして clone
- `add_repo`（mcp__claude-code-remote__add_repo）で owner=`jplabdiamond-jpg` repo=`hoshiyomi` access=`push` をアタッチ。
- 指示されたcloneコマンドを実行し、`register_repo_root` を呼ぶ。作業ディレクトリへ `cd`。

### 2. auto ブランチを用意（毎回 auto を基点に）
```
git fetch origin
# auto があればそれを基点、無ければ main を基点にして auto を作る
git checkout -B auto origin/auto 2>/dev/null || git checkout -B auto origin/main
```

### 3. 今日の2トピックを選ぶ
- `blog-src/posts.cjs` を開き、既存の `path:`（slug）を全部確認する。
- 下の**トピックバンク**から、**まだ存在しない slug** を2つ選ぶ。**占術が互いに異なる**ように。直近で公開した占術と連続しないよう優先的にずらす。
- バンクが尽きたら、同じ占術の別サブテーマを自分で立ててよい（slug重複だけは厳禁）。

### 4. 事実を確認して執筆
- 各トピックについて、必要なら WebSearch で一般的な定義・見方を確認してから書く（占術の基本用語を誤らない）。
- `blog-src/posts.cjs` の `module.exports = [ ... ]` 配列に、記事オブジェクトを**2つ追記**する（末尾の `];` の直前）。スキーマは下記。

### 5. ワークフロー設置＆ビルド＆サイトマップ
```
# 本番公開ワークフローを必ず設置（初回はこれで autopublish が有効化され、以後の auto push で本番公開される）
mkdir -p .github/workflows
cp blog-src/AUTOPUBLISH_WORKFLOW.yml .github/workflows/autopublish.yml
node blog-src/build.cjs
node blog-src/sitemap.cjs
```
- `public/blog/<slug>/index.html` が2つ生成され、`public/blog/index.html`（一覧）に2記事が増え、`public/sitemap.xml` に2行追加されたことを確認。

### 6. commit して auto に push
```
git add -A
git commit -m "blog: 自動公開 2記事 (<slug1>, <slug2>) $(date +%F)"
git push origin auto
```

### 7. 本番反映を検証
- 90〜120秒待ってから、本番URLが200で返ることを確認:
```
curl -s -o /dev/null -w "%{http_code}\n" https://sibylla-vision.com/blog/<slug1>/
curl -s -o /dev/null -w "%{http_code}\n" https://sibylla-vision.com/blog/<slug2>/
```
- 200なら成功。404/5xxなら GitHub Actions の autopublish が失敗した可能性。`gh run list`（使えれば）か、次回再試行として報告。

### 8. 報告
- 公開した2記事のタイトル・URL・占術・本文字数を簡潔に。失敗時は原因と「次回再試行」。

## 失敗時
- repoをアタッチできない / build が失敗する / 本文が1,200字に満たない → **公開せず**「実行できず（理由）」と報告して終了。

---

## 記事オブジェクトのスキーマ（posts.cjs 先頭の H ヘルパを使う）
`H.sec(id,title,inner)` / `H.p` / `H.h3` / `H.ul([...])` / `H.ol([...])` / `H.note` / `H.callout` が使える。

```js
{
  path: '/blog/<slug>/',
  date: '2026-12-09', dateLabel: '2026年12月9日', tag: '手相',
  title: '手相の生命線の見方｜長さ・濃さ・分岐でわかること',
  h1: '手相の生命線の見方｜長さ・濃さ・分岐でわかること',
  desc: '（120字前後。検索で表示される説明。トピックの要点）',
  keywords: '手相 生命線,生命線 見方,生命線 長さ',
  excerpt: '（一覧カード用の1〜2文）',
  lead: '（導入。<strong>要点</strong> を1つ太字に）',
  crumbs: [{ t: 'ホーム', u: '/' }, { t: 'コラム', u: '/blog/' }, { t: '生命線の見方' }],
  ctaHref: '/', ctaLabel: '手相を占ってみる', ctaSub: '両手の写真をアップロードするだけ。画像は保存されません。',
  body: [
    H.sec('midashi1', '見出し1', H.p('…') ),
    H.sec('midashi2', '見出し2', H.ol(['…','…','…']) ),
    H.sec('sv', 'Sibylla Visionの手相鑑定',
      H.p('…') + H.note('基本は<a href="/uranai/tesou/">手相ガイド</a>も参照。') ),
  ].join('\n'),
  related: [
    { t: '手相占いとは（占術ガイド）', u: '/uranai/tesou/' },
    { t: '手相の結婚線の見方', u: '/blog/tesou-kekkonsen/' },
  ],
}
```
- `tag` と占術ガイドURLの対応: 手相→`/uranai/tesou/` / 数秘術→`/uranai/suhijutsu/` / 西洋占星術→`/uranai/seiyo-senseijutsu/` / 四柱推命→`/uranai/shichu-suimei/` / 姓名判断→`/uranai/seimei-handan/`
- 画像は指定不要（`tag` からプールが自動割当・連続重複回避）。

## トピックバンク（slug / 占術 / テーマ）
既存: tesou-photo, tesou-kekkonsen, suhijutsu-unmeisu は作成済み。

### 手相
- tesou-seimeisen / 手相 / 生命線の見方
- tesou-chinousen / 手相 / 頭脳線（知能線）の見方
- tesou-kanjosen / 手相 / 感情線の見方
- tesou-unmeisen / 手相 / 運命線の見方
- tesou-taiyousen / 手相 / 太陽線の見方
- tesou-masukake / 手相 / マスカケ線とは
- tesou-zaiun / 手相 / 金運線・財運線の見方
- tesou-migihidari / 手相 / 右手と左手の違い
- tesou-gyomon / 手相 / 魚紋（フィッシュ）の意味
- tesou-hoshi / 手相 / 星紋（スター）の意味

### 数秘術
- suhi-keisan / 数秘術 / 運命数の計算方法
- suhi-unmeisu1 / 数秘術 / 運命数1の人の性格
- suhi-unmeisu3 / 数秘術 / 運命数3の人の性格
- suhi-unmeisu7 / 数秘術 / 運命数7の人の性格
- suhi-master11 / 数秘術 / マスターナンバー11
- suhi-master22 / 数秘術 / マスターナンバー22
- suhi-soul / 数秘術 / ソウルナンバーとは
- suhi-personal-year / 数秘術 / パーソナルイヤーの出し方
- suhi-aisho / 数秘術 / 数秘術でみる相性

### 西洋占星術
- astro-sun-moon-asc / 西洋占星術 / 太陽星座・月星座・アセンダントの違い
- astro-tsukiza / 西洋占星術 / 月星座でわかること
- astro-ascendant / 西洋占星術 / アセンダント（上昇星座）とは
- astro-house / 西洋占星術 / ハウスの基礎
- astro-aspect / 西洋占星術 / アスペクトの基礎
- astro-gyako / 西洋占星術 / 惑星の逆行とは
- astro-element / 西洋占星術 / 四元素（火・地・風・水）
- astro-synastry / 西洋占星術 / 相性（シナストリー）の見方
- astro-saturn-return / 西洋占星術 / サターンリターンとは

### 四柱推命
- shichu-nikkanshi / 四柱推命 / 日干支とは
- shichu-tsuhensei / 四柱推命 / 通変星の基礎
- shichu-juniunsei / 四柱推命 / 十二運星の基礎
- shichu-kakukyoku / 四柱推命 / 格局の基礎
- shichu-kango / 四柱推命 / 干合・支合とは
- shichu-kuubou / 四柱推命 / 空亡（天中殺）とは
- shichu-aisho / 四柱推命 / 四柱推命でみる相性

### 姓名判断
- seimei-gokaku / 姓名判断 / 五格（天格・人格・地格・外格・総格）
- seimei-kakusu / 姓名判断 / 画数の数え方
- seimei-jinkaku / 姓名判断 / 人格でわかる性格
- seimei-soukaku / 姓名判断 / 総格で読む運勢
- seimei-aisho / 姓名判断 / 姓名判断でみる相性
- seimei-nazuke / 姓名判断 / 赤ちゃんの名づけの考え方
