// Sibylla Vision コラム（ブログ）生成。出力の静的HTMLのみ public/blog/ にコミットする。
const fs = require('fs');
const path = require('path');
const OUT = require('path').join(__dirname, '..', 'public');
const ORIGIN = 'https://sibylla-vision.com';

const SIGIL = `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<circle cx="24" cy="24" r="22" stroke="currentColor" stroke-width="0.8" opacity="0.5"/>
<path d="M6 24C12 16 18 14 24 14C30 14 36 16 42 24C36 32 30 34 24 34C18 34 12 32 6 24Z" stroke="currentColor" stroke-width="1.1"/>
<circle cx="24" cy="24" r="5.4" stroke="currentColor" stroke-width="1.1"/>
<path d="M24 10.5V5M24 43V37.5M24 24L24 24" stroke="currentColor" stroke-width="1" stroke-linecap="round"/>
<path d="M24 17.2L25.4 22.6L30.8 24L25.4 25.4L24 30.8L22.6 25.4L17.2 24L22.6 22.6L24 17.2Z" fill="currentColor"/></svg>`;

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Shippori+Mincho:wght@500;600;700&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap" rel="stylesheet" />`;

const URANAI = [
  { t: '西洋占星術', u: '/uranai/seiyo-senseijutsu/' },
  { t: '四柱推命', u: '/uranai/shichu-suimei/' },
  { t: 'タロット', u: '/uranai/tarot/' },
  { t: '姓名判断', u: '/uranai/seimei-handan/' },
  { t: '数秘術', u: '/uranai/suhijutsu/' },
  { t: '手相', u: '/uranai/tesou/' },
  { t: '風水', u: '/uranai/fusui/' },
];
const SERVICE = [
  { t: 'コラム一覧', u: '/blog/' },
  { t: 'Sibylla Visionとは', u: '/about/' },
  { t: '使い方', u: '/guide/' },
  { t: '料金', u: '/pricing/' },
  { t: 'よくある質問', u: '/faq/' },
];

