// 이야기 데이터 검사 + 무작위 플레이로 결말 도달 확인
// node tests/validate.mjs [runs]
import fs from 'fs'; import path from 'path'; import vm from 'vm';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ctx = { window: {}, console }; ctx.window.window = ctx.window; vm.createContext(ctx);
const run = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8').replace(/\bwindow\./g, 'window.'), ctx, { filename: f });
vm.runInContext('var window = this.window; var CH, END;', ctx);
run('src/js/book.js'); vm.runInContext('CH = window.CH; END = window.END;', ctx);
for (const f of JSON.parse(fs.readFileSync(path.join(root, 'src/story/order.json')))) run(`src/story/${f}.js`);
const B = ctx.window.BOOK;
const issues = [];
const sim = (a, b) => { const A = new Set([...a.replace(/\s|[.,!?…~]/g, '')]); const Bs = [...b.replace(/\s|[.,!?…~]/g, '')]; if (!A.size) return 0; return Bs.filter(c => A.has(c)).length / Math.max(A.size, Bs.length); };
let story = 0, ends = 0, panels = 0, quiz = 0, spells = 0, words = new Set(); const spellWords = [];
for (const [id, p] of Object.entries(B.pages)) {
  if (p.end) { ends++; if (!p.title || !p.hint) issues.push(id + ' end missing title/hint'); if (p.p.length < 3) issues.push(id + ' end few panels'); continue; }
  story++; panels += p.p.length;
  if (p.p.length < 4 || p.p.length > 6) issues.push(`${id} panels ${p.p.length}`);
  p.p.forEach((pn, i) => { if (pn.length < 4) issues.push(`${id} panel ${i} short`); });
  if (p.sp) {
    spells++; const sp = p.sp;
    if (!sp.w || sp.w.length !== 3 || sp.w.some(o => o.length !== 3)) issues.push(id + ' spell w');
    if (!sp.ok || sp.ok.length !== 3 || !sp.ng || sp.ng.length !== 3) issues.push(id + ' spell ok/ng');
    for (const k of ['s', 'f']) if (sp[k] && !B.pages[sp[k]]) issues.push(`${id} spell ${k} ${sp[k]} missing`);
    if (!sp.s && !p.n && !B.seq[id]) issues.push(id + ' spell no next');
    spellWords.push([id, sp.w[0][0]]);
    if (p.q || p.r) issues.push(id + ' spell page has q/r');
    continue;
  }
  if (!p.q) issues.push(id + ' no quiz'); else {
    quiz++;
    const pi = p.q[0];
    let best = -1, bs = -1;
    p.p.forEach((q, i) => { if (['n', 'x'].includes(q[0]) || q[0].startsWith('me')) return; const s = sim(q[2], p.q[1][0]); if (s > bs) { bs = s; best = i; } });
    if (best < 0) issues.push(`${id} quiz no speech panel`);
    else if (best !== pi) issues.push(`${id} quiz panel ${pi} but best ${best} (${p.p[best][1]} / ${p.q[1][0]})`);
    for (const o of p.q.slice(1)) if (o.length !== 3) issues.push(id + ' quiz opt len');
  }
  (p.w || []).forEach(w => { words.add(w[0]); if (w.length !== 3) issues.push(id + ' word len'); });
  if (!p.r || p.r.length < 2) issues.push(id + ' replies'); else p.r.forEach((r, i) => {
    if (r.length < 6) issues.push(`${id} reply ${i} len ${r.length}`);
    if (r[6] && !['ROUTE', 'END'].includes(r[6]) && !B.pages[r[6]]) issues.push(`${id} reply go ${r[6]} missing`);
  });
  const nx = p.n || B.seq[id];
  if (p.n && !B.pages[p.n]) issues.push(`${id} n ${p.n} missing`);
  if (!nx && !p.r.every(r => r[6])) issues.push(`${id} dead end`);
}
// 도달 가능성 (그래프)
const reach = new Set(); const stack = [B.start];
while (stack.length) { const id = stack.pop(); if (!id || reach.has(id)) continue; reach.add(id); const p = B.pages[id]; if (p.end) continue;
  const outs = new Set(); (p.r || []).forEach(r => r[6] && outs.add(r[6])); if (p.n) outs.add(p.n); if (B.seq[id]) outs.add(B.seq[id]); if (p.sp) { if (p.sp.s) outs.add(p.sp.s); if (p.sp.f) outs.add(p.sp.f); }
  if (!(p.r || []).some(r => !r[6]) && !p.n && !(p.r || []).length) {}
  for (const o of outs) { if (o === 'ROUTE') Object.values(B.routeStart).forEach(x => stack.push(x)); else if (o !== 'END') stack.push(o); }
}
const unreachStory = Object.keys(B.pages).filter(id => !B.pages[id].end && !reach.has(id));
if (unreachStory.length) issues.push('unreachable: ' + unreachStory.join(','));
for (const [id, w] of spellWords) if (!words.has(w)) issues.push(`${id} spell word ${w} never taught in w`);
console.log({ story, ends, panels, quiz, spells, words: words.size, chapters: B.chOrder.length });
console.log(issues.length ? issues.join('\n') : 'no issues');

