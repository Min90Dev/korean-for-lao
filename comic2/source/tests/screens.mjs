// README용 화면 3장: 제목(라오어), 이야기 한 쪽(라오어), 결말(태국어)
import { open, sleep, errors, net, b, ROOT } from './lib.mjs';
const D = process.argv[2];
const pg = await open(ROOT + '/dist/ssumtour.html', 412, 860);
await sleep(300);
await pg.evaluate(() => { __G.setLang('lo'); __G.titleScreen(); }); await sleep(300);
await pg.screenshot({ path: D + '/title.png' });
await pg.evaluate(() => { __G.st = __G.newState('ນ້ອຍ'); __G.goPage('S5_6'); }); await sleep(400);
await pg.evaluate(() => { const q = [...document.querySelectorAll('[data-q]')]; q.forEach(e => e.click()); }); await sleep(900);
await pg.screenshot({ path: D + '/page.png' });
await pg.evaluate(() => { __G.setLang('th'); __G.st = __G.newState('น้อย'); __G.goPage('E_G1'); }); await sleep(500);
await pg.screenshot({ path: D + '/ending-th.png' });
console.log('errors', errors, 'net', net); await b.close();