function crumbsHtml(items) {
  return items.map((c, i) => {
    const last = i === items.length - 1;
    const el = last ? `<span>${c.t}</span>` : `<a href="${c.u}">${c.t}</a>`;
    return (i > 0 ? '<span class="sep">›</span>' : '') + el;
  }).join('');
}
function breadcrumbLd(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem', position: i + 1, name: c.t, ...(c.u ? { item: ORIGIN + c.u } : {})
    }))
  };
}
function footer() {
  const col = (title, links) =>
    `<div class="foot-col"><h4>${title}</h4><ul>${links.map(l => `<li><a href="${l.u}">${l.t}</a></li>`).join('')}</ul></div>`;
  return `<footer class="site-footer"><div class="foot-inner">
<div class="foot-grid">
${col('コラム・サービス', SERVICE)}
${col('占術ガイド', [{ t: '占術ガイド一覧', u: '/uranai/' }, ...URANAI])}
${col('鑑定をはじめる', [{ t: '無料で占う', u: '/' }, { t: '占い師向けプラン', u: '/pro/' }])}
</div>
<p class="foot-note"><span class="cw">SIBYLLA VISION</span> — 占い・統計・風水を重ね、これからの転機を読み解くAI鑑定。<br>鑑定は自己理解のための参考です。医療・法律・金融などの専門的判断を置き換えるものではありません。大切な判断はご自身で行ってください。</p>
</div></footer>`;
}
function head(p, ogType) {
  const url = ORIGIN + p.path;
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<title>${p.title}｜Sibylla Vision（シビラビジョン）</title>
<meta name="description" content="${p.desc}" />
<link rel="canonical" href="${url}" />
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" />
<meta name="author" content="Sibylla Vision" />
${p.keywords ? `<meta name="keywords" content="${p.keywords}" />\n` : ''}<meta property="og:type" content="${ogType}" />
<meta property="og:site_name" content="Sibylla Vision" />
<meta property="og:locale" content="ja_JP" />
<meta property="og:url" content="${url}" />
<meta property="og:title" content="${p.title}｜Sibylla Vision" />
<meta property="og:description" content="${p.desc}" />
<meta property="og:image" content="${ORIGIN}/og-image.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${p.title}｜Sibylla Vision" />
<meta name="twitter:description" content="${p.desc}" />
<link rel="icon" href="/favicon.ico" sizes="any" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<meta name="theme-color" content="#0b0d17" />
${FONTS}
<link rel="stylesheet" href="/content.css" />
<script type="application/ld+json">
${JSON.stringify(p.ld, null, 2)}
</script>
</head>
<body>
<div class="grain" aria-hidden="true"></div>
<div class="vignette" aria-hidden="true"></div>

<header class="site-header">
  <a class="brand" href="/" aria-label="Sibylla Vision ホーム">
    <span class="sigil">${SIGIL}</span>
    <span class="wm">SIBYLLA<span>VISION</span></span>
  </a>
</header>
<div class="hrule" aria-hidden="true"><span></span><i>✦</i><span></span></div>

<nav class="crumbs" aria-label="パンくずリスト">${crumbsHtml(p.crumbs)}</nav>
`;
}

function write(relPath, html) {
  const dir = path.join(OUT, relPath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
  console.log('wrote', relPath);
}

// ---- 記事定義 ----
const ALLPOSTS = require('./posts.cjs');
// 公開ログ：published.json に載っている記事だけを本番に出す（= 自動公開の在庫管理）。
// 日付はログの値を正とする（posts.cjs 側の date は無視）。
const PUBLISHED = JSON.parse(fs.readFileSync(path.join(__dirname, 'published.json'), 'utf8'));
function jpDate(d) { const [y, m, dd] = d.split('-'); return `${y}年${parseInt(m, 10)}月${parseInt(dd, 10)}日`; }
const POSTS = ALLPOSTS
  .filter(p => PUBLISHED[p.path])
  .map(p => ({ ...p, date: PUBLISHED[p.path], dateLabel: jpDate(PUBLISHED[p.path]) }))
  .sort((a, b) => b.date.localeCompare(a.date) || a.path.localeCompare(b.path)); // 新しい順

// ---- サムネイル/ヒーロー画像プール（ショート動画からの書き出しを使い回す） ----
// 各占術プールから順に割り当て、記事リスト上で「連続して同じ画像」にならないようにする。
const POOL = {
  '手相': ['palm-3', 'palm-2', 'palm-1'],
  '数秘術': ['numerology-2', 'numerology-3', 'numerology-1'],
  '西洋占星術': ['astro-1', 'astro-2', 'astro-3'],
  '四柱推命': ['bazi-2', 'bazi-1', 'bazi-3'],
  '姓名判断': ['seimei-1', 'seimei-2', 'seimei-3'],
};
const POOL_ALT = {
  '手相': 'ゴールドの光で手のひらの線が浮かび上がる手相スキャンの映像',
  '数秘術': '黄金の数字が広がる数秘術の映像',
  '西洋占星術': '十二星座の黄金ホイールの映像',
  '四柱推命': '陰陽と干支の黄金ホイールの映像',
  '姓名判断': '黄金の文字が浮かび上がる姓名判断の映像',
};
const poolIdx = {}; let lastImg = null;
function assignImage(a) {
  if (a.image) { lastImg = a.image; return a; } // 明示指定があれば尊重
  const key = a.pool || a.tag;
  const arr = POOL[key] || POOL['西洋占星術'];
  let i = (poolIdx[key] || 0);
  let pick = arr[i % arr.length];
  // 直前の記事と同じ画像なら次へずらす（連続重複回避）
  if (('/blog/img/pool/' + pick + '.jpg') === lastImg && arr.length > 1) { i++; pick = arr[i % arr.length]; }
  poolIdx[key] = i + 1;
  const image = '/blog/img/pool/' + pick + '.jpg';
  lastImg = image;
  return { ...a, image, imageAlt: a.imageAlt || POOL_ALT[key] || '' };
}
const ITEMS = POSTS.map(assignImage);

// ---- 記事ページ ----
for (const a of ITEMS) {
  const url = ORIGIN + a.path;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article', '@id': url + '#article', headline: a.title, description: a.desc,
        datePublished: a.date, dateModified: a.date, inLanguage: 'ja',
        author: { '@type': 'Organization', name: 'Sibylla Vision' },
        publisher: { '@type': 'Organization', name: 'Sibylla Vision', logo: { '@type': 'ImageObject', url: ORIGIN + '/og-image.png' } },
        image: ORIGIN + '/og-image.png', mainEntityOfPage: url,
        isPartOf: { '@id': ORIGIN + '/#website' }
      },
      breadcrumbLd(a.crumbs),
    ],
  };
  const related = a.related && a.related.length
    ? `<section class="related"><h2>関連記事・ガイド</h2><ul>${a.related.map(r => `<li><a href="${r.u}">${r.t}</a></li>`).join('')}</ul></section>`
    : '';
  const html = head({ ...a, ld }, 'article') + `
<main class="doc">
  <figure class="article-hero"><img src="${a.image}" alt="${a.imageAlt || ''}" width="1200" height="630" /></figure>
  <p class="eyebrow">コラム</p>
  <h1>${a.h1}</h1>
  <div class="article-meta"><span class="am-date">${a.dateLabel}</span><span class="am-tag">${a.tag}</span></div>
  <p class="lead">${a.lead}</p>
${a.body}
  <div class="cta-wrap">
    <a class="cta" href="${a.ctaHref || '/'}">${a.ctaLabel || '無料で占ってみる'} <span class="ar">›</span></a>
    <p class="cta-sub">${a.ctaSub || '質問に答えていくだけ。個別占いは無料でご利用いただけます。'}</p>
  </div>
${related}
</main>
${footer()}
</body>
</html>`;
  write(a.path, html);
}

// ---- コラム一覧 ----
{
  const path0 = '/blog/';
  const url = ORIGIN + path0;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CollectionPage', '@id': url + '#webpage', url, name: 'コラム', inLanguage: 'ja',
        isPartOf: { '@id': ORIGIN + '/#website' },
        description: 'Sibylla Vision（シビラビジョン）のコラム。占いの読み方・活用のヒント、各占術のやさしい解説をお届けします。' },
      breadcrumbLd([{ t: 'ホーム', u: '/' }, { t: 'コラム' }]),
      { '@type': 'ItemList', itemListElement: ITEMS.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: ORIGIN + a.path, name: a.title })) },
    ],
  };
  const cards = ITEMS.map(a => `    <a class="col-card" href="${a.path}">
      <div class="cc-thumb"><img src="${a.image}" alt="${a.imageAlt || ''}" loading="lazy" width="1200" height="630" /></div>
      <div class="cc-body">
        <span class="cc-tag">${a.tag}</span>
        <div class="cc-date">${a.dateLabel}</div>
        <div class="cc-title">${a.h1}</div>
        <p class="cc-ex">${a.excerpt}</p>
        <span class="cc-more">続きを読む ›</span>
      </div>
    </a>`).join('\n');
  const html = head({
    path: path0, title: 'コラム｜占いの読み方・活用のヒント',
    desc: 'Sibylla Vision（シビラビジョン）のコラム。手相の写真の撮り方、結婚線の見方、数秘術の運命数の出し方など、占いをもっと活かすための記事をお届けします。',
    keywords: '占いコラム,手相,数秘術,占いの読み方,Sibylla Vision',
    crumbs: [{ t: 'ホーム', u: '/' }, { t: 'コラム' }], ld,
  }, 'website') + `
<main class="doc">
  <p class="eyebrow">コラム</p>
  <h1>コラム</h1>
  <p class="col-intro">占いをもっと活かすための読み物です。各占術のやさしい解説や、鑑定の精度を上げるコツを少しずつ増やしていきます。</p>
  <div class="col-list">
${cards}
  </div>
</main>
${footer()}
</body>
</html>`;
  write(path0, html);
}