// ===== 무작위 플레이 =====
const RUNS = +process.argv[2] || 0;
if (RUNS && B.endList.length) {
  const hashStr = (s) => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
  const rnd = (seed, salt) => { let x = (seed ^ hashStr(salt)) >>> 0; x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; };
  const got = {}; const LI = B.LI; const affs = { M: [], L: [], S: [], D: [] }, affW = { M: [], L: [], S: [], D: [] }; const mins = []; const fl = []; const sprs = [];
  for (let k = 0; k < RUNS; k++) {
    const st = { aff: { W: 0, M: 0, L: 0, S: 0, D: 0 }, fl: { mong: 0, demon: 0 }, ok: 0, tot: 0, spOk: 0, spTot: 0, route: null, br: null, fin: null, seed: (Math.random() * 1e9) >>> 0 };
    const skill = Math.random();
    let id = B.start, guard = 0;
    const bias = LI[k % 4];
    while (guard++ < 400) {
      const p = B.pages[id]; if (p.end) { got[id] = (got[id] || 0) + 1; break; }
      const apply = (fx) => (fx || '').split(/\s+/).forEach(tok => { let m;
        if ((m = tok.match(/^([WMLSD])(-?\d+)$/))) st.aff[m[1]] += +m[2];
        else if ((m = tok.match(/^(mong|demon)(-?\d+)$/))) st.fl[m[1]] += +m[2];
        else if ((m = tok.match(/^br:([AB])$/))) st.br = m[1];
        else if ((m = tok.match(/^fin:([klr])$/))) st.fin = m[1];
        else if ((m = tok.match(/^route:(\w+)$/))) st.route = m[1]; });
      if (p.sp) { const ok = Math.random() < skill; st.spTot++; if (ok) st.spOk++; apply(ok ? p.sp.fs : p.sp.ff); id = (ok ? p.sp.s : p.sp.f) || p.n || B.seq[id]; if (!id) { issues.push('dead spell'); break; } continue; }
      st.tot++; if (Math.random() < skill) st.ok++;
      // 선택: 편향 있는 무작위
      let ri = Math.floor(Math.random() * p.r.length);
      const wb = k % 3 === 0 ? 'W' : bias; if (Math.random() < 0.5) { const j = p.r.findIndex(r => r[4] && (r[4].includes('route:' + bias) || new RegExp('\\b' + wb + '[23]').test(r[4]))); if (j >= 0) ri = j; }
      const r = p.r[ri];
      apply(r[4]);
      let to = r[6] || p.n || B.seq[id];
      if (to === 'ROUTE') { let R = st.route; if (!R || R === 'auto') { R = LI.slice().sort((a, b) => st.aff[b] - st.aff[a])[0]; st.route = R; } to = B.routeStart[R]; }
      if (to === 'END') { affs[st.route].push(st.aff[st.route]); affW[st.route].push(st.aff.W); sprs.push(st.spOk / st.spTot); if (st.aff.W >= B.hiW[st.route]) mins.push(Math.min(...LI.filter(k => k !== st.route).map(k => st.aff[k]))); fl.push(st.fl); to = B.resolve(st, s => rnd(st.seed, s)); }
      if (!to) { issues.push('dead at ' + id); break; }
      id = to;
    }
  }
  const missing = B.endList.filter(e => !got[e]);
  const q = a => { a.sort((x, y) => x - y); return [a[a.length >> 2], a[a.length >> 1], a[(a.length * 3) >> 2]]; };
  for (const R of LI) { if (affs[R].length) console.log(R, 'comp p25/50/75', q(affs[R]), 'hiC', B.hiC[R], ' W p25/50/75', q(affW[R]), 'hiW', B.hiW[R]); }
  mins.sort((a, b) => a - b); if (mins.length) console.log('others-min among hi p50/90/99', mins[mins.length >> 1], mins[Math.floor(mins.length * .9)], mins[Math.floor(mins.length * .99)], 'hiCommon', B.hiCommon);
  for (const f of ['mong', 'demon']) { const a = fl.map(x => x[f]).sort((x, y) => x - y); console.log(f, 'p50/75/90', a[a.length >> 1], a[(a.length * 3) >> 2], a[Math.floor(a.length * .9)]); }
  console.log('endings reached', Object.keys(got).length, '/', B.endList.length, missing.length ? 'missing ' + missing.join(',') : '');
  console.log(Object.entries(got).sort().map(([k, v]) => k + ':' + v).join(' '));
}
