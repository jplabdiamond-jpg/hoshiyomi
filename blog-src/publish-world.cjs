// 長編シリーズ「世界の占い・魔術・呪術」の自動公開判定（3日に1本）。
// auto-publish.yml の cron（毎日 09:00 JST）から publish.cjs の後に呼ばれる。
// world-posts.cjs の並び順で、published.json に未掲載の先頭1本を、公開日（基準日から3日ごと）にだけ公開ログへ登録する。
// 通常コラム（月水金）とは別の状態ファイル world-publish-state.json で管理する。
const fs = require('fs');
const path = require('path');

const ANCHOR = '2026-12-23';   // 1本目の公開日。以後 3日ごと（12/26, 12/29, 1/1 …）
const EVERY_DAYS = 3;
const ALL = require('./world-posts.cjs');
const PF = path.join(__dirname, 'published.json');
const SF = path.join(__dirname, 'world-publish-state.json');
const RESULT = path.join(__dirname, '..', 'publish-result.json');

const today = new Date().toISOString().slice(0, 10);
const FORCE = (process.env.PUBLISH_MODE || '').trim() === 'force-world';
const days = Math.round((Date.parse(today) - Date.parse(ANCHOR)) / 86400000);
const isDay = days >= 0 && days % EVERY_DAYS === 0;

const pub = JSON.parse(fs.readFileSync(PF, 'utf8'));
let st = fs.existsSync(SF) ? JSON.parse(fs.readFileSync(SF, 'utf8')) : { last: '' };

const queue = ALL.filter(p => !pub[p.path]);
let toPublish = [];
if ((isDay && st.last !== today) || FORCE) toPublish = queue.slice(0, 1);
for (const p of toPublish) { pub[p.path] = today; st.last = today; }
fs.writeFileSync(PF, JSON.stringify(pub, null, 2) + '\n');
fs.writeFileSync(SF, JSON.stringify(st, null, 2) + '\n');

// publish.cjs の結果に合流させる（ワークフローは publish-result.json 1つを見る）
const prev = fs.existsSync(RESULT) ? JSON.parse(fs.readFileSync(RESULT, 'utf8')) : { published: false, count: 0, slugs: [] };
const slugs = toPublish.map(p => p.path.replace(/^\/blog\/(.*)\/$/, '$1'));
const merged = {
  ...prev,
  published: prev.published || toPublish.length > 0,
  count: (prev.count || 0) + toPublish.length,
  slugs: [...(prev.slugs || []), ...slugs],
  world: { published: slugs, remaining: queue.length - toPublish.length, isPublishDay: isDay },
};
fs.writeFileSync(RESULT, JSON.stringify(merged, null, 2));
console.log(`publish-world: ${isDay ? '公開日' : '公開日ではない'} / ${toPublish.length}本公開 [${slugs.join(', ')}] / 在庫残り ${queue.length - toPublish.length}本`);
