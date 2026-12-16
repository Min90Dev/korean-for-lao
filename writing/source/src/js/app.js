/* 한글 쓰기·발음 앱: 화면, 쓰기판, 문제, 시험, 진도 */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const { LET, W, REP, REPOF, WRITE, BAT, PRON, TESTS, PLACE, KIND, FIX } = DATA;
  const IS_APK = typeof window.Android !== 'undefined';
  const KEY = 'hw4lao.v1';
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sample = (a, n) => shuffle(a).slice(0, n);
  const uniq = a => [...new Set(a)];
  const isJamo = c => !!LET[c];
  const JAMO = Object.keys(LET);
  const CONS = JAMO.filter(j => LET[j].pl);
  const VOWS = JAMO.filter(j => !LET[j].pl);

  /* ---------- 진도 저장 ---------- */
  const DEF = () => ({ v: 1, xp: 0, days: {}, goal: 30, it: {}, tr: {}, les: {}, tests: {}, set: { rate: 0.9, lefty: false, auto: true, sp: { port: 0.4, land: 0.44 } } });
  function merge(d, o) { for (const k in o) { if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) && d[k] && typeof d[k] === 'object') merge(d[k], o[k]); else d[k] = o[k]; } return d; }
  function load() { try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1) return merge(DEF(), o); } catch (e) { } return DEF(); }
  let S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const fmt = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => fmt(new Date());
  function streak() { let n = 0; const d = new Date(); if (!S.days[fmt(d)]) d.setDate(d.getDate() - 1); while (S.days[fmt(d)] > 0) { n++; d.setDate(d.getDate() - 1); } return n; }
  function addXP(n) {
    if (!n) return;
    const t = today(), before = S.days[t] || 0;
    S.xp += n; S.days[t] = before + n; save(); topbar();
    if (before < S.goal && S.days[t] >= S.goal) { setTimeout(() => { toast('🎯 ຮອດເປົ້າໝາຍມື້ນີ້ແລ້ວ! ເກັ່ງຫຼາຍ'); confetti(); }, 400); }
  }

  /* ---------- 소리 ---------- */
  let voice = null;
  function pickVoice() { try { const vs = speechSynthesis.getVoices(); voice = vs.find(v => /^ko(-|_|$)/i.test(v.lang)) || null; } catch (e) { voice = null; } }
  if (!IS_APK && 'speechSynthesis' in window) { pickVoice(); try { speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) { speechSynthesis.onvoiceschanged = pickVoice; } }
  function canSpeak() { if (IS_APK) { try { return Android.ttsState() === 1; } catch (e) { return false; } } return !!voice; }
  function speak(t, quiet) {
    if (!t) return;
    if (IS_APK) { try { if (Android.ttsState() === 1) Android.speak(t, S.set.rate); else if (!quiet) toast(NOVOICE); } catch (e) { } return; }
    if (!voice) { pickVoice(); if (!voice) { if (!quiet) toast(NOVOICE); return; } }
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; try { u.voice = voice; } catch (e) { } u.rate = S.set.rate; speechSynthesis.speak(u); } catch (e) { }
  }
  const NOVOICE = 'ເຄື່ອງນີ້ຍັງບໍ່ມີສຽງພາສາເກົາຫຼີ. ເບິ່ງຕົວອັກສອນລາວ ແລະ ອັງກິດແທນ.';

  /* ---------- 발음 표기 ---------- */
  const P = w => FIX[w] || KO.disp(w);
  const RO = w => KO.roman(w);
  const LO = w => KO.lao(FIX[w] || w);
  const MEAN = w => W[w] || '';
  // 들으면 같은 소리: ㅐ=ㅔ, ㅒ=ㅖ, ㅙ=ㅚ=ㅞ
  const VN = { 'ㅐ': 'ㅔ', 'ㅒ': 'ㅖ', 'ㅙ': 'ㅞ', 'ㅚ': 'ㅞ' };
  function soundKey(x) {
    const s = isJamo(x) ? LET[x].say : P(x);
    return [...s].map(c => { const d = KO.dec(c); if (!d) return c; return KO.com({ i: d.i, v: VN[d.v] || d.v, f: d.f }); }).join('');
  }
  const AMB = /[ㅐㅔㅒㅖㅙㅚㅞ]/;
  const hasAmb = x => [...x].some(c => { if (isJamo(c)) return AMB.test(c); const d = KO.dec(c); return d && AMB.test(d.v); });
  const sayOf = x => isJamo(x) ? LET[x].say : x;
  const loOf = x => isJamo(x) ? LET[x].lo : LO(x);
  const roOf = x => isJamo(x) ? LET[x].r : RO(x);

  /* ---------- 작은 도구 ---------- */
  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2400); }
  function confetti() {
    const d = document.createElement('div'); d.className = 'conf';
    const C = ['#ff8a3d', '#2459d8', '#16a05a', '#f5b301', '#e5484d', '#9b5cf6'];
    for (let i = 0; i < 46; i++) { const p = document.createElement('i'); p.style.left = rnd(100) + '%'; p.style.background = C[i % C.length]; p.style.animationDelay = (Math.random() * 0.5) + 's'; p.style.animationDuration = (1.2 + Math.random()) + 's'; d.appendChild(p); }
    document.body.appendChild(d); setTimeout(() => d.remove(), 2600);
  }
  const starsH = n => '<span class="stars">' + '★'.repeat(n) + '<span class="o">' + '★'.repeat(3 - n) + '</span></span>';
  const pctStars = p => p >= 90 ? 3 : p >= 75 ? 2 : p >= 55 ? 1 : 0;
  const sayBtn = (t, label = '🔊', cls = '') => `<button class="say ${cls}" data-say="${esc(t)}" aria-label="ຟັງ">${label}</button>`;
  const T2 = t => `${esc(t.lo)} <small class="ko">${esc(t.ko)}</small>`;
  document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) speak(b.dataset.say); });

  /* ---------- 획 그림(SVG) ---------- */
  const PC = { i: '#e5533d', v: '#2f6fe0', f: '#1a9a54', j: '#222b45' };
  let svgId = 0;
  function modelSVG(ch, o = {}) {
    const st = HW.strokes(ch), id = 'm' + (++svgId);
    const col = o.mono ? () => '#222b45' : p => PC[p];
    let s = `<svg viewBox="-6 -6 112 112" class="model ${o.cls || ''}" role="img" aria-label="${esc(ch)}"><defs>`;
    for (const k of Object.keys(PC)) s += `<marker id="${id}${k}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${o.mono ? '#222b45' : PC[k]}"/></marker>`;
    s += `</defs><rect x="-4" y="-4" width="108" height="108" rx="10" fill="#fff"/><path d="M50,-2 V102 M-2,50 H102" stroke="#e3e7ef" stroke-width="0.8" stroke-dasharray="3 3"/>`;
    st.forEach(o2 => { const d = 'M' + o2.p.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' L'); s += `<path d="${d}" fill="none" stroke="${col(o2.part)}" stroke-width="${o.w || 6}" stroke-linecap="round" stroke-linejoin="round" ${o.num === false ? '' : `marker-end="url(#${id}${o.mono ? 'j' : o2.part})"`}/>`; });
    if (o.num !== false) st.forEach((o2, k) => { const [x, y] = o2.p[0]; s += `<circle cx="${x}" cy="${y}" r="5.2" fill="#fff" stroke="${col(o2.part)}" stroke-width="1.2"/><text x="${x}" y="${y + 2.4}" text-anchor="middle" font-size="7" font-weight="700" fill="${col(o2.part)}" font-family="system-ui,sans-serif">${k + 1}</text>`; });
    return s + '</svg>';
  }

  /* ---------- 쓰기판 ---------- */
  class Pad {
    constructor(box, cb) {
      this.box = box; this.cb = cb;
      this.cv = document.createElement('canvas'); this.cv.className = 'pad'; box.appendChild(this.cv);
      this.ctx = this.cv.getContext('2d');
      this.ref = []; this.parts = []; this.mode = 'free'; this.strokes = []; this.cur = null; this.ti = 0; this.res = null; this.hint = false; this.pid = null; this.penSeen = false; this.lock = false;
      this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(box);
      const c = this.cv;
      c.addEventListener('pointerdown', e => this.down(e));
      c.addEventListener('pointermove', e => this.move(e));
      c.addEventListener('pointerup', e => this.up(e));
      c.addEventListener('pointercancel', e => this.up(e, true));
      c.addEventListener('contextmenu', e => e.preventDefault());
      this.resize();
    }
    destroy() { this.ro.disconnect(); cancelAnimationFrame(this.raf); clearTimeout(this.at); }
    resize() {
      const w = this.box.clientWidth, h = this.box.clientHeight;
      const size = Math.max(140, Math.floor(Math.min(w, h, 720)));
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      this.size = size; this.cv.style.width = size + 'px'; this.cv.style.height = size + 'px';
      this.cv.width = Math.round(size * dpr); this.cv.height = Math.round(size * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.m = size * 0.07; this.k = (size - 2 * this.m) / 100;
      if (!this.anim) this.draw();
    }
    set(ch, mode) {
      const st = HW.strokes(ch);
      this.ch = ch; this.ref = st.map(o => o.p); this.parts = st.map(o => o.part);
      this.setMode(mode);
    }
    setMode(mode) {
      this.mode = mode; this.strokes = []; this.cur = null; this.ti = 0; this.res = null; this.hint = false; this.lock = false;
      cancelAnimationFrame(this.raf); this.anim = null; clearTimeout(this.at);
      if (mode === 'watch') this.play(); else this.draw();
    }
    X(x) { return this.m + x * this.k; }
    pt(e) { const r = this.cv.getBoundingClientRect(); return [(e.clientX - r.left - this.m) / this.k, (e.clientY - r.top - this.m) / this.k]; }
    down(e) {
      if (e.pointerType === 'pen') this.penSeen = true;
      if (this.penSeen && e.pointerType === 'touch') return; // 펜을 쓰면 손바닥 터치는 무시
      if (this.pid !== null) return;
      e.preventDefault();
      if (this.mode === 'watch') { this.cb.wantTrace && this.cb.wantTrace(); return; }
      if (this.lock || this.res) return;
      clearTimeout(this.at);
      this.pid = e.pointerId; try { this.cv.setPointerCapture(e.pointerId); } catch (x) { }
      this.cur = [this.pt(e)]; this.draw();
    }
    move(e) {
      if (e.pointerId !== this.pid || !this.cur) return;
      e.preventDefault();
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (const ev of (evs.length ? evs : [e])) { const p = this.pt(ev), q = this.cur[this.cur.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.5) this.cur.push(p); }
      this.draw();
    }
    up(e, cancel) {
      if (e.pointerId !== this.pid) return;
      this.pid = null; const s = this.cur; this.cur = null;
      if (!s || cancel) { this.draw(); return; }
      if (s.length < 2 || JD.len(s) < 2.5) { this.draw(); return; }
      if (this.mode === 'trace') {
        const r = JD.traceCheck(s, this.ref, this.ti);
        if (r.k === 'ok') { this.strokes.push(s); this.ti++; this.draw(); if (this.ti >= this.ref.length) this.cb.traceDone && this.cb.traceDone(); else this.cb.say('👍 ຂີດທີ ' + this.ti + ' ຖືກ. ຕໍ່ໄປຂີດທີ ' + (this.ti + 1), 'ok'); }
        else { this.flash(s); this.cb.say(r.k === 'dir' ? '↩️ ທິດຜິດ: ເລີ່ມຈາກຈຸດສີຂຽວ ໄປຫາລູກສອນ' : r.k === 'order' ? `🔢 ນັ້ນແມ່ນຂີດທີ ${r.n}. ຂຽນຂີດທີ ${this.ti + 1} ກ່ອນ (ສີຟ້າ)` : '✏️ ລອງໃໝ່: ຂຽນທັບເສັ້ນສີຟ້າ', 'bad'); }
        return;
      }
      this.strokes.push(s); this.draw();
      this.cb.changed && this.cb.changed();
      if (S.set.auto && this.strokes.length >= this.ref.length) this.at = setTimeout(() => this.check(), 700);
    }
    flash(s) { this.bad = s; this.draw(); clearTimeout(this.ft); this.ft = setTimeout(() => { this.bad = null; this.draw(); }, 550); this.cv.classList.remove('shake'); void this.cv.offsetWidth; this.cv.classList.add('shake'); }
    undo() {
      if (this.res || this.lock) return;
      clearTimeout(this.at);
      if (this.strokes.length) { this.strokes.pop(); if (this.mode === 'trace') this.ti = Math.max(0, this.ti - 1); }
      this.draw(); this.cb.changed && this.cb.changed();
    }
    clear() { this.setMode(this.mode); this.cb.changed && this.cb.changed(); }
    showHint() { if (this.mode !== 'free') return; this.hint = true; this.draw(); clearTimeout(this.ht); this.ht = setTimeout(() => { this.hint = false; this.draw(); }, 1800); }
    check() {
      clearTimeout(this.at);
      if (this.res || this.lock) return null;
      const res = JD.grade(this.strokes, this.ref, this.mode === 'test' ? 'test' : 'practice');
      if (res.issues[0] && res.issues[0].k === 'empty') { this.cb.say('✍️ ຂຽນໃສ່ກ່ອນ ແລ້ວຈຶ່ງກົດກວດ', 'warn'); return null; }
      this.res = res; this.draw(); this.cb.result && this.cb.result(res); return res;
    }
    // 그리기
    line(p, w, col, dash) {
      const c = this.ctx; if (!p || p.length < 1) return;
      c.beginPath(); c.lineWidth = w * this.k; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash(dash ? dash.map(v => v * this.k) : []);
      c.moveTo(this.X(p[0][0]), this.X(p[0][1]));
      if (p.length === 1) c.lineTo(this.X(p[0][0]) + 0.1, this.X(p[0][1]));
      for (let i = 1; i < p.length - 1; i++) { const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2; c.quadraticCurveTo(this.X(p[i][0]), this.X(p[i][1]), this.X(mx), this.X(my)); }
      if (p.length > 1) c.lineTo(this.X(p[p.length - 1][0]), this.X(p[p.length - 1][1]));
      c.stroke(); c.setLineDash([]);
    }
    badge(p, n, col) {
      const c = this.ctx, x = this.X(p[0]), y = this.X(p[1]), r = 3.3 * this.k;
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = col; c.stroke();
      c.fillStyle = col; c.font = `700 ${4.4 * this.k}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, x, y + 0.3);
    }
    arrow(p, col) {
      const n = p.length; if (n < 2) return; const a = p[n - 1]; let b = p[n - 2];
      for (let i = n - 2; i >= 0; i--) { b = p[i]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 3) break; }
      const ang = Math.atan2(a[1] - b[1], a[0] - b[0]), L = 5;
      const c = this.ctx; c.beginPath(); c.fillStyle = col;
      c.moveTo(this.X(a[0] + Math.cos(ang) * 2), this.X(a[1] + Math.sin(ang) * 2));
      c.lineTo(this.X(a[0] + Math.cos(ang + 2.5) * L), this.X(a[1] + Math.sin(ang + 2.5) * L));
      c.lineTo(this.X(a[0] + Math.cos(ang - 2.5) * L), this.X(a[1] + Math.sin(ang - 2.5) * L)); c.fill();
    }
    grid() {
      const c = this.ctx, s = this.size; c.clearRect(0, 0, s, s);
      c.strokeStyle = '#e6eaf2'; c.lineWidth = 1; c.setLineDash([5, 5]);
      c.beginPath(); c.moveTo(s / 2, this.m * 0.5); c.lineTo(s / 2, s - this.m * 0.5); c.moveTo(this.m * 0.5, s / 2); c.lineTo(s - this.m * 0.5, s / 2); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#d5dbe7'; c.lineWidth = 1.2; c.strokeRect(this.m * 0.5, this.m * 0.5, s - this.m, s - this.m);
    }
    draw() {
      if (!this.ctx) return;
      this.grid();
      const R = this.ref, ink = '#1d2a4d';
      if (this.mode === 'trace') {
        R.forEach(p => this.line(p, 8, '#e9edf5'));
        if (this.ti < R.length) { const p = R[this.ti]; this.line(p, 8, '#bcd3ff'); this.arrow(p, '#5b8def'); }
        R.forEach((p, k) => { if (k >= this.ti) this.badge(p[0], k + 1, k === this.ti ? '#16a05a' : '#9aa3b5'); });
        this.strokes.forEach(p => this.line(p, 4.4, '#16a05a'));
      } else if (this.mode === 'watch' && !this.anim) {
        R.forEach((p, k) => { this.line(p, 6, PC[this.parts[k]] || ink); this.arrow(p, PC[this.parts[k]] || ink); });
        R.forEach((p, k) => this.badge(p[0], k + 1, PC[this.parts[k]] || ink));
      } else if (this.res) {
        R.forEach(p => this.line(p, 8, '#d7f2e2'));
        R.forEach((p, k) => this.badge(p[0], k + 1, '#4bb57d'));
        const bad = new Map();
        for (const q of this.res.per) if (q.i >= 0) { if (q.s < 0.35 || q.pos) bad.set(q.i, ['#e5484d', q.j + 1]); else if (q.rev || q.order) bad.set(q.i, ['#d97706', q.j + 1]); }
        this.strokes.forEach((p, i) => { const b = bad.get(i); this.line(p, 4.4, b ? b[0] : (this.res.extra.includes(i) ? '#e5484d' : ink), this.res.extra.includes(i) ? [3, 3] : null); });
        this.strokes.forEach((p, i) => { const b = bad.get(i); if (b) this.badge(p[p.length - 1], b[1], b[0]); });
      } else {
        if (this.hint) R.forEach(p => this.line(p, 7, '#e3e9f6'));
        this.strokes.forEach(p => this.line(p, 4.4, ink));
      }
      if (this.bad) this.line(this.bad, 4.4, '#e5484d');
      if (this.cur) this.line(this.cur, 4.4, this.mode === 'trace' ? '#2459d8' : ink);
    }
    play() {
      const R = this.ref; if (!R.length) return;
      const lens = R.map(p => JD.len(p)), speed = 95; // 단위/초
      let k = 0, t0 = performance.now(), wait = 0;
      this.anim = true;
      const step = now => {
        if (this.mode !== 'watch') return;
        this.grid();
        R.forEach(p => this.line(p, 6, '#f0f2f7'));
        for (let i = 0; i < k; i++) this.line(R[i], 6, PC[this.parts[i]]);
        let done = false;
        if (k < R.length) {
          const el = (now - t0) / 1000 * speed;
          const p = R[k]; let acc = 0; const part = [p[0]];
          for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (acc + d <= el) { part.push(p[i]); acc += d; } else { const f = (el - acc) / d; part.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f]); break; } }
          this.line(part, 6, PC[this.parts[k]]);
          for (let i = 0; i <= k; i++) this.badge(R[i][0], i + 1, PC[this.parts[i]]);
          if (el >= lens[k]) { if (!wait) wait = now; if (now - wait > 220) { k++; t0 = now; wait = 0; } }
        } else done = true;
        if (done) { this.anim = null; this.draw(); this.cb.watchDone && this.cb.watchDone(); return; }
        this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    }
  }
  const ISSUE = {
    empty: () => 'ຍັງບໍ່ໄດ້ຂຽນ',
    count: i => `ຕ້ອງມີ ${i.want} ຂີດ, ເຈົ້າຂຽນ ${i.got} ຂີດ`,
    miss: i => `ຂາດຂີດທີ ${i.n}`,
    shape: i => `ຂີດທີ ${i.n} ຮູບບໍ່ຖືກ`,
    pos: i => `ຂີດທີ ${i.n} ຢູ່ຜິດບ່ອນ`,
    dir: i => `ຂີດທີ ${i.n} ຂຽນກັບທິດ`,
    order: i => `ຂີດທີ ${i.n} ຜິດລຳດັບ (ເຈົ້າຂຽນເປັນຂີດທີ ${i.at})`,
    neat: i => `ຂີດທີ ${i.n} ຂຽນໃຫ້ງາມກວ່ານີ້ໄດ້`,
  };
  const issuesH = res => res.issues.length ? '<ul>' + res.issues.slice(0, 4).map(i => `<li>${ISSUE[i.k](i)}</li>`).join('') + '</ul>' : '';

  /* ---------- 설명 화면 조각 ---------- */
  function sideFor(j) {
    const L = LET[j];
    if (!L.pl) return ART.side({ hump: L.hu, open: L.op, round: L.rd, label: L.n });
    return ART.place(L.pl, { nasal: L.nas, asp: L.k === 'asp', label: L.n });
  }
  function exH(w, o = {}) {
    const p = P(w), m = MEAN(w);
    return `<button class="ex" data-say="${esc(w)}"><span class="w ko">${esc(w)}${p !== w || o.showP ? `<small>[${esc(p)}]</small>` : ''}</span><span class="m">${m ? `<b>${esc(m)}</b><br>` : ''}${esc(LO(w))} · ${esc(RO(w))}</span><span>🔊</span></button>`;
  }
  function jamoInfo(j) {
    const L = LET[j];
    let s = `<div class="letter">${modelSVG(j)}<div class="meta"><div class="nm"><span class="ko">${j}</span> <span class="ko" style="font-size:17px;color:var(--sub)">${esc(L.n)}</span></div>`;
    s += `<div class="snd"><span class="tag lo">ລາວ: ${esc(L.lo)}</span><span class="tag en">EN: ${esc(L.r)}</span>`;
    if (L.pl && L.lf) s += `<span class="tag">ຕົວສະກົດ: ${esc(L.lf)}</span>`;
    if (L.k) s += `<span class="tag">${esc(KIND[L.k].lo)}</span>`;
    s += `</div><div class="row" style="margin-top:8px">${sayBtn(L.say, '🔊 ' + L.say)}${L.pl ? sayBtn(L.n, '🔊 ' + L.n, 'sm') : ''}</div></div></div>`;
    s += `<div class="tip">${esc(L.tip)}</div><div class="arts">`;
    if (L.pl) {
      s += `<figure>${sideFor(j)}<figcaption>${esc(PLACE[L.pl].lo)}${L.nas ? ' · ລົມອອກທາງດັງ' : ''}</figcaption></figure>`;
      if (L.k) s += `<figure>${ART.breath(L.k)}<figcaption>${esc(KIND[L.k].lo)}</figcaption></figure>`;
    } else {
      s += `<figure>${ART.mouth(L.m)}<figcaption>ຮູບປາກ</figcaption></figure><figure>${sideFor(j)}<figcaption>ບ່ອນລີ້ນ</figcaption></figure>`;
      const base = { 'ㅑ': 'ㅏ', 'ㅕ': 'ㅓ', 'ㅛ': 'ㅗ', 'ㅠ': 'ㅜ', 'ㅒ': 'ㅐ', 'ㅖ': 'ㅔ', 'ㅘ': 'ㅏ', 'ㅙ': 'ㅐ', 'ㅚ': 'ㅔ', 'ㅝ': 'ㅓ', 'ㅞ': 'ㅔ', 'ㅟ': 'ㅣ', 'ㅢ': 'ㅣ' }[j] || j;
      s += `<figure>${ART.chart(base, ['ລີ້ນໜ້າ', 'ລີ້ນຫຼັງ'])}<figcaption>ລີ້ນສູງ-ຕ່ຳ, ໜ້າ-ຫຼັງ</figcaption></figure>`;
    }
    s += `</div><div class="exs">${L.ex.map(w => exH(w)).join('')}</div>`;
    return s;
  }
  function sylParts(ch) {
    const d = HW.dec(ch); if (!d) return '';
    const fr = HW.VT(d.v) + (d.f ? 'F' : '');
    let s = `<div class="row" style="gap:12px;align-items:center"><div class="mini">${ART.frame(fr)}</div><div class="parts ko"><span class="p pi">${d.i === 'ㅇ' ? 'ㅇ' : d.i}</span>+<span class="p pv">${d.v}</span>${d.f ? `+<span class="p pf">${d.f}</span>` : ''}=<span>${ch}</span></div></div>`;
    const notes = [];
    if (d.i === 'ㅇ') notes.push('ㅇ ຢູ່ຕົ້ນ = ບໍ່ມີສຽງ');
    if (d.f) { const r = REPOF[d.f]; if (r) notes.push(`ຕົວສະກົດ ${d.f} → ສຽງ ${REP[r].lo} (${REP[r].r})`); }
    if (notes.length) s += `<div class="note">${notes.map(esc).join(' · ')}</div>`;
    return s;
  }
  function sylInfo(ch, word) {
    let s = '';
    if (word && word.length > 1) {
      const p = P(word), m = MEAN(word);
      s += `<div class="row" style="justify-content:space-between"><div><div class="ko" style="font-size:34px;font-weight:800;line-height:1.1">${esc(word)}</div>${m ? `<div style="font-weight:700">${esc(m)}</div>` : ''}</div>${sayBtn(word, '🔊 ' + word)}</div>`;
      s += `<div class="snd">${p !== word ? `<span class="tag ko">ອ່ານ [${esc(p)}]</span>` : ''}<span class="tag lo">ລາວ: ${esc(LO(word))}</span><span class="tag en">EN: ${esc(RO(word))}</span></div>`;
      s += `<h2 class="sec">ພະຍາງທີ່ກຳລັງຂຽນ</h2>`;
    }
    s += `<div class="letter">${modelSVG(ch)}<div class="meta">${sylParts(ch)}<div class="snd"><span class="tag lo">ລາວ: ${esc(LO(ch))}</span><span class="tag en">EN: ${esc(RO(ch))}</span></div><div class="row" style="margin-top:8px">${sayBtn(ch, '🔊 ' + ch)}</div></div></div>`;
    if (!word && MEAN(ch)) s += `<div class="tip">${esc(ch)} = ${esc(MEAN(ch))}</div>`;
    return s;
  }
  function repBlock(k) {
    const R = REP[k];
    return `<div class="card" style="margin-bottom:10px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">ສຽງທ້າຍ <span style="color:var(--pri)">${esc(R.lo)}</span> (${esc(R.r)})</h3>${sayBtn(R.ex[0], '🔊')}</div>
      <div class="arts"><figure>${ART.place(R.pl, { air: R.nas ? 'nose' : R.pl === 'liq' ? 'mouth' : 'none', tip: R.pl === 'liq' ? ART.T.alv.tip : undefined })}<figcaption>${esc(PLACE[R.pl].lo)}</figcaption></figure></div>
      <div class="note">ຕົວອັກສອນທີ່ອອກສຽງນີ້ເມື່ອເປັນຕົວສະກົດ:</div><div class="parts ko">${R.lt.map(l => `<span class="p pf">${l}</span>`).join('')}</div><div class="tip">${esc(R.tip)}</div></div>`;
  }
  const noteH = l => l.note ? `<div class="tip">${l.note.includes('<b>') ? l.note : esc(l.note)}</div>` : '';
  function wordList(ws, showP = true) { return `<div class="exs">${ws.map(w => exH(w, { showP })).join('')}</div>`; }

  // 단원 개요 (문제 풀 때 왼쪽/위에 보이는 공부 내용)
  function overview(l) {
    let s = `<h3 style="margin:0 0 6px">${T2(l.t)}</h3>` + noteH(l);
    const its = writeItems(l);
    if (l.pl && l.kind === 'place') {
      s += `<div class="arts"><figure>${ART.place(l.pl, { nasal: l.pl === 'lab' || l.pl === 'alv' || l.pl === 'vel' ? false : false })}<figcaption>${esc(PLACE[l.pl].lo)}</figcaption></figure></div>`;
      s += `<div class="items">${[...l.lt].map(j => `<button class="item" data-say="${esc(LET[j].say)}"><span class="k ko">${j}</span><span class="note">${esc(LET[j].lo)} · ${esc(LET[j].r)}</span>${LET[j].k ? `<span class="note">${esc(KIND[LET[j].k].lo)}</span>` : LET[j].nas ? '<span class="note">ສຽງດັງ</span>' : ''}</button>`).join('')}</div>`;
      const ks = uniq([...l.lt].map(j => LET[j].k).filter(Boolean));
      if (ks.length > 1) s += `<div class="arts">${ks.map(k => `<figure>${ART.breath(k)}<figcaption>${esc(KIND[k].lo)}</figcaption></figure>`).join('')}</div>`;
    } else if (l.kind === 'liq') {
      s += `<div class="arts"><figure>${ART.place('liq')}<figcaption>ຣ (r): ດີດປາຍລີ້ນ</figcaption></figure><figure>${ART.side({ tip: ART.T.alv.tip, hump: ART.T.alv.hump, mark: [47, 93] })}<figcaption>ລ (l): ແຕະຄ້າງໄວ້</figcaption></figure></div>`;
      s += `<div class="exs">${l.words2.map(w => { const t = rlOf(w); return `<button class="ex" data-say="${esc(w)}"><span class="w ko">${esc(w)}</span><span class="m"><b>${t === 'r' ? 'ຣ (r)' : 'ລ (l)'}</b> · ${esc(MEAN(w))}<br>${esc(LO(w))} · ${esc(RO(w))}</span><span>🔊</span></button>`; }).join('')}</div>`;
    } else if (l.kind === 'three') {
      s += `<div class="arts">${['plain', 'tense', 'asp'].map(k => `<figure>${ART.breath(k)}<figcaption>${esc(KIND[k].lo)}</figcaption></figure>`).join('')}</div>`;
      s += `<table class="tbl"><tr><th>${esc(KIND.plain.lo)}</th><th>${esc(KIND.tense.lo)}</th><th>${esc(KIND.asp.lo)}</th></tr>${l.sets.map(st => { const [a, b, c] = [...st]; const cell = j => j ? `<td><button class="say sm" data-say="${esc(LET[j].say)}">${j} ${esc(LET[j].say)}</button> <span class="note">${esc(LET[j].lo)}</span></td>` : '<td>—</td>'; return `<tr>${cell(a)}${cell(b)}${cell(c)}</tr>`; }).join('')}</table>`;
      s += `<h2 class="sec">ຄຳສັບ</h2>` + wordList(l.words2, false);
    } else if (l.kind === 'vowel' || l.kind === 'vpair') {
      const vs = l.kind === 'vpair' ? l.pairs.flat() : [...l.lt];
      s += `<div class="items" style="grid-template-columns:repeat(auto-fill,minmax(100px,1fr))">${vs.map(v => `<button class="item" data-say="${esc(LET[v].say)}"><span class="k ko">${v}</span>${ART.mouth(LET[v].m)}<span class="note">${esc(LET[v].lo)} · ${esc(LET[v].r)}</span></button>`).join('')}</div>`;
      if (l.kind === 'vpair') s += `<div class="arts">${vs.map(v => `<figure>${sideFor(v)}<figcaption class="ko">${v}</figcaption></figure>`).join('')}</div>`;
      else s += `<div class="arts"><figure>${ART.chart(vs.join(''), ['ລີ້ນໜ້າ', 'ລີ້ນຫຼັງ'])}<figcaption>ບ່ອນລີ້ນ</figcaption></figure></div>`;
      if (l.words2) s += `<h2 class="sec">ຄຳສັບ</h2>` + wordList(l.words2, false);
    } else if (l.kind === 'rep') {
      s = repBlock(l.rep) + `<h2 class="sec">ຄຳສັບ</h2>` + wordList(REP[l.rep].ex);
    } else if (l.words2) {
      s += wordList(l.words2);
    } else if (its.length) {
      s += `<div class="items${its[0].length > 1 ? ' wd' : ''}">${its.map(x => `<button class="item${(S.it[x] || 0) >= 55 ? ' has' : ''}" data-say="${esc(sayOf(x))}"><span class="k ko">${esc(x)}</span><span class="note">${esc(loOf(x))} · ${esc(roOf(x))}</span>${(S.it[x] || 0) ? starsH(JD.stars(S.it[x])) : ''}</button>`).join('')}</div>`;
    }
    return s;
  }

  /* ---------- 단원 정보 ---------- */
  const ALL_LES = [...WRITE, ...BAT, ...PRON];
  function writeItems(l) { if (l.words) return l.words; if (l.kind === 'rep') return REP[l.rep].ex; if (l.items && (!l.kind || l.kind === 'intro' || l.kind === 'dbl')) return [...l.items]; return []; }
  const hasQuiz = l => true;
  function lesProg(l) {
    const its = writeItems(l); let got = 0, st = 0;
    for (const x of its) { const b = S.it[x] || 0; if (b >= 55) got++; st += JD.stars(b); }
    const q = S.les[l.id] && S.les[l.id].q;
    const qd = q != null && q >= 55 ? 1 : 0;
    const total = its.length + 1, pct = Math.round((got + qd) / total * 100);
    let stars = its.length ? Math.floor(st / its.length) : pctStars(q || 0);
    if (its.length && q != null) stars = Math.min(stars, pctStars(q)) || (got === its.length ? 1 : 0);
    if (its.length && q == null) stars = Math.min(stars, got === its.length ? 3 : 0);
    return { pct, stars, done: got === its.length && qd === 1 };
  }
  function checkLesson(l) {
    const p = lesProg(l); S.les[l.id] = S.les[l.id] || {};
    if (p.done && !S.les[l.id].done) { S.les[l.id].done = 1; save(); addXP(10); confetti(); toast('🎉 ຈົບບົດຮຽນ: ' + l.t.lo + ' (+10 XP)'); return true; }
    return false;
  }
  const glyph = l => l.kind === 'rep' ? l.rep : l.pl && l.kind === 'place' ? l.lt[0] : l.kind === 'liq' ? 'ㄹ' : l.kind === 'three' ? 'ㄲ' : l.kind === 'vpair' ? 'ㅓㅗ' : l.lt ? l.lt[0] : l.words ? l.words[0][0] : l.words2 ? l.words2[0][0] : l.items[0];

  /* ---------- 문제 만들기 ---------- */
  const optH = (x, ko = true) => ({ h: `<span class="${ko ? 'ko' : ''}">${esc(x)}</span>`, key: x });
  function listenPrompt(x, q) {
    const say = sayOf(x);
    if (canSpeak()) return { prompt: `<div class="qq">🎧 ${q}</div><button class="say" data-say="${esc(say)}" style="font-size:22px;padding:14px 26px">🔊 ຟັງ</button>${hasAmb(x) ? `<div class="note" style="margin-top:6px">EN: ${esc(roOf(x))}</div>` : ''}`, say };
    return { prompt: `<div class="qq">👀 ${q}</div><div style="font-size:30px;font-weight:800">${esc(loOf(x))}</div><div class="note">EN: ${esc(roOf(x))}</div>` };
  }
  function pickDistinct(ans, pool, n, keyf) {
    const k0 = keyf(ans), seen = new Set([k0]), out = [];
    for (const x of shuffle(pool)) { if (x === ans) continue; const k = keyf(x); if (seen.has(k)) continue; seen.add(k); out.push(x); if (out.length >= n) break; }
    return out;
  }
  function mk(prompt, ans, wrong, o = {}) {
    const opts = shuffle([{ ...ans, ok: true }, ...wrong.map(w => ({ ...w, ok: false }))]);
    return Object.assign({ prompt, opts }, o);
  }
  // 1. 듣고 글자 고르기
  function qListen(x, pool) {
    const lp = listenPrompt(x, isJamo(x) ? 'ຟັງແລ້ວເລືອກຕົວອັກສອນ' : 'ຟັງແລ້ວເລືອກໃຫ້ຖືກ');
    const wr = pickDistinct(x, pool, 3, soundKey);
    return mk(lp.prompt, optH(x), wr.map(w => optH(w)), { say: lp.say, why: `<span class="ko">${esc(x)}</span> = ${esc(loOf(x))} (${esc(roOf(x))})`, big: true });
  }
  // 2. 라오/영문 보고 한글 고르기
  function qLao2Ko(x, pool) {
    const wr = pickDistinct(x, pool, 3, y => loOf(y) + '|' + roOf(y));
    return mk(`<div class="qq">ຕົວໃດອ່ານວ່າ</div><div style="font-size:30px;font-weight:800">${esc(loOf(x))}</div><div class="note">EN: ${esc(roOf(x))}</div>`, optH(x), wr.map(w => optH(w)), { why: `<span class="ko">${esc(x)}</span> = ${esc(loOf(x))} (${esc(roOf(x))})`, big: true, say: null, after: sayOf(x) });
  }
  // 3. 한글 보고 소리 고르기
  function qKo2Lao(x, pool) {
    const lab = y => `${loOf(y)} · ${roOf(y)}`;
    const wr = pickDistinct(x, pool, 3, lab);
    return mk(`<div class="qq">ອ່ານວ່າແນວໃດ?</div><div class="qk ko">${esc(x)}</div>`, { h: esc(lab(x)) }, wr.map(w => ({ h: esc(lab(w)) })), { why: `<span class="ko">${esc(x)}</span> = ${esc(lab(x))}`, after: sayOf(x) });
  }
  // 4. 뜻
  function qMeaning(w, pool) {
    const wr = pickDistinct(w, pool.filter(MEAN), 3, MEAN);
    return mk(`<div class="qq">ຄຳນີ້ໝາຍເຖິງຫຍັງ?</div><div class="qk ko" style="font-size:54px">${esc(w)}</div>`, { h: esc(MEAN(w)) }, wr.map(y => ({ h: esc(MEAN(y)) })), { why: `<span class="ko">${esc(w)}</span> = ${esc(MEAN(w))}`, after: w });
  }
  // 5. 실제 발음
  const comAll = T => T.map(t => t.s ? KO.com(t) : t.c).join('');
  function pronCands(w) {
    const ok = P(w), c = new Set();
    const add = x => { if (x && x !== ok && KO.isHangul(x)) c.add(x); };
    add(w); add(comAll(KO.pron(w, false))); add([...w].map(ch => KO.disp(ch)).join(''));
    const T = KO.pron(FIX[w] || w); const DT = { 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ', 'ㅋ': 'ㄱ', 'ㅌ': 'ㄷ', 'ㅍ': 'ㅂ', 'ㅊ': 'ㅈ' };
    add(comAll(T.map(t => t.s && DT[t.i] ? Object.assign({}, t, { i: DT[t.i] }) : t)));
    const reps = Object.keys(REP);
    T.forEach((t, k) => { if (t.s && t.f) for (const r of shuffle(reps).slice(0, 2)) if (r !== t.f) add(comAll(T.map((u, m) => m === k ? Object.assign({}, u, { f: r }) : u))); });
    T.forEach((t, k) => { if (t.s && t.i === 'ㅇ' && k > 0 && T[k - 1].s && !T[k - 1].f) { /* 연음 안 한 꼴 */ } });
    return [...c];
  }
  function qPron(w) {
    const ok = P(w), cs = pronCands(w);
    const wr = sample(cs, 3);
    return mk(`<div class="qq">ອ່ານອອກສຽງແທ້ແນວໃດ?</div><div class="qk ko" style="font-size:54px">${esc(w)}</div>`, { h: `<span class="ko">[${esc(ok)}]</span>` }, wr.map(x => ({ h: `<span class="ko">[${esc(x)}]</span>` })), { why: `<span class="ko">${esc(w)} → [${esc(ok)}]</span> · ${esc(LO(w))} · ${esc(RO(w))}${MEAN(w) ? ' · ' + esc(MEAN(w)) : ''}`, after: w });
  }
  // 6. 받침 소리
  const repLab = r => `${REP[r].lo} (${REP[r].r})`;
  function lastFinal(w) { for (let i = w.length - 1; i >= 0; i--) { const d = HW.dec(w[i]); if (d && d.f) return { ch: w[i], f: d.f }; } return null; }
  function qFinal(w) {
    const lf = lastFinal(w); const r = REPOF[lf.f];
    const wr = sample(Object.keys(REP).filter(x => x !== r), 3);
    const shown = w.length > 1 ? w.replace(lf.ch, `<u>${lf.ch}</u>`) : w;
    return mk(`<div class="qq">ຕົວສະກົດ ${w.length > 1 ? '(ພະຍາງທີ່ຂີດກ້ອງ) ' : ''}ອອກສຽງຫຍັງ?</div><div class="qk ko" style="font-size:58px">${shown}</div>`, { h: esc(repLab(r)) }, wr.map(x => ({ h: esc(repLab(x)) })), { why: `<span class="ko">${esc(lf.ch)}</span>: ຕົວສະກົດ <span class="ko">${lf.f}</span> → ສຽງ ${esc(repLab(r))}`, after: w });
  }
  function qSameFinal(r) {
    const ans = sample(REP[r].ex, 1)[0];
    const others = Object.keys(REP).filter(x => x !== r).flatMap(x => REP[x].ex).filter(w => { const lf = lastFinal(w); return lf && REPOF[lf.f] !== r && w.length === 1; });
    const wr = sample(others, 3);
    return mk(`<div class="qq">ຄຳໃດລົງທ້າຍດ້ວຍສຽງ ${esc(repLab(r))}?</div>`, optH(ans), wr.map(w => optH(w)), { why: `<span class="ko">${esc(ans)}</span> [${esc(P(ans))}] · ${esc(MEAN(ans))}`, big: true, after: ans });
  }
  // 7. 글자 짜임: 받침/첫소리/모음 고르기
  function qPart(ch) {
    const d = HW.dec(ch); const which = d.f && Math.random() < 0.6 ? 'f' : sample(['i', 'v'], 1)[0];
    const ans = d[which], lab = { i: 'ພະຍັນຊະນະຕົ້ນ', v: 'ສະຫຼະ', f: 'ຕົວສະກົດ' }[which];
    const pool = which === 'v' ? VOWS : CONS.filter(c => c !== 'ㄸ' && c !== 'ㅃ' && c !== 'ㅉ');
    const wr = sample(pool.filter(x => x !== ans && x !== d.i && x !== d.v && x !== d.f), 3);
    return mk(`<div class="qq">${lab}ຂອງ <span class="ko">${esc(ch)}</span> ແມ່ນຕົວໃດ?</div><div class="qk ko">${esc(ch)}</div>`, optH(ans), wr.map(x => optH(x)), { why: `<span class="ko">${esc(ch)} = ${d.i} + ${d.v}${d.f ? ' + ' + d.f : ''}</span>`, big: true, after: ch });
  }
  // 8. 소리 나는 곳
  const PLS = ['lab', 'alv', 'alvS', 'pal', 'vel', 'glo'];
  function qPlace(j) {
    const pl = LET[j].pl === 'liq' ? 'alv' : LET[j].pl; const wr = sample(PLS.filter(p => p !== pl && !(pl === 'alv' && p === 'alvS') && !(pl === 'alvS' && p === 'alv')), 3);
    const op = p => ({ h: ART.place(p) + `<div class="note">${esc(PLACE[p].lo)}</div>` });
    return mk(`<div class="qq">ອອກສຽງ <span class="ko">${j}</span> ລີ້ນ/ສົບຢູ່ໃສ?</div><div class="qk ko">${j}</div>`, op(pl), wr.map(op), { why: `<span class="ko">${j}</span>: ${esc(PLACE[LET[j].pl].lo)}`, after: LET[j].say, pics: true });
  }
  function qPlaceRev(pl) {
    const ans = sample(CONS.filter(c => LET[c].pl === pl), 1)[0];
    const wr = sample(CONS.filter(c => LET[c].pl !== pl && !(pl === 'alv' && LET[c].pl === 'liq')), 3);
    return mk(`<div class="qq">ຮູບນີ້ແມ່ນສຽງໃດ?</div><div style="max-width:200px;margin:0 auto">${ART.place(pl)}</div>`, optH(ans), wr.map(x => optH(x)), { why: `<span class="ko">${ans}</span>: ${esc(PLACE[pl].lo)}`, big: true, after: LET[ans].say });
  }
  // 9. 세기
  function qKind(j) {
    const k = LET[j].k; const wr = Object.keys(KIND).filter(x => x !== k);
    const op = x => ({ h: ART.breath(x) + `<div class="note">${esc(KIND[x].lo)}</div>` });
    return mk(`<div class="qq"><span class="ko">${j}</span> (${esc(LET[j].say)}) ແມ່ນສຽງແບບໃດ?</div>`, op(k), wr.map(op), { why: `<span class="ko">${j}</span>: ${esc(KIND[k].lo)}`, after: LET[j].say, pics: true });
  }
  function qThree(set) {
    const js = [...set], ans = js[rnd(js.length)];
    const lp = listenPrompt(ans, 'ຟັງແລ້ວເລືອກ: ທຳມະດາ, ແຂງ ຫຼື ລົມ?');
    return mk(lp.prompt, { h: `<span class="ko">${LET[ans].say}</span><div class="note">${esc(KIND[LET[ans].k].lo)}</div>` }, js.filter(x => x !== ans).map(x => ({ h: `<span class="ko">${LET[x].say}</span><div class="note">${esc(KIND[LET[x].k].lo)}</div>` })), { say: lp.say, why: `<span class="ko">${LET[ans].say}</span> = ${esc(LET[ans].lo)} · ${esc(LET[ans].r)} · ${esc(KIND[LET[ans].k].lo)}`, big: true });
  }
  function qThreeWord(ws) {
    // 같은 짝(가다/까다/카드...)에서 듣고 고르기
    const groups = [['가다', '까다', '카드'], ['달', '딸', '탈'], ['불', '뿔', '풀'], ['사다', '싸다'], ['자다', '짜요', '차다']];
    const g = sample(groups, 1)[0], ans = sample(g, 1)[0];
    const lp = listenPrompt(ans, 'ຟັງແລ້ວເລືອກຄຳ');
    return mk(lp.prompt, optH(ans), g.filter(x => x !== ans).map(x => optH(x)), { say: lp.say, why: `<span class="ko">${esc(ans)}</span> · ${esc(MEAN(ans))} · ${esc(LO(ans))} · ${esc(RO(ans))}`, big: true });
  }
  // 10. 입 모양
  const MVOW = ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅡ', 'ㅣ', 'ㅔ'];
  function qMouth(v, pool) {
    pool = pool || MVOW;
    const key = y => { const m = LET[y].m; return m.w + ',' + m.h + ',' + (m.round || 0); };
    const wr = pickDistinct(v, pool.length >= 4 ? pool : MVOW, Math.min(3, (pool.length >= 4 ? pool : MVOW).length - 1), key);
    return mk(`<div class="qq">ຮູບປາກນີ້ແມ່ນສະຫຼະໃດ?</div><div style="max-width:170px;margin:0 auto">${ART.mouth(LET[v].m)}</div>`, optH(v), wr.map(x => optH(x)), { why: `<span class="ko">${v}</span> = ${esc(LET[v].lo)} (${esc(LET[v].r)})`, big: true, after: LET[v].say });
  }
  // 11. ㄹ: r / l
  function rlOf(w) { const T = KO.pron(w); for (let k = 0; k < T.length; k++) { const t = T[k]; if (!t.s) continue; if (t.i === 'ㄹ') return k > 0 && T[k - 1].f === 'ㄹ' ? 'l' : 'r'; if (t.f === 'ㄹ') return 'l'; } return 'r'; }
  function qRL(w) {
    const t = rlOf(w);
    return mk(`<div class="qq">ໃນຄຳນີ້ ㄹ ອອກສຽງແນວໃດ?</div><div class="qk ko" style="font-size:54px">${esc(w)}</div>`, { h: t === 'r' ? 'ຣ (r): ດີດລີ້ນ' : 'ລ (l): ແຕະຄ້າງ' }, [{ h: t === 'r' ? 'ລ (l): ແຕະຄ້າງ' : 'ຣ (r): ດີດລີ້ນ' }], { why: `<span class="ko">${esc(w)}</span> · ${esc(RO(w))} · ${esc(MEAN(w))}`, after: w });
  }

  // 단원별 문제 묶음
  function lessonQuiz(l) {
    const its = writeItems(l), N = 8; let qs = [];
    const add = (f, n) => { for (let i = 0; i < n; i++) { try { const q = f(i); if (q && q.opts.length >= 2) qs.push(q); } catch (e) { } } };
    const cyc = (a, i) => a[i % a.length];
    if (!l.kind && its.length && isJamo(its[0])) {
      const pool = uniq([...its, ...(VOWS.includes(its[0]) ? VOWS : CONS)]); const sh = shuffle(its);
      add(i => qListen(cyc(sh, i), pool), 3); add(i => qLao2Ko(cyc(sh, i + 3), pool), 3); add(i => qKo2Lao(cyc(sh, i + 6), pool), 2);
      if (VOWS.includes(its[0])) qs.push(qMouth(sample(its.filter(v => MVOW.includes(v)).concat(['ㅏ']), 1)[0]));
    } else if (!l.kind && l.items) {
      const sh = shuffle(its);
      add(i => qListen(cyc(sh, i), its), 3); add(i => qLao2Ko(cyc(sh, i + 3), its), 3); add(i => qKo2Lao(cyc(sh, i + 6), its), 2);
    } else if (l.words) {
      const sh = shuffle(its);
      add(i => qMeaning(cyc(sh, i), its), 3); add(i => qListen(cyc(sh, i + 3), its), 3); add(i => qLao2Ko(cyc(sh, i + 6), its), 2);
      if (l.kind === 'words') add(i => qFinal(sample(its.filter(lastFinal), 1)[0]), 2);
    } else if (l.kind === 'intro') {
      const sh = shuffle(its); add(i => qPart(cyc(sh, i)), 4); add(i => qFinal(cyc(sh, i + 4)), 2); add(i => qListen(cyc(sh, i), its), 2);
    } else if (l.kind === 'rep') {
      const allEx = Object.values(REP).flatMap(r => r.ex);
      add(i => qFinal(i < 3 ? cyc(shuffle(REP[l.rep].ex), i) : sample(allEx, 1)[0]), 5); add(() => qSameFinal(l.rep), 2); add(() => qMeaning(sample(REP[l.rep].ex, 1)[0], allEx), 1);
    } else if (l.kind === 'dbl') {
      const sh = shuffle(l.words2); add(i => qPron(cyc(sh, i)), 5); add(i => qFinal(cyc(shuffle(l.words2.filter(w => w.length === 1)), i)), 3);
    } else if (l.kind === 'rule') {
      const sh = shuffle(l.words2); add(i => qPron(cyc(sh, i)), 8);
    } else if (l.kind === 'place') {
      const lt = [...l.lt];
      add(i => qPlace(cyc(shuffle(lt), i)), 3); add(() => qPlaceRev(l.pl), 2); add(i => qListen(cyc(shuffle(lt), i), CONS), 2);
      const ks = lt.filter(j => LET[j].k); if (ks.length) add(i => qKind(cyc(shuffle(ks), i)), 2);
    } else if (l.kind === 'liq') {
      add(i => qRL(cyc(shuffle(l.words2), i)), 8);
    } else if (l.kind === 'three') {
      add(i => qThree(cyc(shuffle(l.sets), i)), 3); add(() => qThreeWord(), 3); add(i => qKind(sample(CONS.filter(c => LET[c].k), 1)[0]), 2);
    } else if (l.kind === 'vowel') {
      const lt = [...l.lt]; const mv = lt.filter(v => MVOW.includes(v));
      if (mv.length) add(i => qMouth(cyc(shuffle(mv), i)), 3);
      add(i => qListen(cyc(shuffle(lt), i), lt.length >= 4 ? lt : VOWS), 3); add(i => qKo2Lao(cyc(shuffle(lt), i), VOWS), 2);
      if (!mv.length) add(i => qLao2Ko(cyc(shuffle(lt), i), lt.length >= 4 ? lt : VOWS), 3);
    } else if (l.kind === 'vpair') {
      const vs = l.pairs.flat(); add(i => qMouth(cyc(shuffle(vs), i)), 3); add(i => qListen(cyc(shuffle(vs), i), vs), 2); add(i => qListen(cyc(shuffle(l.words2), i), l.words2), 3);
    }
    return shuffle(qs).slice(0, N);
  }

  /* ---------- 문제 한 개 보이기 ---------- */
  function renderQ(promptHost, optsHost, q, done) {
    promptHost.innerHTML = `<div class="qprompt">${q.prompt}</div>`;
    optsHost.innerHTML = `<div class="opts">${q.opts.map((o, i) => `<button class="opt" data-i="${i}">${o.h}</button>`).join('')}</div><div class="qfb" hidden></div><div class="qnext" hidden><button class="btn wide">ຕໍ່ໄປ ➜</button></div>`;
    if (q.say) speak(q.say, true);
    window.__hw && (window.__hw.lastQ = q);
    let answered = false;
    $$('.opt', optsHost).forEach(b => b.onclick = () => {
      if (answered) return; answered = true;
      const o = q.opts[+b.dataset.i];
      $$('.opt', optsHost).forEach((x, i) => { if (q.opts[i].ok) x.classList.add('right'); });
      if (!o.ok) b.classList.add('wrong');
      const fb = $('.qfb', optsHost); fb.hidden = false; fb.className = 'qfb ' + (o.ok ? 'ok' : 'bad');
      fb.innerHTML = (o.ok ? '✅ ຖືກ! ' : '❌ ບໍ່ຖືກ. ') + (q.why || '');
      if (q.after && o.ok) speak(q.after, true);
      const nx = $('.qnext', optsHost); nx.hidden = false;
      $('button', nx).onclick = () => done(o.ok);
      setTimeout(() => nx.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 50);
    });
  }

  /* ---------- 탭 화면 ---------- */
  const TABS = [
    { id: 'write', ic: '✍️', lo: 'ຂຽນ' }, { id: 'bat', ic: '🧱', lo: 'ຕົວສະກົດ' }, { id: 'pron', ic: '👄', lo: 'ອອກສຽງ' }, { id: 'test', ic: '📝', lo: 'ທົດສອບ' }, { id: 'me', ic: '🙂', lo: 'ຂ້ອຍ' },
  ];
  let tab = 'write';
  function topbar() {
    const t = S.days[today()] || 0, f = Math.min(1, t / S.goal), C = 2 * Math.PI * 14;
    $('#xp').textContent = '⭐ ' + S.xp; $('#streak').textContent = '🔥 ' + streak();
    $('#ring').innerHTML = `<circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="4"/><circle cx="18" cy="18" r="14" fill="none" stroke="${f >= 1 ? '#7dffb0' : '#fff'}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C * f} ${C}" transform="rotate(-90 18 18)"/><text x="18" y="22" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${f >= 1 ? '✓' : Math.round(f * 100)}</text>`;
  }
  function tabs() {
    $('#tabs').innerHTML = TABS.map(t => `<button data-tab="${t.id}" class="${tab === t.id ? 'on' : ''}"><span class="ic">${t.ic}</span>${t.lo}</button>`).join('');
    $$('#tabs button').forEach(b => b.onclick = () => setTab(b.dataset.tab));
  }
  function setTab(t) { tab = t; tabs(); renderTab(); $('#view').scrollTop = 0; }
  function lesCard(l) {
    const p = lesProg(l), g = glyph(l);
    return `<button class="card les" data-les="${l.id}"><span class="big ko" style="${g.length > 1 ? 'font-size:19px' : ''}">${esc(g)}</span><span class="tx"><b>${esc(l.t.lo)}</b><span class="ko">${esc(l.t.ko)}</span><span class="bar"><i style="width:${p.pct}%"></i></span></span>${starsH(p.stars)}</button>`;
  }
  function section(title, ls) { return `<h2 class="sec">${title}</h2><div class="grid">${ls.map(lesCard).join('')}</div>`; }
  function hero(list, sub) {
    const next = list.find(l => !lesProg(l).done) || list[0];
    const t = S.days[today()] || 0;
    return `<div class="hero"><div class="bigk ko">${esc(glyph(next))}</div><div style="flex:1;min-width:0"><b>ຮຽນຕໍ່: ${esc(next.t.lo)}</b><p>${sub}</p><p>ມື້ນີ້ ${t} / ${S.goal} XP · 🔥 ${streak()} ມື້</p></div><button class="btn" style="background:#fff;color:var(--pri)" data-les="${next.id}">ເລີ່ມ ▶</button></div>`;
  }
  function renderTab() {
    const v = $('#view'); topbar();
    if (tab === 'write') {
      v.innerHTML = hero(WRITE, 'ເບິ່ງ → ຂຽນຕາມຮອຍ → ຂຽນເອງ. ໃຊ້ນິ້ວມື ຫຼື ປາກກາ.') + section('ຕົວອັກສອນ <span class="ko">자모</span>', WRITE.slice(0, 6)) + section('ປະກອບເປັນພະຍາງ <span class="ko">글자</span>', WRITE.slice(6, 12)) + section('ຄຳສັບ <span class="ko">낱말</span>', WRITE.slice(12));
    } else if (tab === 'bat') {
      v.innerHTML = hero(BAT, 'ຕົວສະກົດມີຫຼາຍຕົວ ແຕ່ອອກສຽງໄດ້ພຽງ 7 ສຽງ.') + `<div class="card" style="margin-top:10px"><b>7 ສຽງທ້າຍ <span class="ko">받침 대표음</span></b><div class="items" style="margin-top:8px">${Object.keys(REP).map(k => `<button class="item" data-say="${esc(REP[k].ex[0])}"><span class="k ko">${k}</span><span class="note">${esc(REP[k].lo)} · ${esc(REP[k].r)}</span><span class="note ko">${REP[k].lt.join(' ')}</span></button>`).join('')}</div></div>` + section('ພື້ນຖານ', BAT.slice(0, 1)) + section('7 ສຽງທ້າຍ', BAT.slice(1, 8)) + section('ຕົວສະກົດຄູ່ ແລະ ກົດການອອກສຽງ', BAT.slice(8, 12)) + section('ຂຽນຄຳສັບ', BAT.slice(12));
    } else if (tab === 'pron') {
      v.innerHTML = hero(PRON, 'ເບິ່ງຮູບລີ້ນ ແລະ ປາກ, ຟັງ, ແລ້ວຕອບຄຳຖາມ.') + section('ພະຍັນຊະນະ: ບ່ອນເກີດສຽງ <span class="ko">자음 위치</span>', PRON.slice(0, 6)) + section('ສຽງທີ່ຄົນລາວມັກສັບສົນ', PRON.slice(6, 8)) + section('ສະຫຼະ <span class="ko">모음</span>', PRON.slice(8));
      if (!canSpeak()) v.insertAdjacentHTML('afterbegin', `<div class="warnbox">${esc(NOVOICE)}</div>`);
    } else if (tab === 'test') {
      v.innerHTML = `<div class="hero"><div class="bigk">📝</div><div><b>ທົດສອບ</b><p>ຂຽນໂດຍບໍ່ເບິ່ງແບບ ແລະ ຕອບຄຳຖາມ. ໄດ້ 85% ຂຶ້ນໄປ = ຜ່ານ.</p></div></div><div class="grid">${TESTS.map(t => { const b = S.tests[t.id]; return `<button class="card les" data-test="${t.id}"><span class="big">${{ wjamo: 'ㄱ', wsyl: '가', wread: 'ກາ', bat: '각', pron: '👄', all: '🏆' }[t.kind]}</span><span class="tx"><b>${esc(t.t.lo)}</b><span class="ko">${esc(t.t.ko)} · ${t.n} ຂໍ້</span><span>${b != null ? `ດີທີ່ສຸດ ${b}% ${b >= 85 ? '✅' : ''}` : 'ຍັງບໍ່ໄດ້ສອບ'}</span></span>${starsH(pctStars(b || 0))}</button>`; }).join('')}</div>`;
      if (!canSpeak()) v.insertAdjacentHTML('afterbegin', `<div class="warnbox">${esc(NOVOICE)}</div>`);
    } else meTab(v);
    $$('[data-les]', v).forEach(b => b.onclick = () => openLesson(ALL_LES.find(l => l.id === b.dataset.les)));
    $$('[data-test]', v).forEach(b => b.onclick = () => openTest(TESTS.find(t => t.id === b.dataset.test)));
  }
  function meTab(v) {
    const done = ALL_LES.filter(l => S.les[l.id] && S.les[l.id].done).length;
    const written = Object.values(S.it).filter(x => x >= 55).length;
    const sw = (k, on) => `<button class="sw${on ? ' on' : ''}" data-sw="${k}" role="switch" aria-checked="${!!on}"></button>`;
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    v.innerHTML = `<div class="stat"><div><b>${S.xp}</b><span>XP</span></div><div><b>${streak()}</b><span>ມື້ຕິດກັນ</span></div><div><b>${done}</b><span>ບົດຈົບ / ${ALL_LES.length}</span></div><div><b>${written}</b><span>ຕົວທີ່ຂຽນໄດ້</span></div></div>
    ${weekH()}
    <h2 class="sec">ການຕັ້ງຄ່າ</h2><div class="card">
      <div class="set"><div class="l">ເປົ້າໝາຍມື້ໜຶ່ງ<small>XP ຕໍ່ມື້</small></div><select id="goal">${[20, 30, 50, 80].map(n => `<option ${S.goal === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="set"><div class="l">ຄວາມໄວຂອງສຽງ<small>${canSpeak() ? 'ມີສຽງເກົາຫຼີ ✅' : 'ບໍ່ມີສຽງເກົາຫຼີ ⚠️'}</small></div><select id="rate">${[[0.6, 'ຊ້າຫຼາຍ'], [0.75, 'ຊ້າ'], [0.9, 'ປົກກະຕິ'], [1.05, 'ໄວ']].map(([r, n]) => `<option value="${r}" ${S.set.rate === r ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="set"><div class="l">ຖະນັດມືຊ້າຍ<small>ຈໍນອນ: ກະດານຂຽນຢູ່ເບື້ອງຊ້າຍ</small></div>${sw('lefty', S.set.lefty)}</div>
      <div class="set"><div class="l">ກວດອັດຕະໂນມັດ<small>ເມື່ອຂຽນຄົບຈຳນວນຂີດ</small></div>${sw('auto', S.set.auto)}</div>
    </div>
    <h2 class="sec">ສຳຮອງຂໍ້ມູນ</h2><div class="card"><p class="note" style="margin-top:0">ຄວາມຄືບໜ້າເກັບໄວ້ໃນເຄື່ອງນີ້ເທົ່ານັ້ນ (ບໍ່ມີອິນເຕີເນັດ). ເກັບໄຟລ໌ສຳຮອງໄວ້ ເພື່ອຍ້າຍໄປເຄື່ອງອື່ນ.</p>
      <div class="row"><button class="btn alt" id="bk">💾 ບັນທຶກໄຟລ໌</button><button class="btn alt" id="rs">📂 ກູ້ຄືນ</button><button class="btn ghost" id="rz">🗑 ລຶບທັງໝົດ</button></div><input type="file" id="rsf" accept="application/json,.json" hidden></div>
    ${!IS_APK && ios && !standalone ? `<h2 class="sec">ຕິດຕັ້ງໃສ່ iPhone / iPad</h2><div class="card note">ໃນ Safari ກົດປຸ່ມ Share (□↑) → <b>Add to Home Screen</b>. ຫຼັງຈາກນັ້ນໃຊ້ໄດ້ໂດຍບໍ່ມີອິນເຕີເນັດ.</div>` : ''}
    <h2 class="sec">ກ່ຽວກັບ</h2><div class="card note">
      <p style="margin-top:0">ແອັບຝຶກຂຽນ ແລະ ອອກສຽງຮັນກຶນ ສຳລັບຄົນລາວ. <span class="ko">라오스 사람을 위한 한글 쓰기·발음 연습.</span></p>
      <div class="warnbox">ຄຳອະທິບາຍພາສາລາວຍັງບໍ່ໄດ້ກວດໂດຍເຈົ້າຂອງພາສາ. ຖ້າເຫັນຄຳຜິດ ກະລຸນາແຈ້ງ.<br><span class="ko">라오어 설명은 아직 원어민 검토를 받지 않았습니다.</span></div>
      <p>ການອອກສຽງເປັນລາວ ແລະ ອັງກິດເປັນພຽງການປຽບທຽບ ບໍ່ແມ່ນສຽງແທ້ 100%. ຮູບປາກ ແລະ ລີ້ນແມ່ນຮູບງ່າຍໆ ເພື່ອຊ່ວຍຈື່.</p>
      <p>ຕົວອັກສອນລາວ: Noto Sans Lao Looped · SIL Open Font License 1.1 · © Google LLC.</p><p>v1.0</p></div>`;
    $('#goal').onchange = e => { S.goal = +e.target.value; save(); topbar(); };
    $('#rate').onchange = e => { S.set.rate = +e.target.value; save(); speak('안녕하세요'); };
    $$('[data-sw]', v).forEach(b => b.onclick = () => { const k = b.dataset.sw; S.set[k] = !S.set[k]; save(); b.classList.toggle('on', S.set[k]); b.setAttribute('aria-checked', S.set[k]); });
    $('#bk').onclick = backup; $('#rs').onclick = () => { if (IS_APK) { try { Android.pickBackup(); } catch (e) { } } else $('#rsf').click(); };
    $('#rsf').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => restore(String(r.result)); r.readAsText(f); e.target.value = ''; };
    $('#rz').onclick = () => { if (confirm('ລຶບຄວາມຄືບໜ້າທັງໝົດແທ້ບໍ? ກູ້ຄືນບໍ່ໄດ້ ຖ້າບໍ່ມີໄຟລ໌ສຳຮອງ.')) { const set = S.set; S = DEF(); S.set = set; save(); renderTab(); toast('ລຶບແລ້ວ'); } };
  }
  function weekH() {
    const d = new Date(); d.setDate(d.getDate() - 6); let s = '<div class="card" style="margin-top:10px"><div class="row" style="justify-content:space-between;align-items:flex-end;gap:4px">';
    const names = ['ອາ', 'ຈ', 'ອ', 'ພ', 'ພຫ', 'ສ', 'ສ'];
    for (let i = 0; i < 7; i++) { const x = S.days[fmt(d)] || 0, h = Math.round(Math.min(1, x / S.goal) * 60); s += `<div style="flex:1;text-align:center"><div style="height:62px;display:flex;align-items:flex-end;justify-content:center"><div style="width:70%;height:${Math.max(4, h)}px;border-radius:6px;background:${x >= S.goal ? 'var(--ok)' : x ? 'var(--acc)' : 'var(--line)'}"></div></div><div class="note">${names[d.getDay()]}</div></div>`; d.setDate(d.getDate() + 1); }
    return s + '</div></div>';
  }
  function backup() {
    const json = JSON.stringify(Object.assign({ app: 'hangul-writing-lao' }, S));
    const name = 'hangul-writing-backup-' + today() + '.json';
    if (IS_APK) { try { Android.saveBackup(name, json); } catch (e) { toast('ບັນທຶກບໍ່ສຳເລັດ'); } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast('💾 ບັນທຶກໄຟລ໌ແລ້ວ');
  }
  function restore(text) {
    try {
      const o = JSON.parse(text); if (!o || o.v !== 1 || o.app !== 'hangul-writing-lao') throw 0;
      delete o.app; S = merge(DEF(), o); save(); renderTab(); toast('📂 ກູ້ຄືນແລ້ວ');
    } catch (e) { toast('ໄຟລ໌ນີ້ໃຊ້ບໍ່ໄດ້'); }
  }
  window.__bkDone = ok => toast(ok ? '💾 ບັນທຶກໄຟລ໌ແລ້ວ' : 'ບັນທຶກບໍ່ສຳເລັດ');
  window.__restorePull = () => { try { const t = Android.takeRestore(); if (t) restore(t); else toast('ໄຟລ໌ນີ້ໃຊ້ບໍ່ໄດ້'); } catch (e) { } };

  /* ---------- 전체 화면 (단원, 시험) ---------- */
  let screen = null;
  const isLand = () => matchMedia('(orientation:landscape) and (min-width:640px)').matches;
  function openScreen(build, replace) {
    const scr = $('#scr'); closeInner(); scr.innerHTML = ''; scr.hidden = false;
    if (!replace || !(history.state && history.state.scr)) { try { history.pushState({ scr: 1 }, ''); } catch (e) { } }
    screen = build(scr) || {};
  }
  function closeInner() { if (screen && screen.destroy) screen.destroy(); screen = null; }
  function closeScreen() { closeInner(); const scr = $('#scr'); scr.hidden = true; scr.innerHTML = ''; renderTab(); }
  window.addEventListener('popstate', () => { if (!$('#scr').hidden) closeScreen(); });
  const goBack = () => { if (history.state && history.state.scr) history.back(); else closeScreen(); };
  window.__back = () => { if (!$('#scr').hidden) goBack(); else if (tab !== 'write') setTab('write'); else { try { Android.exit(); } catch (e) { } } };
  function sbar(scr, t) {
    scr.insertAdjacentHTML('beforeend', `<div class="sbar"><button class="back" aria-label="ກັບຄືນ">‹</button><div class="st">${esc(t.lo)}<small><span class="ko">${esc(t.ko)}</span> · <span class="sub"></span></small></div><span class="sbx row" style="gap:6px"></span></div><div class="prog"><i style="width:0"></i></div>`);
    $('.back', scr).onclick = goBack;
    return { x: $('.sbx', scr), prog: $('.prog i', scr), st: $('.st .sub', scr) };
  }
  function makeSplit(scr) {
    scr.insertAdjacentHTML('beforeend', `<div class="split${S.set.lefty ? ' lefty' : ''}"><section class="pa"></section><div class="gut" role="separator" aria-label="ປັບຂະໜາດ"><i></i></div><section class="pb"></section></div>`);
    const split = $('.split', scr), gut = $('.gut', scr);
    const apply = () => { split.style.setProperty('--sp', (S.set.sp[isLand() ? 'land' : 'port'] * 100).toFixed(1) + '%'); };
    apply();
    let drag = false;
    gut.addEventListener('pointerdown', e => { drag = true; gut.classList.add('drag'); try { gut.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault(); });
    gut.addEventListener('pointermove', e => {
      if (!drag) return; const r = split.getBoundingClientRect(), land = isLand();
      let f = land ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height;
      if (land && S.set.lefty) f = 1 - f;
      f = Math.max(0.18, Math.min(0.72, f)); S.set.sp[land ? 'land' : 'port'] = +f.toFixed(3); apply();
    });
    const end = () => { if (drag) { drag = false; gut.classList.remove('drag'); save(); } };
    gut.addEventListener('pointerup', end); gut.addEventListener('pointercancel', end);
    gut.addEventListener('dblclick', () => { S.set.sp[isLand() ? 'land' : 'port'] = isLand() ? 0.44 : 0.4; save(); apply(); });
    const onR = () => apply(); window.addEventListener('resize', onR);
    return { split, pa: $('.pa', scr), pb: $('.pb', scr), destroy: () => window.removeEventListener('resize', onR) };
  }
  // 쓰기 영역: 위 버튼줄 + 칸 + 판 + 아래 버튼줄
  function padArea(pb, o = {}) {
    pb.className = 'pb'; pb.innerHTML = `${o.test ? '' : `<div class="padtop"><div class="seg"><button data-m="watch">👀 ເບິ່ງ</button><button data-m="trace">✏️ ຕາມຮອຍ</button><button data-m="free">✍️ ຂຽນເອງ</button></div></div>`}<div class="cells"></div><div class="padbox"></div><div class="padbot"><button class="ibtn" data-a="undo" aria-label="ຍົກເລີກ">↶</button><button class="ibtn" data-a="clear" aria-label="ລຶບ">🗑</button>${o.test ? '' : '<button class="ibtn" data-a="hint" aria-label="ຊ່ວຍ">💡</button>'}<div class="fb"></div><button class="btn" data-a="go">✔ ກວດ</button></div>`;
    return { box: $('.padbox', pb), fb: $('.fb', pb), cells: $('.cells', pb), go: $('[data-a=go]', pb), seg: $('.seg', pb), pb };
  }

  /* 단원 화면 */
  function openLesson(l, replace) {
    openScreen(scr => {
      const its = writeItems(l);
      const bar = sbar(scr, l.t);
      const sp = makeSplit(scr);
      let part = its.length ? 'write' : 'quiz', idx = Math.min(Math.max(0, (S.les[l.id] || {}).at || 0), Math.max(0, its.length - 1)), pad = null, syl = 0, scores = [], mode = 'watch', passed = false;
      if (idx < 0) idx = 0;
      const pbtn = document.createElement('button'); pbtn.className = 'btn alt'; pbtn.style.cssText = 'padding:7px 11px;min-height:38px';
      const prev = document.createElement('button'); prev.className = 'nav'; prev.textContent = '◀'; prev.setAttribute('aria-label', 'ກ່ອນ');
      const next = document.createElement('button'); next.className = 'nav'; next.textContent = '▶'; next.setAttribute('aria-label', 'ຕໍ່ໄປ');
      bar.x.append(prev, next, pbtn);
      prev.onclick = () => { if (idx > 0) showItem(idx - 1); };
      next.onclick = () => { if (idx < its.length - 1) showItem(idx + 1); else setPart('quiz'); };
      pbtn.onclick = () => setPart(part === 'write' ? 'quiz' : 'write');
      if (!its.length) pbtn.style.display = 'none';
      function setPart(p) {
        part = p; if (pad) { pad.destroy(); pad = null; }
        prev.style.display = next.style.display = p === 'write' ? '' : 'none';
        pbtn.textContent = p === 'write' ? '❓ ຄຳຖາມ' : '✍️ ຂຽນ';
        if (p === 'write') showItem(idx); else startQuiz();
      }
      // --- 쓰기 ---
      let ui = null;
      function info() {
        const x = its[idx];
        let s = '';
        if (l.kind === 'rep' && idx === 0) s += repBlock(l.rep);
        else if (idx === 0 && l.note) s += noteH(l);
        if (isJamo(x)) s += jamoInfo(x);
        else s += sylInfo(x[syl], x);
        if (l.kind === 'rep' && idx > 0) s += `<div class="note" style="margin-top:8px">ສຽງທ້າຍ ${esc(REP[l.rep].lo)} (${esc(REP[l.rep].r)})</div>`;
        sp.pa.innerHTML = s; sp.pa.scrollTop = 0;
      }
      function cells() {
        const x = its[idx];
        if (x.length < 2) { ui.cells.innerHTML = ''; ui.cells.style.display = 'none'; return; }
        ui.cells.style.display = '';
        ui.cells.innerHTML = [...x].map((c, k) => `<span class="ko ${k < syl ? 'done' : k === syl ? 'on' : 'q'}">${k <= syl || mode !== 'free' ? c : '?'}</span>`).join('');
      }
      function setMode(m) {
        mode = m; passed = false;
        $$('button', ui.seg).forEach(b => b.classList.toggle('on', b.dataset.m === m));
        ui.go.textContent = '✔ ກວດ'; ui.go.style.display = m === 'free' ? '' : 'none'; ui.go.className = 'btn';
        $('[data-a=hint]', ui.pb).style.display = m === 'free' ? '' : 'none';
        $('[data-a=undo]', ui.pb).style.visibility = m === 'watch' ? 'hidden' : '';
        $('[data-a=clear]', ui.pb).style.visibility = m === 'watch' ? 'hidden' : '';
        const x = its[idx];
        pad.set(x[syl] && !isJamo(x) ? x[syl] : x, m);
        say(m === 'watch' ? '👀 ເບິ່ງລຳດັບຂີດ. ແຕະກະດານເພື່ອເລີ່ມຂຽນຕາມ.' : m === 'trace' ? '✏️ ຂຽນທັບເສັ້ນສີຟ້າ ເລີ່ມຈາກຈຸດສີຂຽວ' : '✍️ ຂຽນເອງໃນກອບ' + (x.length > 1 && !isJamo(x) ? ` (ພະຍາງທີ່ ${syl + 1})` : ''), '');
        cells();
      }
      function say(m, c) { ui.fb.className = 'fb ' + (c || ''); ui.fb.textContent = m; }
      function showItem(i) {
        idx = i; syl = 0; scores = [];
        S.les[l.id] = S.les[l.id] || {}; if (S.les[l.id].at !== i) { S.les[l.id].at = i; save(); }
        bar.prog.style.width = (its.filter(x => (S.it[x] || 0) >= 55).length / its.length * 100) + '%';
        bar.st.textContent = `${idx + 1} / ${its.length}`;
        prev.disabled = idx === 0;
        if (!ui || !pad) {
          ui = padArea(sp.pb);
          pad = new Pad(ui.box, {
            say, wantTrace: () => setMode('trace'),
            watchDone: () => { if (mode === 'watch') say('👆 ແຕະກະດານ ຫຼື ກົດ "ຕາມຮອຍ" ເພື່ອຂຽນຕາມ', ''); },
            traceDone: () => {
              const x = its[idx];
              if (!isJamo(x) && syl < x.length - 1) { syl++; info(); setTimeout(() => setMode('trace'), 500); say('👍 ຖືກ! ພະຍາງຕໍ່ໄປ', 'ok'); return; }
              if (!S.tr[x]) { S.tr[x] = 1; addXP(2); }
              say('🎉 ຂຽນຕາມຮອຍໄດ້ແລ້ວ! ຕອນນີ້ລອງຂຽນເອງ', 'ok');
              setTimeout(() => { if (mode === 'trace') { syl = 0; info(); setMode('free'); } }, 1100);
            },
            changed: () => { },
            result: res => onResult(res),
          });
          $$('button', ui.seg).forEach(b => b.onclick = () => { if (b.dataset.m === 'free' || b.dataset.m === 'trace') { syl = 0; info(); } setMode(b.dataset.m); });
          $('[data-a=undo]', ui.pb).onclick = () => pad.undo();
          $('[data-a=clear]', ui.pb).onclick = () => { passed = false; ui.go.textContent = '✔ ກວດ'; ui.go.className = 'btn'; pad.clear(); };
          $('[data-a=hint]', ui.pb).onclick = () => pad.showHint();
          ui.go.onclick = () => {
            if (pad.res) { // 결과가 나온 뒤
              if (passed) advance(); else { pad.clear(); ui.go.textContent = '✔ ກວດ'; say('✍️ ລອງໃໝ່', ''); }
              return;
            }
            pad.check();
          };
        }
        info();
        setMode(S.tr[its[idx]] ? 'free' : 'watch');
      }
      function onResult(res) {
        const x = its[idx], st = JD.stars(res.score);
        if (res.ok) {
          passed = true; scores.push(res.score);
          say(`${['', '🙂', '😀', '🤩'][st]} ${res.score} ຄະແນນ ${'★'.repeat(st)}` + (res.issues.length ? ' · ' + ISSUE[res.issues[0].k](res.issues[0]) : ''), 'ok');
          ui.go.textContent = 'ຕໍ່ໄປ ➜'; ui.go.className = 'btn okb';
          if (isJamo(x) || syl === x.length - 1) {
            const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
            const was = S.it[x] || 0; S.it[x] = Math.max(was, avg); save();
            addXP(was >= 55 ? 2 : 5 + (st === 3 ? 3 : 0));
            bar.prog.style.width = (its.filter(y => (S.it[y] || 0) >= 55).length / its.length * 100) + '%';
            speak(x.length > 1 && !isJamo(x) ? x : sayOf(x), true);
          } else speak(x[syl], true);
        } else {
          passed = false;
          say(`😅 ${res.score} ຄະແນນ. ` + (res.issues[0] ? ISSUE[res.issues[0].k](res.issues[0]) : 'ລອງໃໝ່'), 'bad');
          ui.go.textContent = '↻ ລອງໃໝ່'; ui.go.className = 'btn';
        }
        if (res.issues.length > 1) ui.fb.title = res.issues.map(i => ISSUE[i.k](i)).join(' / ');
      }
      function advance() {
        const x = its[idx];
        if (!isJamo(x) && syl < x.length - 1) { syl++; info(); setMode('free'); return; }
        if (checkLesson(l)) { }
        if (idx < its.length - 1) showItem(idx + 1);
        else { toast('✅ ຂຽນຄົບທຸກຕົວແລ້ວ! ຕໍ່ໄປ: ຄຳຖາມ'); setPart('quiz'); }
      }
      // --- 문제 ---
      function startQuiz() {
        ui = null;
        sp.pa.innerHTML = overview(l); sp.pa.scrollTop = 0;
        const qs = lessonQuiz(l); let k = 0, right = 0;
        sp.pb.className = 'pb scroll';
        const step = () => {
          bar.prog.style.width = (k / qs.length * 100) + '%'; bar.st.textContent = `ຄຳຖາມ ${Math.min(k + 1, qs.length)} / ${qs.length}`;
          if (k >= qs.length) return end();
          sp.pb.innerHTML = '<div class="qp"></div><div class="qo"></div>';
          renderQ($('.qp', sp.pb), $('.qo', sp.pb), qs[k], ok => { if (ok) { right++; addXP(2); } k++; step(); sp.pb.scrollTop = 0; });
        };
        const end = () => {
          const pct = Math.round(right / qs.length * 100);
          S.les[l.id] = S.les[l.id] || {}; S.les[l.id].q = Math.max(S.les[l.id].q || 0, pct); save();
          const finished = checkLesson(l); if (!finished && pct >= 90) confetti();
          const p = lesProg(l), missing = its.filter(x => (S.it[x] || 0) < 55).length;
          sp.pb.innerHTML = `<div class="done"><div class="big">${pct}%</div>${starsH(pctStars(pct))}<p>ຖືກ ${right} / ${qs.length}</p>${missing ? `<p class="note">ຍັງເຫຼືອຂຽນອີກ ${missing} ຕົວ ເພື່ອຈົບບົດ</p>` : p.done ? '<p>✅ ຈົບບົດນີ້ແລ້ວ</p>' : '<p class="note">ຕ້ອງໄດ້ 55% ຂຶ້ນໄປເພື່ອຈົບບົດ</p>'}<div class="row" style="justify-content:center;margin-top:12px"><button class="btn alt" data-r>↻ ອີກຄັ້ງ</button>${missing ? '<button class="btn alt" data-w>✍️ ຂຽນ</button>' : ''}<button class="btn" data-n>${nextLes(l) ? 'ບົດຕໍ່ໄປ ➜' : 'ກັບຄືນ'}</button></div></div>`;
          $('[data-r]', sp.pb).onclick = startQuiz;
          const w = $('[data-w]', sp.pb); if (w) w.onclick = () => { idx = Math.max(0, its.findIndex(x => (S.it[x] || 0) < 55)); setPart('write'); };
          $('[data-n]', sp.pb).onclick = () => { const n = nextLes(l); if (n) openLesson(n, true); else goBack(); };
        };
        step();
      }
      setPart(part);
      return { destroy: () => { if (pad) pad.destroy(); sp.destroy(); } };
    }, replace);
  }
  function nextLes(l) { for (const g of [WRITE, BAT, PRON]) { const i = g.indexOf(l); if (i >= 0) return g[i + 1] || null; } return null; }

  /* ---------- 시험 ---------- */
  const SYL_POOL = () => uniq([...WRITE.slice(6, 12).flatMap(l => [...l.items])]);
  const BAT_SYL = () => uniq([...'간각감갑갈강', ...Object.values(REP).flatMap(r => r.ex.filter(w => w.length === 1)), '닭', '값', '흙']);
  const WORDS2 = () => uniq([...WRITE[12].words, ...BAT[12].words]).filter(w => w.length === 2);
  const RULEW = () => uniq(BAT.filter(l => l.kind === 'rule' || l.kind === 'dbl').flatMap(l => l.words2));
  function wTask(x, how) {
    const listen = how === 'listen' && canSpeak();
    const say = isJamo(x) ? (LET[x].pl ? LET[x].n : LET[x].say) : x;
    const kindLo = isJamo(x) ? (LET[x].pl ? 'ພະຍັນຊະນະ 1 ຕົວ' : 'ສະຫຼະ 1 ຕົວ') : x.length > 1 ? `ຄຳ ${x.length} ພະຍາງ` : 'ພະຍາງ 1 ຕົວ';
    let prompt;
    if (listen) prompt = `<div class="qq">🎧 ຟັງແລ້ວຂຽນ (${kindLo})</div><button class="say" data-say="${esc(say)}" style="font-size:22px;padding:14px 26px">🔊 ຟັງ</button>${hasAmb(x) || (isJamo(x) && LET[x].k === 'tense') ? `<div class="note" style="margin-top:6px">EN: ${esc(roOf(x))}</div>` : ''}`;
    else prompt = `<div class="qq">👀 ອ່ານແລ້ວຂຽນເປັນຮັນກຶນ (${kindLo})</div><div style="font-size:32px;font-weight:800">${esc(loOf(x))}</div><div class="note" style="font-size:15px">EN: ${esc(roOf(x))}</div>${MEAN(x) && x.length > 1 ? `<div class="note">(${esc(MEAN(x))})</div>` : ''}`;
    return { w: true, x, prompt, say: listen ? say : null };
  }
  function genTest(t) {
    const L = [];
    const quizMix = (n, gens) => { for (let i = 0; i < n * 3 && L.filter(z => !z.w).length < n; i++) { try { const q = sample(gens, 1)[0](); if (q && q.opts.length >= 2) L.push(q); } catch (e) { } } };
    const pronGens = [() => qThree(sample(PRON[7].sets, 1)[0]), () => qThreeWord(), () => qMouth(sample(MVOW, 1)[0]), () => qPlace(sample(CONS.filter(c => LET[c].pl !== 'liq'), 1)[0]), () => qRL(sample(PRON[6].words2, 1)[0]), () => qListen(sample(VOWS, 1)[0], VOWS), () => qKind(sample(CONS.filter(c => LET[c].k), 1)[0])];
    const batGens = [() => qFinal(sample(BAT_SYL(), 1)[0]), () => qPron(sample(RULEW(), 1)[0]), () => qSameFinal(sample(Object.keys(REP), 1)[0]), () => qPart(sample(BAT_SYL(), 1)[0])];
    const basicGens = [() => qListen(sample(JAMO, 1)[0], JAMO), () => qKo2Lao(sample(SYL_POOL(), 1)[0], SYL_POOL()), () => qMeaning(sample(WORDS2(), 1)[0], WORDS2())];
    const how = () => canSpeak() && Math.random() < 0.6 ? 'listen' : 'read';
    if (t.kind === 'wjamo') sample(JAMO, t.n).forEach(x => L.push(wTask(x, 'listen')));
    else if (t.kind === 'wsyl') sample(SYL_POOL().concat(BAT_SYL()), t.n).forEach(x => L.push(wTask(x, 'listen')));
    else if (t.kind === 'wread') { sample(SYL_POOL(), 5).forEach(x => L.push(wTask(x, 'read'))); sample(WORDS2(), 5).forEach(x => L.push(wTask(x, 'read'))); }
    else if (t.kind === 'bat') { sample(BAT_SYL(), 4).forEach(x => L.push(wTask(x, how()))); quizMix(8, batGens); }
    else if (t.kind === 'pron') quizMix(t.n, pronGens);
    else { sample(JAMO, 2).forEach(x => L.push(wTask(x, how()))); sample(SYL_POOL(), 2).forEach(x => L.push(wTask(x, how()))); sample(BAT_SYL(), 2).forEach(x => L.push(wTask(x, how()))); quizMix(14, [...pronGens, ...batGens, ...basicGens]); }
    return shuffle(L);
  }
  function openTest(t) {
    openScreen(scr => {
      const bar = sbar(scr, t.t);
      const sp = makeSplit(scr);
      const L = genTest(t); let k = 0, right = 0, pad = null; const log = [];
      const step = () => {
        if (pad) { pad.destroy(); pad = null; }
        bar.prog.style.width = (k / L.length * 100) + '%'; bar.st.textContent = `${Math.min(k + 1, L.length)} / ${L.length} · ຖືກ ${right}`;
        if (k >= L.length) return end();
        const z = L[k];
        if (z.w) writeTask(z); else {
          sp.pb.className = 'pb scroll';
          sp.pa.innerHTML = '<div class="qp"></div>'; sp.pb.innerHTML = '<div class="qo"></div>';
          renderQ($('.qp', sp.pa), $('.qo', sp.pb), z, ok => { log.push(ok); if (ok) right++; k++; step(); });
        }
      };
      function writeTask(z) {
        sp.pa.innerHTML = `<div class="qprompt">${z.prompt}</div><div class="note" style="text-align:center">ຂຽນຄັ້ງດຽວ. ກວດແລ້ວແກ້ບໍ່ໄດ້.</div>`;
        const ui = padArea(sp.pb, { test: true }); let si = 0, oks = [], fin = false;
        const say = (m, c) => { ui.fb.className = 'fb ' + (c || ''); ui.fb.textContent = m; };
        const chars = isJamo(z.x) ? [z.x] : [...z.x];
        window.__hw && (window.__hw.curW = chars);
        const cellsH = () => { if (chars.length < 2) { ui.cells.style.display = 'none'; return; } ui.cells.innerHTML = chars.map((c, i) => `<span class="ko ${i < si ? (oks[i] ? 'done' : '') : i === si ? 'on' : 'q'}">${i < si ? c : '?'}</span>`).join(''); };
        pad = new Pad(ui.box, {
          say, result: res => {
            oks[si] = res.ok;
            if (si < chars.length - 1) { say(res.ok ? '👍' : '❌', res.ok ? 'ok' : 'bad'); setTimeout(() => { si++; cellsH(); pad.set(chars[si], 'test'); say('ພະຍາງທີ່ ' + (si + 1), ''); }, 900); return; }
            fin = true; const ok = oks.every(Boolean); log.push(ok); if (ok) right++;
            sp.pa.insertAdjacentHTML('beforeend', `<div class="res"><div class="row" style="gap:12px">${chars.length === 1 ? `<div style="width:96px">${modelSVG(chars[0])}</div>` : ''}<div><div class="sc ko">${esc(z.x)}</div><div>${ok ? '✅ ຖືກ' : '❌ ບໍ່ຖືກ'} · ${esc(loOf(z.x))} · ${esc(roOf(z.x))}</div>${!res.ok ? issuesH(res) : ''}</div></div></div>`);
            say(ok ? `✅ ${res.score} ຄະແນນ` : '❌ ເບິ່ງຮູບທີ່ຖືກໃນກະດານ', ok ? 'ok' : 'bad');
            ui.go.textContent = 'ຕໍ່ໄປ ➜'; ui.go.className = 'btn okb';
            si = chars.length; cellsH();
            if (z.say) speak(z.say, true);
          },
        });
        pad.set(chars[0], 'test'); cellsH();
        if (z.say) speak(z.say, true);
        $('[data-a=undo]', ui.pb).onclick = () => pad.undo();
        $('[data-a=clear]', ui.pb).onclick = () => { if (!fin && !pad.res) pad.clear(); };
        ui.go.onclick = () => { if (fin) { k++; step(); } else if (!pad.res) pad.check(); };
        say('✍️ ຂຽນໃສ່ກະດານ ແລ້ວກົດ ✔', '');
      }
      const end = () => {
        const pct = Math.round(right / L.length * 100), was = S.tests[t.id];
        S.tests[t.id] = Math.max(was || 0, pct); save(); addXP(5 + Math.round(pct / 10));
        if (pct >= 85) confetti();
        sp.pb.className = 'pb scroll'; sp.pa.innerHTML = `<div class="tip">${pct >= 85 ? '🎉 ຜ່ານແລ້ວ! ເກັ່ງຫຼາຍ' : 'ຕ້ອງໄດ້ 85% ເພື່ອຜ່ານ. ທົບທວນບົດຮຽນແລ້ວລອງໃໝ່.'}</div><div class="items">${L.map((z, i) => `<div class="item"><span class="k ko" style="font-size:20px">${z.w ? esc(z.x) : '❓'}</span><span>${log[i] ? '✅' : '❌'}</span></div>`).join('')}</div>`;
        sp.pb.innerHTML = `<div class="done"><div class="big">${pct}%</div>${starsH(pctStars(pct))}<p>ຖືກ ${right} / ${L.length}${was != null ? ` · ເທື່ອກ່ອນດີທີ່ສຸດ ${was}%` : ''}</p><div class="row" style="justify-content:center"><button class="btn alt" data-r>↻ ສອບອີກ</button><button class="btn" data-b>ກັບຄືນ</button></div></div>`;
        $('[data-r]', sp.pb).onclick = () => { k = 0; right = 0; log.length = 0; L.splice(0, L.length, ...genTest(t)); step(); };
        $('[data-b]', sp.pb).onclick = goBack;
      };
      step();
      return { destroy: () => { if (pad) pad.destroy(); sp.destroy(); } };
    });
  }

  /* ---------- 시작 ---------- */
  tabs(); renderTab();
  window.addEventListener('resize', () => topbar());
  // 테스트용 손잡이
  window.__hw = { get S() { return S; }, Pad, lessonQuiz, genTest, openLesson, openTest, writeItems, lesProg, pronCands, P, soundKey, setTab, rlOf };
})();
