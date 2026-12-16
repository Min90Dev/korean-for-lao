/* 한글 발음 엔진: 표준 발음 규칙(연음, 비음화, 유음화, 격음화, 경음화, 구개음화)을 적용해
   [발음 표기], 로마자(국어의 로마자 표기법), 라오 문자 근사 표기를 만든다. */
(function (G) {
  const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
  const JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
  const JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
  const dec = ch => { const c = ch.charCodeAt(0) - 0xAC00; if (c < 0 || c > 11171) return null; return { i: CHO[Math.floor(c / 588)], v: JUNG[Math.floor((c % 588) / 28)], f: JONG[c % 28] }; };
  const com = s => String.fromCharCode(0xAC00 + (CHO.indexOf(s.i) * 21 + JUNG.indexOf(s.v)) * 28 + JONG.indexOf(s.f || ''));
  const DBL = { 'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ' };
  const NEU = { 'ㄲ': 'ㄱ', 'ㅋ': 'ㄱ', 'ㄳ': 'ㄱ', 'ㄺ': 'ㄱ', 'ㅅ': 'ㄷ', 'ㅆ': 'ㄷ', 'ㅈ': 'ㄷ', 'ㅊ': 'ㄷ', 'ㅌ': 'ㄷ', 'ㅎ': 'ㄷ', 'ㄵ': 'ㄴ', 'ㄶ': 'ㄴ', 'ㄻ': 'ㅁ', 'ㄼ': 'ㄹ', 'ㄽ': 'ㄹ', 'ㄾ': 'ㄹ', 'ㅀ': 'ㄹ', 'ㅍ': 'ㅂ', 'ㄿ': 'ㅂ', 'ㅄ': 'ㅂ' };
  const TNS = { 'ㄱ': 'ㄲ', 'ㄷ': 'ㄸ', 'ㅂ': 'ㅃ', 'ㅅ': 'ㅆ', 'ㅈ': 'ㅉ' };
  const Y2 = { 'ㅕ': 'ㅓ', 'ㅑ': 'ㅏ', 'ㅛ': 'ㅗ', 'ㅠ': 'ㅜ', 'ㅒ': 'ㅐ', 'ㅖ': 'ㅔ' };

  function step(a, b, tense) {
    const f = a.f; let n = b.i;
    if (n === 'ㅇ') {
      if (f === 'ㅇ') return;
      if ((f === 'ㄷ' || f === 'ㅌ') && b.v === 'ㅣ') { b.i = f === 'ㄷ' ? 'ㅈ' : 'ㅊ'; a.f = ''; return; }
      if (f === 'ㅎ') { a.f = ''; return; }
      if (f === 'ㄶ' || f === 'ㅀ') { a.f = ''; b.i = f === 'ㄶ' ? 'ㄴ' : 'ㄹ'; return; }
      if (DBL[f]) { const [p, q] = [...DBL[f]]; a.f = p; b.i = (tense && (p === 'ㄱ' || p === 'ㅂ') && TNS[q]) ? TNS[q] : q; return; }
      a.f = ''; b.i = f; return;
    }
    if (n === 'ㅎ') {
      let keep = '', base = f;
      if (DBL[f]) [keep, base] = [...DBL[f]];
      const m = { 'ㄱ': 'ㅋ', 'ㄷ': 'ㅌ', 'ㅅ': 'ㅌ', 'ㅂ': 'ㅍ', 'ㅈ': 'ㅊ', 'ㅊ': 'ㅊ' }[base];
      if (m) { a.f = keep; b.i = m; return; }
    }
    if (f === 'ㅎ' || f === 'ㄶ' || f === 'ㅀ') {
      const keep = f === 'ㅎ' ? '' : f === 'ㄶ' ? 'ㄴ' : 'ㄹ';
      const m = { 'ㄱ': 'ㅋ', 'ㄷ': 'ㅌ', 'ㅈ': 'ㅊ', 'ㅅ': 'ㅆ' }[n];
      if (m) { a.f = keep; b.i = m; return; }
      if (n === 'ㄴ') { if (keep === 'ㄹ') { a.f = 'ㄹ'; b.i = 'ㄹ'; } else a.f = 'ㄴ'; return; }
    }
    if (f === 'ㄺ' && n === 'ㄱ') { a.f = 'ㄹ'; if (tense) b.i = 'ㄲ'; return; }
    let nf = NEU[f] || f;
    if (nf === 'ㄱ' || nf === 'ㄷ' || nf === 'ㅂ') {
      if (n === 'ㄹ') n = 'ㄴ';
      if (n === 'ㄴ' || n === 'ㅁ') nf = { 'ㄱ': 'ㅇ', 'ㄷ': 'ㄴ', 'ㅂ': 'ㅁ' }[nf];
      else if (tense && TNS[n]) n = TNS[n];
    } else if ((nf === 'ㅁ' || nf === 'ㅇ') && n === 'ㄹ') n = 'ㄴ';
    else if (nf === 'ㄴ' && n === 'ㄹ') nf = 'ㄹ';
    else if (nf === 'ㄹ' && n === 'ㄴ') n = 'ㄹ';
    a.f = nf; b.i = n;
  }

  function pron(text, tense = true, simp = true) {
    const T = [...String(text)].map(ch => { const d = dec(ch); return d ? Object.assign(d, { s: 1 }) : { c: ch }; });
    for (let k = 0; k < T.length - 1; k++) { const a = T[k], b = T[k + 1]; if (a.s && b.s && a.f) step(a, b, tense); }
    for (const t of T) if (t.s && t.f) t.f = NEU[t.f] || t.f;
    if (simp) for (const t of T) if (t.s) {
      if (t.v === 'ㅖ' && t.i !== 'ㅇ' && t.i !== 'ㄹ') t.v = 'ㅔ';
      if (t.v === 'ㅢ' && t.i !== 'ㅇ') t.v = 'ㅣ';
      if ('ㅈㅉㅊ'.includes(t.i) && Y2[t.v]) t.v = Y2[t.v];
    }
    return T;
  }
  const disp = text => pron(text).map(t => t.s ? com(t) : t.c).join('');

  const RI = { 'ㄱ': 'g', 'ㄲ': 'kk', 'ㄴ': 'n', 'ㄷ': 'd', 'ㄸ': 'tt', 'ㄹ': 'r', 'ㅁ': 'm', 'ㅂ': 'b', 'ㅃ': 'pp', 'ㅅ': 's', 'ㅆ': 'ss', 'ㅇ': '', 'ㅈ': 'j', 'ㅉ': 'jj', 'ㅊ': 'ch', 'ㅋ': 'k', 'ㅌ': 't', 'ㅍ': 'p', 'ㅎ': 'h' };
  const RV = { 'ㅏ': 'a', 'ㅐ': 'ae', 'ㅑ': 'ya', 'ㅒ': 'yae', 'ㅓ': 'eo', 'ㅔ': 'e', 'ㅕ': 'yeo', 'ㅖ': 'ye', 'ㅗ': 'o', 'ㅘ': 'wa', 'ㅙ': 'wae', 'ㅚ': 'oe', 'ㅛ': 'yo', 'ㅜ': 'u', 'ㅝ': 'wo', 'ㅞ': 'we', 'ㅟ': 'wi', 'ㅠ': 'yu', 'ㅡ': 'eu', 'ㅢ': 'ui', 'ㅣ': 'i' };
  const RF = { 'ㄱ': 'k', 'ㄴ': 'n', 'ㄷ': 't', 'ㄹ': 'l', 'ㅁ': 'm', 'ㅂ': 'p', 'ㅇ': 'ng' };
  function roman(text) {
    let o = '', pf = '';
    for (const t of pron(text, false, false)) {
      if (!t.s) { o += t.c; pf = ''; continue; }
      o += (t.i === 'ㄹ' && pf === 'ㄹ' ? 'l' : RI[t.i]) + RV[t.v] + (RF[t.f] || '');
      pf = t.f;
    }
    return o;
  }

  const LI = { 'ㄱ': 'ກ', 'ㄲ': 'ກ', 'ㅋ': 'ຄ', 'ㄴ': 'ນ', 'ㄷ': 'ດ', 'ㄸ': 'ຕ', 'ㅌ': 'ທ', 'ㄹ': 'ລ', 'ㅁ': 'ມ', 'ㅂ': 'ບ', 'ㅃ': 'ປ', 'ㅍ': 'ພ', 'ㅅ': 'ຊ', 'ㅆ': 'ສ', 'ㅇ': 'ອ', 'ㅈ': 'ຈ', 'ㅉ': 'ຈ', 'ㅊ': 'ຈ', 'ㅎ': 'ຮ' };
  const LF = { 'ㄱ': 'ກ', 'ㄴ': 'ນ', 'ㄷ': 'ດ', 'ㄹ': 'ລ', 'ㅁ': 'ມ', 'ㅂ': 'ບ', 'ㅇ': 'ງ' };
  const LO = { 'ㅏ': ['Cາ', 'CັF'], 'ㅓ': ['Cໍ', 'CອF'], 'ㅗ': ['ໂC', 'ໂCF'], 'ㅜ': ['Cູ', 'CຸF'], 'ㅡ': ['Cື', 'CຶF'], 'ㅣ': ['Cີ', 'CິF'], 'ㅐ': ['ແC', 'ແCF'], 'ㅔ': ['ເC', 'ເCF'] };
  function laoSyl(t) {
    const C = LI[t.i], F = LF[t.f] || '', v = t.v, z = t.i === 'ㅇ';
    const form = (c, bv) => (F ? LO[bv][1] : LO[bv][0]).replace('C', c).replace('F', F);
    if (LO[v]) return form(C, v);
    if (Y2[v]) { if (z) return form('ຢ', Y2[v]); if (v === 'ㅕ') return F ? C + 'ຽ' + F : 'ເ' + C + 'ຍ'; return C + 'ິ' + form('ຢ', Y2[v]); }
    if (v === 'ㅘ') return form(z ? 'ວ' : C + 'ວ', 'ㅏ');
    if (v === 'ㅝ') return form(z ? 'ວ' : C + 'ວ', 'ㅓ');
    if (v === 'ㅙ' || v === 'ㅚ' || v === 'ㅞ') return form(z ? 'ວ' : C + 'ວ', v === 'ㅙ' ? 'ㅐ' : 'ㅔ');
    if (v === 'ㅟ') return form(z ? 'ວ' : C + 'ວ', 'ㅣ');
    if (v === 'ㅢ') return 'ອື' + form('ອ', 'ㅣ');
    return C;
  }
  const lao = text => pron(text).map(t => t.s ? laoSyl(t) : t.c).join('');
  const isHangul = s => /[가-힣]/.test(s);

  G.KO = { dec, com, pron, disp, roman, lao, isHangul };
})(typeof window !== 'undefined' ? window : globalThis);
