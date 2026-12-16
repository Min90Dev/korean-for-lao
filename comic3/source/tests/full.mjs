// 실제 화면 버튼을 눌러 처음부터 결말까지 플레이한다. 루트 4개 × 언어 3개.
import { open, shot, sleep, errors, net, b, ROOT } from './lib.mjs';
const pg = await open(ROOT + '/dist/' + (process.argv[2] || 'test.html'));
await sleep(300);
const results = [];
const plans = [['M', 'lo'], ['L', 'th'], ['S', 'ko'], ['D', 'lo'], ['M', 'th'], ['D', 'ko'], ['L', 'lo'], ['S', 'th']];
let spells = 0, spellOk = 0;
for (let k = 0; k < plans.length; k++) {
  const [R, lang] = plans[k];
  await pg.evaluate(([l]) => { __G.setLang(l); __G.st = __G.newState(l === 'th' ? 'ฝน' : 'ນ້ອຍ'); __G.st.home = l === 'th' ? 'th' : 'lo'; __G.goPage(BOOK.start); }, [lang]);
  let pages = 0, end = null, guard = 0;
  while (guard++ < 400) {
    await sleep(30);
    const state = await pg.evaluate(() => ({ id: __G.st.page, end: !!document.querySelector('.endcard'), q: !!document.querySelector('[data-q="0"]:not([disabled])'), sp: !!document.querySelector('[data-sp="0"]:not([disabled])'), r: document.querySelectorAll('[data-r]').length, n: !!document.querySelector('#bNext'), svg: document.querySelectorAll('#rBody .pn svg').length, pn: document.querySelectorAll('#rBody .pn').length }));
    if (state.svg !== state.pn) errors.push(`${state.id} panels ${state.pn} svg ${state.svg}`);
    if (state.end) { end = state.id; break; }
    if (state.sp) {
      const wrong = Math.random() < 0.25; spells++; if (!wrong) spellOk++;
      await pg.click(wrong ? '[data-sp="1"]' : '[data-sp="0"]'); await pg.waitForSelector('.spres', { timeout: 5000 });
      if (spells === 1) await shot(pg, 'f-spell', true);
      await sleep(50); await pg.click('#bNext'); continue;
    }
    if (state.q) {
      // 가끔 일부러 틀린 답도 눌러 본다
      if (k % 2 && Math.random() < 0.3) await pg.click('[data-q="1"]');
      await pg.click('[data-q="0"]'); await pg.waitForSelector('[data-r], #bNext', { timeout: 5000 }); pages++; continue;
    }
    if (state.r) {
      const ri = await pg.evaluate(([R, k]) => {
        const p = BOOK.pages[__G.st.page];
        let j = p.r.findIndex(r => (r[4] || '').includes('route:' + R));
        if (j < 0) j = p.r.findIndex(r => (r[4] || '').includes(R + '3'));
        if (j < 0 || (k >= 4 && Math.random() < 0.4)) j = Math.floor(Math.random() * p.r.length);
        if (/fin:/.test(p.r[0][4] || '')) j = k % 3;
        return j;
      }, [R, k]);
      await pg.click(`[data-r="${ri}"]`); await pg.waitForSelector('#bNext', { timeout: 5000 });
      if (pages === 3 && k === 0) await shot(pg, 'f-react', true);
    }
    await pg.click('#bNext');
  }
  const st = await pg.evaluate(() => ({ route: __G.st.route, aff: __G.st.aff, ok: __G.st.ok, tot: __G.st.tot, spOk: __G.st.spOk, spTot: __G.st.spTot, fin: __G.st.fin, br: __G.st.br }));
  results.push({ plan: R + '/' + lang, pages, end, ...st });
  if (k < 3) await shot(pg, 'f-end-' + lang, true);
}
console.log(JSON.stringify(results, null, 1));
await pg.evaluate(() => __G.album()); await sleep(200); await shot(pg, 'f-album', true);
await pg.evaluate(() => __G.vocab()); await sleep(200); await shot(pg, 'f-vocab');
await pg.evaluate(() => __G.chapters && __G.chapters()); await sleep(200); await shot(pg, 'f-chapters');
const got = await pg.evaluate(() => Object.keys(__G.meta().endings).length);
console.log('spells clicked', spells, 'ok', spellOk, 'album', got, 'errors', errors, 'net', net);
await b.close();
