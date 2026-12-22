// 長編シリーズ「世界の占い・魔術・呪術」の在庫と並び順。
// 記事本体は blog-src/world/<slug>.cjs（1記事1ファイル）。ここに並べた順で、3日に1本 publish-world.cjs が公開する。
// 通常コラム（posts.cjs・月水金）とは別枠の在庫。題材のストックと書き方は WORLD.md を参照。
const fs = require('fs');
const path = require('path');

// [slug, 画像生成プロンプト（英語・人物の顔や文字は入れない）, seed]
const ORDER = [
  ['world-onmyodo', 'a Heian-era Japanese diviner\'s study at night: an ancient bronze astrological divination board with concentric engraved rings on a low black lacquer desk, tied paper scrolls, an inkstone and brush, a paper lantern glowing, a glimpse of a starry sky through an open wooden lattice', 21],
  ['world-mesopotamia-kanzou', 'an ancient Babylonian clay model of a sheep liver divided into a grid of small incised boxes, lying on a rough stone altar beside sun-baked clay tablets, an oil lamp flame, through a mudbrick doorway a deep blue desert night sky with bright stars', 31],
  ['world-ushinokoku-mairi', 'a Japanese cedar forest on a mountain at midnight, a huge ancient sacred tree wrapped in a thick shimenawa straw rope with white zigzag paper streamers, moss-covered stone lanterns glowing faintly, thin mist and pale moonlight between the trunks, quiet and solemn', 41],
  ['world-delphoi-shintaku', 'ruins of the ancient Greek temple of Apollo at Delphi, weathered Doric columns on a steep mountainside at dusk, a bronze tripod with a thin wisp of smoke in the foreground, laurel branches, distant valley in blue haze, last golden light', 51],
  ['world-koukotsu-boku', 'an ancient Chinese turtle plastron and an ox shoulder blade showing heat cracks and rows of small drilled hollows, resting on dark carved wood beside a green-patinated bronze ritual vessel, embers glowing in a small bronze brazier', 61],
  ['world-egypt-heka', 'ancient Egyptian amulets on dark linen: a blue faience eye of Horus amulet, a green stone scarab, a gold falcon pendant, a rolled papyrus scroll tied with cord, an alabaster oil lamp glowing, sandstone temple columns in shadow behind', 71],
];

const IMGDIR = path.join(__dirname, '..', 'public', 'blog', 'img', 'world');
const FALLBACK = '/blog/img/pool/astro-1.jpg';

module.exports = ORDER.map(([slug, imagePrompt, imageSeed]) => {
  const a = require(`./world/${slug}.cjs`);
  const has = fs.existsSync(path.join(IMGDIR, slug + '.jpg'));
  return {
    ...a,
    series: 'world',
    tag: a.tag || '世界の占い・魔術',
    imagePrompt, imageSeed,
    image: has ? `/blog/img/world/${slug}.jpg` : FALLBACK,
    ogImage: has ? `/blog/img/world/${slug}.jpg` : null,
    aiImage: has,
    imageAlt: has ? (a.imageAlt || '') : '十二星座の黄金ホイールの映像',
  };
});
