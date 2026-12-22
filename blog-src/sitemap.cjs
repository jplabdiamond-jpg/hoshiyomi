// public/sitemap.xml をコラム記事に合わせて冪等に更新する。
// posts.cjs の各記事 /blog/<slug>/ と一覧 /blog/ の <url> を保証する。
// 既存エントリはあればそのまま、無ければ </urlset> の直前に追記する。
// 他ページ（/ , /uranai/... 等）には一切触れない。
const fs = require('fs');
const path = require('path');

const ORIGIN = 'https://sibylla-vision.com';
const SITEMAP = path.join(__dirname, '..', 'public', 'sitemap.xml');
// 公開ログに載っている記事だけを sitemap に含める（build.cjs と同じ基準）。
const ALLPOSTS = [...require('./posts.cjs'), ...require('./world-posts.cjs')];
const PUBLISHED = JSON.parse(fs.readFileSync(path.join(__dirname, 'published.json'), 'utf8'));
const POSTS = ALLPOSTS.filter(p => PUBLISHED[p.path]);

const today = new Date().toISOString().slice(0, 10);

// 保証したいブログ系URL（一覧＋各記事）
const wanted = [
  { loc: ORIGIN + '/blog/', changefreq: 'weekly', priority: '0.8' },
  ...POSTS.map(p => ({ loc: ORIGIN + p.path, changefreq: 'monthly', priority: '0.7' })),
];

let xml = fs.readFileSync(SITEMAP, 'utf8');
if (!xml.includes('</urlset>')) {
  console.error('sitemap.xml に </urlset> が見つかりません。中断します。');
  process.exit(1);
}

function urlBlock(u) {
  return `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`;
}

let added = 0;
const toAdd = [];
for (const u of wanted) {
  if (xml.includes(`<loc>${u.loc}</loc>`)) continue; // 既存はそのまま
  toAdd.push(urlBlock(u));
  added++;
}

if (toAdd.length) {
  xml = xml.replace('</urlset>', toAdd.join('\n') + '\n</urlset>');
  fs.writeFileSync(SITEMAP, xml, 'utf8');
}

console.log(`sitemap.xml 更新: 追加 ${added} 件（対象 ${wanted.length} 件）`);
