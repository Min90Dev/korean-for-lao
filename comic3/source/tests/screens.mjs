// README용 화면 4장: 제목(라오어), 이야기 한 쪽(라오어), 주문 쪽(라오어), 결말(태국어)
import { open, sleep, errors, net, b, ROOT } from './lib.mjs';
const D = process.argv[2];
const pg = await open(ROOT + '/dist/malbit.html', 412, 860);
await sleep(300);
await pg.evaluate(() => { __G.setLang('lo'); __G.titleScreen(); }); await sleep(300);
await pg.screenshot({ path: D + '/title.png' });
const quiz = () => pg.evaluate(() => { const q = [...document.querySelectorAll('[data-q]')]; q.forEach(e => e.click()); });
await pg.evaluate(() => { __G.st = __G.newState('ນ້ອຍ'); __G.goPage('c2_04'); }); await sleep(400);
await quiz(); await sleep(900);
await pg.screenshot({ path: D + '/page.png' });
await pg.evaluate(() => { __G.goPage('c2_05'); }); await sleep(400);
await quiz(); await sleep(900);
await pg.evaluate(() => { const s = document.querySelector('[data-sp]'); if (s) s.scrollIntoView({ block: 'center' }); }); await sleep(300);
await pg.screenshot({ path: D + '/spell.png' });
await pg.evaluate(() => { __G.setLang('th'); __G.st = __G.newState('น้อย'); __G.goPage('E_M1'); }); await sleep(500);
await pg.screenshot({ path: D + '/ending-th.png' });
console.log('errors', errors, 'net', net); await b.close();
