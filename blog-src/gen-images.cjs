// 「世界の占い・魔術」長編シリーズ（world-posts.cjs）のヒーロー画像を生成する。
// Cloudflare Workers AI（FLUX.2 klein 9B。WORLD_IMAGE_MODEL で切替可）で記事ごとに1枚作り、1200x630 の JPEG で
// public/blog/img/world/<slug>.jpg に保存する。既に画像がある記事は作り直さない（--force で上書き）。
//
// 使い方（GitHub Actions から。ローカルからは呼ばない）:
//   CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... node blog-src/gen-images.cjs [--only slug1,slug2] [--force] [--due]
//   --published : 公開ログ（published.json）に載った記事のうち、画像がまだ無いものだけを対象にする（公開時の予備生成）
// 失敗しても exit 0（公開を止めない）。画像が無い記事は build.cjs が共通画像にフォールバックする。
const fs = require('fs');
const path = require('path');

const MODEL = process.env.WORLD_IMAGE_MODEL || '@cf/black-forest-labs/flux-2-klein-9b';
const W = 1216, Hh = 640; // 16の倍数で生成 → 1200x630 に切り出し
const OUTDIR = path.join(__dirname, '..', 'public', 'blog', 'img', 'world');
// 画面全体のトーンをサイトに合わせる共通スタイル。人物の顔・文字は入れない。
const STYLE = 'cinematic still life photograph, deep midnight navy and black background, warm antique gold candlelight, soft volumetric haze, shallow depth of field, rich texture, museum-quality realism, 35mm lens, subtle film grain, composition with breathing space';
const NEG = 'no people, no human faces, no hands, no text, no letters, no writing, no logos, no watermark';

const args = process.argv.slice(2);
const FORCE = args.includes('--force');
const PUBLISHED_ONLY = args.includes('--published');
const onlyArg = (args.find(a => a.startsWith('--only=')) || '').slice(7) || (args.includes('--only') ? args[args.indexOf('--only') + 1] : '');
const ONLY = onlyArg ? onlyArg.split(',').map(s => s.trim()).filter(Boolean) : null;

const slugOf = (p) => p.path.replace(/^\/blog\/(.*)\/$/, '$1');
const ALL = require('./world-posts.cjs');
let targets = ALL.filter(p => p.imagePrompt);
if (ONLY) targets = targets.filter(p => ONLY.includes(slugOf(p)));
if (PUBLISHED_ONLY) {
  const pub = JSON.parse(fs.readFileSync(path.join(__dirname, 'published.json'), 'utf8'));
  targets = targets.filter(p => pub[p.path]);
}

const token = process.env.CLOUDFLARE_AI_TOKEN || process.env.CLOUDFLARE_API_TOKEN;
const account = process.env.CLOUDFLARE_ACCOUNT_ID;

async function gen(prompt, seed) {
  const form = new FormData();
  form.append('prompt', `${prompt}. ${STYLE}. ${NEG}.`);
  form.append('width', String(W));
  form.append('height', String(Hh));
  if (seed != null) form.append('seed', String(seed));
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${MODEL}`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form,
  });
  const ct = r.headers.get('content-type') || '';
  if (!r.ok) throw new Error(`HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);
  if (ct.startsWith('image/')) return Buffer.from(await r.arrayBuffer());
  const j = await r.json();
  const b64 = j?.result?.image || j?.image;
  if (!b64) throw new Error('no image in response: ' + JSON.stringify(j).slice(0, 300));
  return Buffer.from(b64, 'base64');
}

(async () => {
  if (!token || !account) { console.log('gen-images: token/account が無いのでスキップ'); return; }
  let sharp;
  try { sharp = require('sharp'); } catch { console.log('gen-images: sharp が無いのでスキップ（npm i sharp）'); return; }
  fs.mkdirSync(OUTDIR, { recursive: true });
  let made = 0, failed = 0;
  for (const p of targets) {
    const slug = slugOf(p);
    const out = path.join(OUTDIR, slug + '.jpg');
    if (fs.existsSync(out) && !FORCE) { console.log('skip (exists)', slug); continue; }
    try {
      const raw = await gen(p.imagePrompt, p.imageSeed);
      await sharp(raw).resize(1200, 630, { fit: 'cover', position: 'attention' }).jpeg({ quality: 84, mozjpeg: true }).toFile(out);
      console.log('generated', slug, fs.statSync(out).size, 'bytes');
      made++;
    } catch (e) {
      console.log('FAILED', slug, String(e.message || e));
      failed++;
    }
  }
  console.log(`gen-images: 生成 ${made} / 失敗 ${failed} / 対象 ${targets.length}`);
})();
