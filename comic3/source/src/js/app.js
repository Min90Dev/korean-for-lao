// 엔진: 만화 페이지 읽기 → 한국어 뜻 맞추기 → 주인공 대답 고르기 → 다음 페이지. 마법 주문 쪽은 배운 단어를 떠올려 성공/실패로 갈린다. 오프라인, 저장은 localStorage.
(function () {
  const $ = s => document.querySelector(s);
  const B = window.BOOK, UI = window.UI, RE = window.REACT, ART = window.ART;
  const LI = B.LI, HEARTS = B.HEARTS;
  const KEY = 'malbit.v1', MKEY = 'malbit.meta.v1';
  let L = 'lo';           // 화면 언어
  let LX = 1;             // 문구 배열 칸: ko 0, lo 1, th 2
  let st = null;          // 진행 상태
  let meta = load(MKEY) || { endings: {}, vocab: {}, snaps: {}, set: { fs: 16, rate: 0.9 }, seen: {} };
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); localStorage.setItem(MKEY, JSON.stringify(meta)); } catch (e) {} }
  const t = k => (UI[k] || [k, k, k])[LX];
  const tx = a => a ? (a[LX] != null && a[LX] !== '' ? a[LX] : a[0]) : '';
  // 조사 처리 {N은} {N이} {N을} {N과} {N아} {N이에요}
  function hasBat(w) { const c = w.charCodeAt(w.length - 1); if (c < 0xac00 || c > 0xd7a3) return false; return (c - 0xac00) % 28 !== 0; }
  function sub(s) {
    if (!s) return '';
    const n = (st && st.name) || UI.defName[LX];
    const home = st && st.home === 'th' ? ['방콕', 'ບາງກອກ', 'กรุงเทพฯ'] : ['비엔티안', 'ວຽງຈັນ', 'เวียงจันทน์'];
    const lang = st && st.home === 'th' ? ['태국어', 'ພາສາໄທ', 'ภาษาไทย'] : ['라오스어', 'ພາສາລາວ', 'ภาษาลาว'];
    const b = hasBat(n);
    return s.replace(/\{N(은|는|이|가|을|를|과|와|아|야|이에요|예요|이랑|랑)?\}/g, (m, j) => {
      if (!j) return n;
      const pair = { '은': '은는', '는': '은는', '이': '이가', '가': '이가', '을': '을를', '를': '을를', '과': '과와', '와': '과와', '아': '아야', '야': '아야', '이에요': ['이에요', '예요'], '예요': ['이에요', '예요'], '이랑': ['이랑', '랑'], '랑': ['이랑', '랑'] }[j];
      return n + (Array.isArray(pair) ? (b ? pair[0] : pair[1]) : (b ? pair[0] : pair[1]));
    }).replace(/\{HOME\}/g, home[LX]).replace(/\{LANG\}/g, lang[LX]);
  }
  function h(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
  function toast(m, ms) { const e = $('#toast'); e.textContent = m; e.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => e.style.display = 'none', ms || 1800); }
  // 난수: 플레이마다 씨앗
  function rnd(seed, salt) { let x = (seed ^ hashStr(salt)) >>> 0; x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; }
  function hashStr(s) { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  // ===== 읽어주기 =====
  function tts(text) {
    try {
      if (window.Android && Android.ttsState) { if (Android.ttsState() === 1) { Android.speak(text, meta.set.rate); return; } toast(t('noTts')); return; }
      if (window.speechSynthesis) {
        const v = speechSynthesis.getVoices().find(v => /^ko/i.test(v.lang));
        if (!v) { toast(t('noTts')); return; }
        speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'ko-KR'; u.voice = v; u.rate = meta.set.rate; speechSynthesis.speak(u); return;
      }
    } catch (e) {}
    toast(t('noTts'));
  }
  // ===== 화면 =====
  function show(id) { document.querySelectorAll('.scr').forEach(e => e.classList.toggle('on', e.id === id)); window.scrollTo(0, 0); $('#' + id).scrollTop = 0; }
  function setLang(l) {
    L = l; LX = { ko: 0, lo: 1, th: 2 }[l]; document.body.className = l; document.documentElement.lang = l;
    meta.set.lang = l; save();
  }
  function heroArt() { return `<div class="hero">${ART.panel(600, 330, 'magic', [['M', 'h'], ['W', 'b'], ['mg', 'h'], ['G', 'h'], ['S', 'c']])}</div>`; }
  function langScreen() { $('#langHero').innerHTML = heroArt(); show('lang'); }
  function titleScreen() {
    $('#tTitle').textContent = t('title'); $('#tSub').textContent = t('sub'); $('#titleHero').innerHTML = heroArt();
    $('#tNameL').textContent = t('name');
    const s = load(KEY);
    $('#tName').value = (s && s.name) || meta.lastName || UI.defName[LX];
    $('#bNew').textContent = t('newGame'); $('#bCont').textContent = t('cont'); $('#bCont').disabled = !s; $('#bCont').style.opacity = s ? 1 : .5;
    $('#bCh').textContent = t('chapters');
    $('#bAlbum').textContent = `${t('album')} ${Object.keys(meta.endings).length}/${B.endList.length}`;
    $('#bVocab').textContent = `${t('vocab')} ${Object.keys(meta.vocab).length}`;
    $('#bSet').textContent = t('settings');
    $('#tNote').textContent = t('credits');
    show('title');
  }
  function newState(name) {
    return { v: 1, name, home: L === 'th' ? 'th' : 'lo', page: B.start, aff: { W: 0, M: 0, L: 0, S: 0, D: 0 }, fl: { mong: 0, demon: 0 },
      ok: 0, tot: 0, spOk: 0, spTot: 0, cast: {}, route: null, br: null, fin: null, seed: (Math.random() * 1e9) >>> 0, n: 0, solved: {}, chosen: {}, lastCh: null };
  }
  function startNew() {
    const name = ($('#tName').value || '').trim() || UI.defName[LX];
    meta.lastName = name; st = newState(name); save(); goPage(B.start);
  }
  // ===== 페이지 =====
  function chapterOf(id) { return B.chap[id]; }
  function goPage(id) {
    st.page = id; st.n++;
    const ch = chapterOf(id);
    if (B.chStart[id]) { meta.snaps[id] = JSON.parse(JSON.stringify(st)); }
    meta.seen[id] = 1; save(); render();
  }
  function castOf(p) { return (p.cast || '').split(/\s+/).filter(Boolean).map(c => { const [a, e] = c.split(':'); return [a, e || 'n']; }); }
  function panelArt(p, pn, W, H) {
    const who = pn[0]; let opt = pn[4] || '';
    let bg = p.bg, cast, mode = '';
    const [code, emo] = who.split(':');
    if (who === 'n') cast = castOf(p).slice(0, 3);
    else if (who === 'x') { bg = 'shock'; cast = castOf(p).slice(0, 2).map(c => [c[0], 'o']); }
    else { cast = [[code, emo || 'n']]; mode = 'close'; }
    if (opt) opt.split(';').forEach(o => {
      if (o.startsWith('bg=')) bg = o.slice(3);
      else if (o.startsWith('cast=')) { cast = o.slice(5).split(',').filter(Boolean).map(c => { const [a, e] = c.split(':'); return [a, e || 'n']; }); mode = cast.length === 1 ? 'close' : ''; }
      else if (o === 'wide') mode = '';
      else if (o === 'close') mode = 'close';
    });
    return ART.panel(W, H, bg, cast, mode);
  }
  function layout(n) { return { 4: ['w', 'h', 'h', 'w'], 5: ['w', 'h', 'h', 'h', 'h'], 6: ['w', 'h', 'h', 'w', 'h', 'h'] }[n] || Array(n).fill('h'); }
  function bubble(p, pn, i, revealed) {
    const who = pn[0].split(':')[0];
    const isQ = p.q && p.q[0] === i;
    if (who === 'n') return `<div class="bub nar">${h(sub(tx(pn.slice(1, 4))))}</div>`;
    if (who === 'me' || who === 'mg') return `<div class="bub me"><span class="who">${h(sub(st.name))}</span>${h(sub(tx(pn.slice(1, 4))))}</div>`;
    const kr = sub(pn[1]);
    const tr = LX ? `<span class="tr ${revealed ? '' : 'hid'}">${h(sub(pn[LX + 1] || ''))}</span>` : '';
    if (who === 'x') return `<div class="bub sfx"><span class="ko">${h(kr)}</span>${tr ? `<br>${tr.replace('class="tr', 'class="tr')}` : ''}</div>`;
    const nm = (ART.C[who] || ART.C.C).name;
    return `<div class="bub${isQ ? ' q' : ''}" data-kr="${h(kr)}"><span class="who">${h(nm[LX])}</span><span class="kr ko">${h(kr)}</span>${tr}</div>`;
  }
  function heartsHtml() { return HEARTS.map(k => `<span style="color:${ART.C[k].hc}">${k === 'W' ? '👑' : '♥'}<b style="color:#fff">${st.aff[k]}</b></span>`).join('') + `<span>✨<b style="color:#fff">${st.spOk || 0}</b></span>`; }
  function render() {
    const p = B.pages[st.page]; if (!p) { titleScreen(); return; }
    const ch = B.chap[st.page];
    const chName = B.chName[ch] || ['', '', ''];
    $('#rTitle').textContent = `${tx(chName)} · ${st.n}${t('page')}`;
    $('#rHearts').innerHTML = heartsHtml();
    const solved = !p.q || st.solved[p.id];
    if (!st.cast) st.cast = {};
    let html = '';
    if (B.chStart[p.id]) html += `<div class="chcard">${h(ch.startsWith('E') ? t('ending') : tx(B.chNum[ch] || ['', '', '']))}<b>${h(p.end ? sub(tx(p.title)) : tx(chName))}</b></div>`;
    const lay = layout(p.p.length);
    html += `<div class="sheet"><div class="grid">` + p.p.map((pn, i) => {
      const w = lay[i] === 'w';
      return `<div class="pn ${w ? 'w' : ''}">${panelArt(p, pn, w ? 600 : 300, 315)}${bubble(p, pn, i, solved)}</div>`;
    }).join('') + `</div></div>`;
    if (p.end) html += endCard(p);
    else if (p.sp) html += st.cast[p.id] == null ? spellCard(p) : spellResult(p);
    else if (p.q && !solved) html += quizCard(p);
    else html += afterQuiz(p);
    $('#rBody').innerHTML = html;
    bind(p);
    show('reader');
  }
  function wordsHtml(p) { return p.w && p.w.length ? `<div class="card"><h3>${t('words')}</h3><div class="chips">${p.w.map(w => `<span class="chip"><b>${h(w[0])}</b>${LX ? h(w[LX]) : ''}</span>`).join('')}</div></div>` : ''; }
  function quizCard(p) {
    const pn = p.p[p.q[0]];
    const opts = p.q.slice(1).map((o, i) => [o, i]);
    // 페이지마다 고정된 섞기
    opts.sort((a, b) => hashStr(p.id + a[1]) - hashStr(p.id + b[1]));
    return `<div class="card"><h3>${t('quizQ')}</h3><div class="qline ko"><button class="spk" data-say="${h(sub(pn[1]))}">🔊</button><span>${h(sub(pn[1]))}</span></div>` +
      opts.map(([o, i]) => `<button class="opt" data-q="${i}">${h(sub(tx([o[2], o[0], o[1]])))}</button>`).join('') + `</div>`;
  }
  function afterQuiz(p) {
    let s = wordsHtml(p);
    if (st.chosen[p.id] != null && st.page === p.id && st.reacted) return s + reactCard(p, st.chosen[p.id]);
    if (p.r && p.r.length) {
      s += `<div class="card"><h3>${t('replyQ')}</h3>` + p.r.map((r, i) => `<button class="opt" data-r="${i}">${h(sub(tx(r)))}${r[3] && LX ? `<span class="kk ko">🗨 ${h(sub(r[3]))}</span>` : ''}</button>`).join('') + `</div>`;
    } else s += `<button class="big pink" id="bNext">${t('next')}</button>`;
    return s;
  }
  function reactCard(p, i) {
    const r = p.r[i];
    let s = '';
    if (r[3]) s += `<div class="card react"><div class="face">${ART.panel(200, 200, 'sparkle', [['me', 'h']], 'face')}</div><div class="txt"><div class="kr ko">${h(sub(r[3]))}</div><div>${LX ? h(sub(tx(r))) : ''}</div></div></div>`;
    if (r[5]) {
      const [who, key] = r[5].split(':'); const rr = RE[key] || RE.hm;
      const nm = (ART.C[who] || ART.C.C).name;
      s += `<div class="card react"><div class="face">${ART.panel(200, 200, 'sparkle', [[who, rr[3]]], 'face')}</div><div class="txt"><div style="font-size:.8em;color:#c0306a;font-weight:700">${h(nm[LX])}</div><div class="kr ko">${h(rr[0])}</div><div>${LX ? h(rr[LX]) : ''}</div>${fxLine(r[4])}</div></div>`;
    }
    return s + `<button class="big pink" id="bNext">${t('next')}</button>`;
  }
  function fxLine(fx) {
    if (!fx) return '';
    const out = [];
    fx.split(/\s+/).forEach(tok => { const m = tok.match(/^([WMLSD])(-?\d+)$/); if (m) out.push(`${(ART.C[m[1]].name)[LX]} ${+m[2] > 0 ? '♥+' + m[2] : '💔' + m[2]}`); });
    return out.length ? `<div class="fxline">${h(out.join('  '))}</div>` : '';
  }
  function endCard(p) {
    const idx = B.endList.indexOf(p.id) + 1;
    meta.endings[p.id] = meta.endings[p.id] || Date.now(); save();
    const pct = st.tot ? Math.round(st.ok / st.tot * 100) : 0;
    return `<div class="endcard"><div class="n">${t('ending')} ${idx} / ${B.endList.length}</div><b>${h(sub(tx(p.title)))}</b><div style="font-size:.85em">${t('learn')} ${pct}% · ${t('spellRate')} ${st.spTot ? Math.round(st.spOk / st.spTot * 100) : 0}% · ${t('played')} ${st.n}</div></div>` +
      `<button class="big pink" id="bAlbumE">${t('toAlbum')}</button><button class="big" id="bTitleE">${t('toTitle')}</button>`;
  }

  // ===== 마법 주문 =====
  // sp: { w: [[정답 한국어, 라오 뜻, 태국 뜻], [오답...], [오답...]], s: 성공 때 갈 쪽, f: 실패 때 갈 쪽, ok: [ko,lo,th], ng: [ko,lo,th], fs: 성공 효과, ff: 실패 효과, say: 주문 외침 }
  function spellCard(p) {
    const sp = p.sp, a = sp.w[0];
    const meaning = LX ? a[LX] : `${a[1]} / ${a[2]}`;
    const opts = sp.w.map((o, i) => [o, i]).sort((x, y) => hashStr(p.id + 'sp' + x[1]) - hashStr(p.id + 'sp' + y[1]));
    return `<div class="card spell"><h3>✨ ${t('spellQ')}</h3><div class="spmean">${h(meaning)}</div><div class="spnote">${t('spellNote')}</div>` +
      opts.map(([o, i]) => `<button class="opt ko spo" data-sp="${i}">${h(o[0])}</button>`).join('') + `</div>`;
  }
  function spellResult(p) {
    const sp = p.sp, ok = !!st.cast[p.id], a = sp.w[0];
    const say = sub(sp.say || (a[0] + '!'));
    const art = ART.panel(600, 300, ok ? 'magic' : 'fizzle', ok ? [['mg', 'h']] : [['mg', 'o'], ['G', 'o']], ok ? 'close' : '');
    return `<div class="card spres ${ok ? 'ok' : 'ng'}"><div class="spart">${art}</div><div class="sphead">${ok ? '✨ ' + t('spellOk') : '💨 ' + t('spellNg')}</div>` +
      `<div class="qline ko"><button class="spk" data-say="${h(say)}">🔊</button><span>${h(say)}</span></div>` +
      (ok ? '' : `<div class="spnote">${t('spellAns')}: <b class="ko">${h(a[0])}</b> = ${h(LX ? a[LX] : a[1])}</div>`) +
      `<div>${h(sub(tx(ok ? sp.ok : sp.ng)))}</div>${fxLine(ok ? sp.fs : sp.ff)}</div><button class="big pink" id="bNext">${t('next')}</button>`;
  }
  function castSpell(p, i) {
    const sp = p.sp, ok = i === 0;
    st.cast[p.id] = ok ? 1 : 0; st.spTot = (st.spTot || 0) + 1; if (ok) st.spOk = (st.spOk || 0) + 1;
    applyFx(ok ? sp.fs : sp.ff);
    const a = sp.w[0]; meta.vocab[a[0]] = [a[1], a[2], p.id];
    save(); toast(ok ? t('spellOk') : t('spellNg'), 900);
    if (ok) tts(sub(sp.say || (a[0] + '!')));
    setTimeout(() => { render(); const c = document.querySelector('.spres'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 500);
  }
  function bind(p) {
    document.querySelectorAll('[data-say]').forEach(b => b.onclick = e => { e.stopPropagation(); tts(b.dataset.say); });
    document.querySelectorAll('.bub[data-kr]').forEach(b => b.onclick = () => tts(b.dataset.kr));
    document.querySelectorAll('[data-q]').forEach(b => b.onclick = () => {
      const i = +b.dataset.q;
      if (st.tried == null || st.triedPage !== p.id) { st.tried = 0; st.triedPage = p.id; }
      if (i === 0) {
        b.classList.add('good'); document.querySelectorAll('[data-q]').forEach(x => x.disabled = true);
        st.tot++; if (st.tried === 0) st.ok++;
        st.solved[p.id] = 1; (p.w || []).forEach(w => meta.vocab[w[0]] = [w[1], w[2], p.id]);
        save(); toast(t('right'), 900); setTimeout(render, 650);
      } else {
        st.tried++; b.classList.add('bad'); b.disabled = true;
        toast(t('wrong') + (p.w && p.w[0] ? ` · ${t('hint')}: ${p.w[0][0]} = ${LX ? p.w[0][LX] : ''}` : ''), 2600);
      }
    });
    document.querySelectorAll('[data-r]').forEach(b => b.onclick = () => choose(p, +b.dataset.r, b));
    document.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { document.querySelectorAll('[data-sp]').forEach(x => x.disabled = true); b.classList.add(+b.dataset.sp === 0 ? 'good' : 'bad'); if (+b.dataset.sp !== 0) document.querySelector('[data-sp="0"]').classList.add('good'); castSpell(p, +b.dataset.sp); });
    const n = $('#bNext'); if (n) n.onclick = () => next(p);
    const a = $('#bAlbumE'); if (a) a.onclick = album;
    const tt = $('#bTitleE'); if (tt) tt.onclick = () => { localStorage.removeItem(KEY); titleScreen(); };
  }
  function applyFx(fx) {
    if (!fx) return;
    fx.split(/\s+/).forEach(tok => {
      let m;
      if ((m = tok.match(/^([WMLSD])(-?\d+)$/))) st.aff[m[1]] += +m[2];
      else if ((m = tok.match(/^(mong|demon)(-?\d+)$/))) st.fl[m[1]] += +m[2];
      else if ((m = tok.match(/^br:([AB])$/))) st.br = m[1];
      else if ((m = tok.match(/^fin:([klr])$/))) st.fin = m[1];
      else if ((m = tok.match(/^route:(\w+)$/))) st.route = m[1];
    });
  }
  function choose(p, i, btn) {
    const r = p.r[i];
    applyFx(r[4]); st.chosen[p.id] = i; st.reacted = 1; save();
    if (r[4] && /\b[WMLSD]\d/.test(r[4])) { const rect = btn.getBoundingClientRect(); const e = document.createElement('div'); e.className = 'heartpop'; e.textContent = '💗'; e.style.left = (rect.left + rect.width / 2 - 15) + 'px'; e.style.top = rect.top + 'px'; document.body.appendChild(e); setTimeout(() => e.remove(), 1000); }
    render();
    const c = document.querySelector('.react'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function next(p) {
    st.reacted = 0;
    const i = st.chosen[p.id];
    const r = p.r && i != null ? p.r[i] : null;
    let to = (r && r[6]) || p.n || B.seq[p.id];
    if (p.sp) to = (st.cast[p.id] ? p.sp.s : p.sp.f) || p.n || B.seq[p.id];
    if (to === 'ROUTE') to = routeStart();
    if (to === 'END') to = resolveEnding();
    if (!to) { titleScreen(); return; }
    goPage(to);
  }
  function routeStart() {
    let r = st.route;
    if (!r || r === 'auto') { r = LI.slice().sort((a, b) => st.aff[b] - st.aff[a] || rnd(st.seed, a) - rnd(st.seed, b))[0]; st.route = r; }
    return B.routeStart[r];
  }
  // 결말 고르기: 특별 결말 → 루트 표(분기 A/B × 마지막 선택 k/l/r × 호감 높음/낮음)에서 무작위
  function resolveEnding() { return B.resolve(st, (salt) => rnd(st.seed, salt)); }
  // ===== 목록 화면 =====
  function listScreen(title, html) { listScreen.fromReader = !!(st && $('#reader').classList.contains('on')) || (listScreen.fromReader && $('#listScr').classList.contains('on')); $('#lBack').textContent = '← ' + t('back'); $('#lBody').innerHTML = `<div class="sec" style="font-size:1.2em">${h(title)}</div>` + html; show('listScr'); }
  function album() {
    const groups = B.endGroups;
    let s = '';
    groups.forEach(g => {
      s += `<div class="sec">${h(tx(g.name))}</div><div class="list">` + g.ids.map(id => {
        const p = B.pages[id], got = meta.endings[id], n = B.endList.indexOf(id) + 1;
        return `<div class="li ${got ? '' : 'off'}"><div class="num">${n}</div><div>${got ? h(sub(tx(p.title))) : t('locked') + (p.hint ? ` · ${h(tx(p.hint))}` : '')}</div></div>`;
      }).join('') + `</div>`;
    });
    listScreen(`${t('album')} ${Object.keys(meta.endings).length}/${B.endList.length}`, s);
  }
  function vocab() {
    const ks = Object.keys(meta.vocab);
    const s = `<div class="list">` + (ks.length ? ks.map(k => `<div class="li"><b class="ko" style="font-size:1.15em">${h(k)}</b><span>${LX ? h(meta.vocab[k][LX - 1]) : ''}</span><button class="spk" data-say="${h(k)}">🔊</button></div>`).join('') : `<div class="li">-</div>`) + `</div>`;
    listScreen(`${t('vocab')} ${ks.length}`, s);
    document.querySelectorAll('[data-say]').forEach(b => b.onclick = () => tts(b.dataset.say));
  }
  function chapters() {
    let s = '<div class="list">';
    B.chOrder.forEach(id => {
      const ch = B.chap[id], got = meta.snaps[id];
      s += `<div class="li ${got ? '' : 'off'}"><div>${h(tx(B.chNum[ch] || ['', '', '']))} · <b>${h(tx(B.chName[ch]))}</b></div>${got ? `<button class="opt" style="width:auto;margin:0" data-ch="${id}">▶</button>` : ''}</div>`;
    });
    listScreen(t('chapters'), s + '</div>');
    document.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => {
      const snap = JSON.parse(JSON.stringify(meta.snaps[b.dataset.ch])); snap.name = ($('#tName').value || '').trim() || snap.name;
      st = snap; st.n--; st.seed = (Math.random() * 1e9) >>> 0; goPage(b.dataset.ch);
    });
  }
  function settings() {
    const fsz = [14, 16, 18, 20], rates = [0.7, 0.9, 1.1];
    const box = $('#mBox');
    box.innerHTML = `<h3>${t('settings')}</h3><div>${t('lang')}</div><div class="seg">${['lo', 'th', 'ko'].map(l => `<button data-l="${l}" class="${L === l ? 'on' : ''}">${{ lo: 'ລາວ', th: 'ไทย', ko: '한국어' }[l]}</button>`).join('')}</div>` +
      `<div>${t('textSize')}</div><div class="seg">${fsz.map(f => `<button data-f="${f}" class="${meta.set.fs === f ? 'on' : ''}" style="font-size:${f}px">가</button>`).join('')}</div>` +
      `<div>${t('ttsRate')}</div><div class="seg">${rates.map(r => `<button data-rt="${r}" class="${meta.set.rate === r ? 'on' : ''}">${r}×</button>`).join('')}</div>` +
      `<button class="big" id="sReset" style="box-shadow:none;background:#ffe0e0">${t('reset')}</button>` +
      (window.Android ? `<button class="big" id="sQuit" style="box-shadow:none;background:#eee">${t('quit')}</button>` : '') +
      `<button class="big pink" id="sClose">${t('close')}</button>`;
    $('#modal').classList.add('on');
    box.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { setLang(b.dataset.l); closeModal(); if ($('#reader').classList.contains('on')) render(); else titleScreen(); });
    box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { meta.set.fs = +b.dataset.f; applySet(); save(); settings(); });
    box.querySelectorAll('[data-rt]').forEach(b => b.onclick = () => { meta.set.rate = +b.dataset.rt; save(); settings(); tts('안녕하세요'); });
    $('#sReset').onclick = () => { if (confirm(t('resetQ'))) { localStorage.removeItem(KEY); localStorage.removeItem(MKEY); meta = { endings: {}, vocab: {}, snaps: {}, set: { fs: 16, rate: 0.9, lang: L }, seen: {} }; save(); closeModal(); titleScreen(); } };
    if ($('#sQuit')) $('#sQuit').onclick = () => Android.exit();
    $('#sClose').onclick = closeModal;
  }
  function readerMenu() {
    const box = $('#mBox');
    const pct = st.tot ? Math.round(st.ok / st.tot * 100) : 0;
    box.innerHTML = `<h3>${t('menu')}</h3><div style="margin-bottom:10px">${h(st.name)} · ${t('learn')} ${pct}%</div>` +
      `<button class="big" id="mTitle" style="box-shadow:none;background:#f1e8f8">${t('toTitle')}</button><button class="big" id="mVocab" style="box-shadow:none;background:#f1e8f8">${t('vocab')}</button><button class="big" id="mSet" style="box-shadow:none;background:#f1e8f8">${t('settings')}</button><button class="big pink" id="mClose">${t('close')}</button>`;
    $('#modal').classList.add('on');
    $('#mTitle').onclick = () => { closeModal(); titleScreen(); };
    $('#mVocab').onclick = () => { closeModal(); vocab(); };
    $('#mSet').onclick = () => settings();
    $('#mClose').onclick = closeModal;
  }
  function closeModal() { $('#modal').classList.remove('on'); }
  function applySet() { document.documentElement.style.setProperty('--fs', meta.set.fs + 'px'); }
  // ===== 시작 =====
  document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { setLang(b.dataset.lang); titleScreen(); });
  $('#bNew').onclick = startNew;
  $('#bCont').onclick = () => { const s = load(KEY); if (!s) { toast(t('noSave')); return; } st = s; render(); };
  $('#bAlbum').onclick = album; $('#bVocab').onclick = vocab; $('#bSet').onclick = settings; $('#bCh').onclick = chapters;
  $('#lBack').onclick = () => { if (st && listScreen.fromReader) { listScreen.fromReader = false; render(); } else titleScreen(); };
  $('#rMenu').onclick = readerMenu;
  $('#modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };
  window.__back = () => {
    if ($('#modal').classList.contains('on')) return closeModal();
    if ($('#listScr').classList.contains('on')) return $('#lBack').onclick();
    if ($('#reader').classList.contains('on')) return titleScreen();
    if ($('#title').classList.contains('on')) return langScreen();
    if (window.Android) Android.exit();
  };
  applySet();
  if (meta.set.lang) { setLang(meta.set.lang); titleScreen(); } else langScreen();
  // 테스트용 손잡이
  window.__G = { get st() { return st; }, set st(v) { st = v; }, meta: () => meta, setLang, titleScreen, render, goPage, next, choose, startNew, album, vocab, chapters, settings, applyFx, resolveEnding, newState, castSpell };
})();
