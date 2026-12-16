import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import sp from '@sparticuz/chromium';
const FILE = process.argv[2] || '/home/user/hw/out/hangul-writing.html';
const VOICE = process.argv[3] === 'voice';
const b = await chromium.launch({ executablePath: '/tmp/chromium', args: sp.args, headless: true });
const errs = [], net = [], R = [];
const ctx = await b.newContext({ viewport: { width: 1180, height: 820 } });
if (VOICE) await ctx.addInitScript(() => { const v = [{ lang: 'ko-KR', name: 'Fake' }]; window.__spoken = []; speechSynthesis.getVoices = () => v; speechSynthesis.speak = u => window.__spoken.push(u.text); });
const p = await ctx.newPage();
p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
p.on('pageerror', e => errs.push('PAGEERR: ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
p.on('request', r => { const u = r.url(); if (!/^(file|data|blob):/.test(u)) net.push(u); });
await p.goto('file://' + FILE);
// 페이지 안에서 바로 포인터 이벤트로 그리기 (빠름)
await p.addScriptTag({ content: `
window.__draw = function (ch, mut) {
  const cv = document.querySelector('canvas.pad'); const r = cv.getBoundingClientRect();
  const size = r.width, m = size * 0.07, k = (size - 2 * m) / 100;
  let st = HW.strokes(ch).map(o => o.p);
  if (mut) st = mut(st);
  let id = 100;
  for (const s of st) {
    const pts = []; for (let i = 0; i < s.length - 1; i++) for (let t = 0; t < 1; t += 0.2) pts.push([s[i][0] + (s[i + 1][0] - s[i][0]) * t, s[i][1] + (s[i + 1][1] - s[i][1]) * t]); pts.push(s[s.length - 1]);
    const ev = (type, q) => cv.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'mouse', clientX: r.left + m + q[0] * k, clientY: r.top + m + q[1] * k, bubbles: true, cancelable: true, buttons: type === 'pointerup' ? 0 : 1 }));
    ev('pointerdown', pts[0]); for (const q of pts.slice(1)) ev('pointermove', q); ev('pointerup', pts[pts.length - 1]); id++;
  }
};
window.__answer = function (right) {
  const q = __hw.lastQ; const i = q.opts.findIndex(o => o.ok === right); const el = document.querySelectorAll('.opt')[i < 0 ? 0 : i]; el.click();
  document.querySelector('.qnext button').click();
};` });
const sleep = ms => p.waitForTimeout(ms);
const L = await p.evaluate(() => [...DATA.WRITE, ...DATA.BAT, ...DATA.PRON].map(l => l.id));
let items = 0, itemFail = [];
for (const id of L) {
  await p.evaluate(id => __hw.openLesson([...DATA.WRITE, ...DATA.BAT, ...DATA.PRON].find(l => l.id === id)), id);
  await sleep(120);
  const its = await p.evaluate(id => __hw.writeItems([...DATA.WRITE, ...DATA.BAT, ...DATA.PRON].find(l => l.id === id)), id);
  for (let n = 0; n < its.length; n++) {
    const x = its[n];
    await p.click('.seg [data-m=free]'); await sleep(30);
    const chars = x.length > 1 && !/^[ㄱ-ㅣ]$/.test(x) ? [...x] : [x];
    for (let c = 0; c < chars.length; c++) {
      await p.evaluate(ch => __draw(ch), chars[c]);
      await p.evaluate(() => { const g = document.querySelector('[data-a=go]'); if (g.textContent.includes('ກວດ')) g.click(); });
      await sleep(40);
      const t = await p.locator('.fb').innerText();
      if (!/ຄະແນນ/.test(t) || /😅/.test(t)) itemFail.push(id + ':' + x + ':' + chars[c] + ' ' + t);
      if (c < chars.length - 1) { await p.click('[data-a=go]'); await sleep(30); }
    }
    items++;
    const sc = await p.evaluate(x => __hw.S.it[x], x);
    if (!(sc >= 55)) itemFail.push(id + ':' + x + ' not saved ' + sc);
    if (n < its.length - 1) { await p.click('[data-a=go]'); await sleep(40); }
  }
  // 문제로
  if (its.length) { await p.click('.sbx .btn'); await sleep(60); }
  let qn = 0, bad = [];
  for (let i = 0; i < 12; i++) {
    if (!(await p.locator('.opt').count())) break;
    const info = await p.evaluate(() => { const q = __hw.lastQ; return { n: q.opts.length, ok: q.opts.filter(o => o.ok).length, dup: new Set(q.opts.map(o => o.h)).size !== q.opts.length }; });
    if (info.n < 2 || info.ok !== 1 || info.dup) bad.push(JSON.stringify(info));
    await p.evaluate(() => __answer(true)); await sleep(30); qn++;
  }
  const pct = await p.locator('.done .big').innerText().catch(() => '?');
  const done = await p.evaluate(id => (__hw.S.les[id] || {}).done, id);
  R.push(`${(pct === '100%' && done && !bad.length && qn >= 6) ? 'PASS' : 'FAIL'} ${id}: items ${its.length}, quiz ${qn}q ${pct}, done=${done}${bad.length ? ' bad=' + bad.join(';') : ''}`);
  await p.evaluate(() => history.back()); await sleep(80);
}
R.push(`items written ${items}, fails ${itemFail.length}: ${itemFail.slice(0, 8).join(' | ')}`);
// 시험: 모두 바르게 → 100%
const TS = await p.evaluate(() => DATA.TESTS.map(t => t.id));
for (const id of TS) {
  await p.evaluate(id => __hw.openTest(DATA.TESTS.find(t => t.id === id)), id); await sleep(100);
  let writes = 0, quiz = 0;
  for (let steps = 0; steps < 40; steps++) {
    if (await p.locator('.done .big').count()) break;
    if (await p.locator('canvas.pad').count()) {
      writes++;
      const chars = await p.evaluate(() => __hw.curW);
      for (let c = 0; c < chars.length; c++) {
        await p.evaluate(ch => __draw(ch), chars[c]);
        await p.evaluate(() => { const g = document.querySelector('[data-a=go]'); if (g.textContent.includes('ກວດ')) g.click(); });
        await sleep(c < chars.length - 1 ? 1000 : 50);
      }
      await p.click('[data-a=go]'); await sleep(60);
    } else { quiz++; await p.evaluate(() => __answer(true)); await sleep(40); }
  }
  const pct = await p.locator('.done .big').innerText().catch(() => '?');
  R.push(`${pct === '100%' ? 'PASS' : 'FAIL'} test ${id}: writes ${writes}, quiz ${quiz}, ${pct}, best=${await p.evaluate(id => __hw.S.tests[id], id)}`);
  await p.evaluate(() => history.back()); await sleep(80);
}
// 시험: 모두 틀리게 → 0%
await p.evaluate(() => __hw.openTest(DATA.TESTS[5])); await sleep(100);
for (let steps = 0; steps < 40; steps++) {
  if (await p.locator('.done .big').count()) break;
  if (await p.locator('canvas.pad').count()) {
    const chars = await p.evaluate(() => __hw.curW);
    for (let c = 0; c < chars.length; c++) { await p.evaluate(ch => __draw(ch === 'ㅡ' ? 'ㅣ' : 'ㅡ'), chars[c]); await p.evaluate(() => { const g = document.querySelector('[data-a=go]'); if (g.textContent.includes('ກວດ')) g.click(); }); await sleep(c < chars.length - 1 ? 1000 : 50); }
    await p.click('[data-a=go]'); await sleep(60);
  } else { await p.evaluate(() => __answer(false)); await sleep(40); }
}
R.push('all-wrong test: ' + await p.locator('.done .big').innerText().catch(() => '?'));
await p.evaluate(() => history.back()); await sleep(80);
// 백업/복원
const before = await p.evaluate(() => JSON.stringify(__hw.S));
await p.evaluate(() => __hw.setTab('me')); await sleep(80);
const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#bk')]);
const fpath = '/tmp/hw-backup.json'; await dl.saveAs(fpath);
p.once('dialog', d => d.accept());
await p.click('#rz'); await sleep(100);
const cleared = await p.evaluate(() => __hw.S.xp);
await p.setInputFiles('#rsf', fpath); await sleep(300);
const after = await p.evaluate(() => JSON.stringify(__hw.S));
R.push(`${cleared === 0 && after === before ? 'PASS' : 'FAIL'} backup/reset/restore (xp cleared ${cleared}, same after restore ${after === before})`);
const SPOK = VOICE ? await p.evaluate(() => [window.__spoken.length, window.__spoken.slice(0, 10)]) : null;
await p.reload(); await sleep(200);
R.push(`${(await p.evaluate(() => JSON.stringify(__hw.S))) === before ? 'PASS' : 'FAIL'} progress survives reload`);
await p.screenshot({ path: '/tmp/hw-me.png', fullPage: true });
console.log(R.join('\n'));
console.log('ERRORS', errs.length, errs.slice(0, 8)); console.log('NET', net.length);
if (VOICE) console.log('spoken', JSON.stringify(SPOK));
await b.close();
