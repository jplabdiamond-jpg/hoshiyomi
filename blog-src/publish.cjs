// 自動公開の判定スクリプト（GitHub Actions の cron から呼ばれる）。
// posts.cjs の記事のうち published.json に未掲載のもの（＝在庫/キュー）を、
// 1日 MAX_PER_DAY 本まで、ファイルの並び順に公開ログへ登録する。
// デプロイ・commit・IndexNow通知はワークフロー側。ここは「何を公開するか決めて記録」するだけ。
const fs = require('fs');
const path = require('path');

// 2026-12-21: 1日2本 → 週3本（月・水・金 JST に1本ずつ）へ減らし、1本ずつの質を上げる
const MAX_PER_DAY = 1;
const PUBLISH_WEEKDAYS = [1, 3, 5]; // 0=日 … 6=土（cronは09:00 JST=00:00 UTCなのでUTCの曜日で判定）
const ALL = require('./posts.cjs');
const PF = path.join(__dirname, 'published.json');
const SF = path.join(__dirname, 'publish-state.json');
const RESULT = path.join(__dirname, '..', 'publish-result.json');

const today = new Date().toISOString().slice(0, 10);
const FORCE = (process.env.PUBLISH_MODE || '').trim() === 'force';

let pub = JSON.parse(fs.readFileSync(PF, 'utf8'));
let st = fs.existsSync(SF) ? JSON.parse(fs.readFileSync(SF, 'utf8')) : { day: '', count: 0 };
if (st.day !== today) st = { day: today, count: 0 };

let quota = Math.max(0, MAX_PER_DAY - st.count);
const isPublishDay = PUBLISH_WEEKDAYS.includes(new Date().getUTCDay());
if (!isPublishDay && !FORCE) quota = 0;
if (FORCE && quota < 1) quota = 1; // 手動テスト用に最低1本

// 在庫＝posts.cjs にあるが published.json に無い記事（ファイルの並び順＝公開順）
const queue = ALL.filter(p => !pub[p.path]);
const toPublish = queue.slice(0, quota);

for (const p of toPublish) { pub[p.path] = today; st.count += 1; }

fs.writeFileSync(PF, JSON.stringify(pub, null, 2) + '\n');
fs.writeFileSync(SF, JSON.stringify(st, null, 2) + '\n');

const slugs = toPublish.map(p => p.path.replace(/^\/blog\/(.*)\/$/, '$1'));
fs.writeFileSync(RESULT, JSON.stringify({
  published: toPublish.length > 0,
  count: toPublish.length,
  slugs,
  remaining: queue.length - toPublish.length,
}, null, 2));

console.log(`publish: ${toPublish.length}本公開 [${slugs.join(', ')}] / 在庫残り ${queue.length - toPublish.length}本`);
