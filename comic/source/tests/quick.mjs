import { open, shot, sleep, errors, net, b, ROOT } from './lib.mjs';
const pg = await open(ROOT + '/dist/' + (process.argv[2] || 'test.html'));
await sleep(300); await shot(pg, 'q-lang');
await pg.evaluate(() => { __G.setLang('lo'); __G.titleScreen(); }); await sleep(200); await shot(pg, 'q-title');
const pid = process.argv[3] || 'c1_01';
await pg.evaluate(p => { __G.st = __G.newState('ນ້ອຍ'); __G.goPage(p); }, pid); await sleep(300); await shot(pg, 'q-page', true);
await pg.evaluate(() => document.querySelector('[data-q="0"]') && document.querySelector('[data-q="0"]').click()); await sleep(900); await shot(pg, 'q-solved', true);
await pg.evaluate(() => document.querySelector('[data-r="0"]') && document.querySelector('[data-r="0"]').click()); await sleep(300); await shot(pg, 'q-react', true);
console.log('errors', errors, 'net', net); await b.close();
