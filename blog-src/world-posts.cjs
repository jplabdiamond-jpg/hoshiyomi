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
  // 第2弾（2026-12-22 さねさん「2月まで続くように10本書き足し」）: 1/10〜2/6
  ['world-rune', 'a weathered grey Viking-age runestone with a carved serpent band pattern standing alone on a misty Scandinavian moor at dusk, lichen on the stone, a few small carved wooden staves lying on a fur in the foreground, cold blue light with a warm glow on the horizon', 81],
  ['world-ekikyo', 'a bundle of fifty thin bamboo divination stalks fanned out on a dark rosewood table beside an old thread-bound Chinese book lying closed, a celadon incense burner with a thread of smoke, a round window lattice with soft moonlight', 91],
  ['world-majogari', 'a somber early modern European stone courtroom interior at dusk, an empty wooden judge\'s bench, a closed leather-bound law book and an extinguished candle with a thin trail of smoke, cold light through a high narrow window, quiet and mournful', 101],
  ['world-coffee-uranai', 'an overturned small Turkish coffee cup resting on its saucer on a brass tray, another cup showing swirling patterns of dark coffee grounds inside, a copper cezve pot, Turkish delight on a small plate, ornate Ottoman tiles softly lit by a warm lamp', 111],
  ['world-defixio', 'a small thin sheet of ancient grey lead rolled and folded, resting on wet stones beside a Roman stone basin of steaming spring water, carved Roman columns in shadow, flickering oil lamp light reflecting on the water', 121],
  ['world-ifa', 'a carved round wooden West African divination tray dusted with pale powder, sixteen dark palm nuts and a chain of seed halves laid beside it, cowrie shells, a woven textile background in indigo and earth tones, warm natural light, respectful and dignified', 131],
  ['world-renkinjutsu', 'a Renaissance alchemist\'s laboratory: a glass alembic and retort bubbling over a small brick furnace, copper vessels, mortar and pestle, scattered gold leaf and mercury droplets on an oak table, old closed books, warm firelight in a dark stone room', 141],
  ['world-maya-koyomi', 'a stepped Maya stone pyramid temple rising above a misty tropical rainforest before dawn, seen from a jungle clearing with ferns and moss-covered fallen stones in the foreground, Venus shining brightly as the morning star low over the horizon, deep blue sky turning gold, no statues, no carved figures', 153],
  ['world-roma-augur', 'a curved bronze augur\'s staff lying on a marble ledge of a Roman temple at dawn, a flock of birds flying across a pale golden sky above the city of seven hills, Corinthian columns, laurel leaves', 161],
  ['world-grimoire', 'an old leather-bound manuscript book lying closed on a wooden lectern in a candlelit library, a quill pen and an inkwell, a small black obsidian scrying mirror, shelves of ancient books fading into darkness', 171],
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
