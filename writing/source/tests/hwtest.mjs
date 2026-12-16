import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import sp from '@sparticuz/chromium';
const FILE = process.argv[2] || '/home/user/hw/out/hangul-writing.html';
const SHOT = process.argv[3] || '/tmp/hw';
const b = await chromium.launch({ executablePath: '/tmp/chromium', args: sp.args, headless: true });
const errs = [], net = [];
async function page(vp, touch) {
  const ctx = await b.newContext({ viewport: vp, hasTouch: !!touch, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('console', m => { if (m.type() === 'error') errs.push(vp.width + 'x' + vp.height + ': ' + m.text()); });
  p.on('pageerror', e => errs.push(vp.width + 'x' + vp.height + ' PAGEERR: ' + e.message));
  p.on('request', r => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:')) net.push(u); });
  await p.goto('file://' + FILE);
  return p;
}
// 기준 획을 캔버스 위에 마우스로 그린다
async function drawRef(p, ch, opt = {}) {
  const strokes = await p.evaluate(c => HW.strokes(c).map(o => o.p), ch);
  const box = await p.locator('canvas.pad').boundingBox();
  const size = box.width, m = size * 0.07, k = (size - 2 * m) / 100;
  let list = strokes.map(s => s.slice());
  if (opt.reverse != null) list[opt.reverse] = list[opt.reverse].slice().reverse();
  if (opt.swap) { const t = list[0]; list[0] = list[1]; list[1] = t; }
  if (opt.only != null) list = [list[opt.only]];
  if (opt.dx) list = list.map(s => s.map(q => [q[0] * 0.8 + opt.dx, q[1] * 0.8 + 10]));
  for (const s of list) {
    const pts = []; for (let i = 0; i < s.length - 1; i++) for (let t = 0; t < 1; t += 0.25) pts.push([s[i][0] + (s[i + 1][0] - s[i][0]) * t, s[i][1] + (s[i + 1][1] - s[i][1]) * t]); pts.push(s[s.length - 1]);
    await p.mouse.move(box.x + m + pts[0][0] * k, box.y + m + pts[0][1] * k);
    await p.mouse.down();
    for (const q of pts.slice(1)) await p.mouse.move(box.x + m + q[0] * k, box.y + m + q[1] * k, { steps: 2 });
    await p.mouse.up();
    await p.waitForTimeout(60);
  }
}
const fb = p => p.locator('.fb').innerText();
const R = [];
const ok = (c, msg) => { R.push((c ? 'PASS ' : 'FAIL ') + msg); };

for (const [name, vp] of [['phoneP', { width: 390, height: 844 }], ['phoneL', { width: 844, height: 390 }], ['tabL', { width: 1280, height: 800 }], ['tabP', { width: 800, height: 1280 }]]) {
  const p = await page(vp);
  await p.screenshot({ path: `${SHOT}-${name}-home.png` });
  // 단원 열기: 첫 쓰기 단원
  await p.click('[data-les="w1"]');
  await p.waitForTimeout(300);
  const pa = await p.locator('.pa').boundingBox(), pb = await p.locator('.pb').boundingBox();
  const land = vp.width > vp.height && vp.width >= 640;
  ok(land ? pa.x < pb.x && Math.abs(pa.y - pb.y) < 5 : pa.y < pb.y && Math.abs(pa.x - pb.x) < 5, `${name} split ${land ? 'left/right' : 'top/bottom'} pa=${JSON.stringify(pa)} pb=${JSON.stringify(pb)}`);
  const cv = await p.locator('canvas.pad').boundingBox();
  ok(cv.width >= 140 && cv.y + cv.height <= vp.height + 1, `${name} canvas fits ${Math.round(cv.width)}px`);
  await p.waitForTimeout(1600);
  await p.screenshot({ path: `${SHOT}-${name}-watch.png` });
  // 따라 쓰기
  await p.click('.seg [data-m=trace]'); await p.waitForTimeout(150);
  await drawRef(p, 'ㅏ', { only: 1 });
  ok(/ລອງໃໝ່|ຂີດທີ/.test(await fb(p)), `${name} trace wrong stroke rejected: ${await fb(p)}`);
  await drawRef(p, 'ㅏ');
  await p.waitForTimeout(200);
  ok(/ຕາມຮອຍໄດ້ແລ້ວ/.test(await fb(p)), `${name} trace done: ${await fb(p)}`);
  await p.screenshot({ path: `${SHOT}-${name}-trace.png` });
  await p.waitForTimeout(1300);
  const segOn = await p.locator('.seg button.on').getAttribute('data-m');
  ok(segOn === 'free', `${name} switched to free (${segOn})`);
  // 혼자 쓰기: 거꾸로 쓰기 → 실패, 바르게 → 통과
  await drawRef(p, 'ㅏ', { reverse: 0 });
  await p.waitForTimeout(900);
  const f1 = await fb(p);
  ok(/ຄະແນນ/.test(f1), `${name} free reverse graded: ${f1}`);
  await p.screenshot({ path: `${SHOT}-${name}-free-bad.png` });
  await p.click('[data-a=clear]');
  await drawRef(p, 'ㅓ'); await p.waitForTimeout(900);
  ok(/😅/.test(await fb(p)), `${name} wrong letter ㅓ for ㅏ fails: ${await fb(p)}`);
  await p.click('[data-a=clear]');
  await drawRef(p, 'ㅏ'); await p.waitForTimeout(900);
  const f2 = await fb(p);
  ok(/🤩|😀|🙂/.test(f2), `${name} free correct passes: ${f2}`);
  await p.screenshot({ path: `${SHOT}-${name}-free-ok.png` });
  const it = await p.evaluate(() => __hw.S.it['ㅏ']);
  ok(it >= 55, `${name} saved item score ${it}`);
  await p.click('[data-a=go]'); await p.waitForTimeout(300);
  ok((await p.locator('.sbar .st .sub').innerText()).startsWith('2 /'), `${name} advanced to item 2`);
  // 문제
  await p.click('.sbx .btn'); await p.waitForTimeout(300);
  for (let i = 0; i < 8; i++) {
    if (!(await p.locator('.opt').count())) break;
    await p.locator('.opt').first().click(); await p.waitForTimeout(80);
    await p.locator('.qnext button').click(); await p.waitForTimeout(80);
  }
  ok(await p.locator('.done .big').count() === 1, `${name} quiz finished: ${await p.locator('.done .big').innerText().catch(() => '?')}`);
  await p.screenshot({ path: `${SHOT}-${name}-quizend.png` });
  // 뒤로
  await p.click('.sbar .back'); await p.waitForTimeout(300);
  ok(await p.locator('#scr').isHidden(), `${name} back closes screen`);
  await p.context().close();
}
console.log(R.join('\n'));
console.log('ERRORS', errs.length, errs.slice(0, 10));
console.log('NET', net.length, net.slice(0, 5));
await b.close();
