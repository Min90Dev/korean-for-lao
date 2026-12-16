/* 발음 그림 (SVG, 직접 그림): 옆에서 본 입 안 단면, 앞에서 본 입 모양, 모음 혀 위치표, 숨 세기 그림 */
(function (G) {
  const T = {
    rest: { tip: [50, 113], hump: [95, 99] },
    lab: { tip: [50, 113], hump: [95, 99] },
    alv: { tip: [49, 95], hump: [92, 104] },
    alvS: { tip: [51, 100], hump: [92, 104] },
    liq: { tip: [49, 95], hump: [94, 106] },
    pal: { tip: [53, 108], hump: [72, 88] },
    vel: { tip: [52, 114], hump: [114, 87] },
    glo: { tip: [50, 114], hump: [96, 104] },
  };
  // 혀: 끝(tip)과 가장 높은 곳(hump)으로 모양을 정한다
  const tongue = (tip, hump) => {
    const [tx, ty] = tip, [hx, hy] = hump;
    return `M54,126 L${tx},${ty} C${tx + 10},${ty - 7} ${hx - 24},${hy} ${hx},${hy} C${hx + 18},${hy} 128,${Math.min(hy + 10, 112)} 133,124 L136,172 Q96,166 54,126 Z`;
  };
  /* 옆모습. o: {place, hump, tip, nasal, round, closed, open, label, air:'mouth'|'nose'|'none', tense, asp} */
  function side(o = {}) {
    const t = o.place ? T[o.place] : T.rest;
    const tip = o.tip || t.tip, hump = o.hump || t.hump;
    const closed = o.closed || o.place === 'lab';
    const lipU = o.round ? 'M33,84 C24,88 22,94 24,98 L36,98' : 'M36,84 C30,88 28,93 30,98 L40,98';
    const gap = closed ? 0 : (o.open || 6);
    const ly = 98 + gap;
    const lipL = o.round ? `M24,${ly} C22,${ly + 6} 26,${ly + 12} 34,${ly + 14}` : `M30,${ly} C28,${ly + 6} 31,${ly + 12} 38,${ly + 14}`;
    const jaw = `M38,${ly + 14} C40,${ly + 26} 46,${ly + 38} 56,${ly + 44} C62,${ly + 48} 70,190 74,200`;
    let s = `<svg viewBox="0 0 190 200" class="art side" role="img" aria-label="${o.label || ''}">`;
    s += `<path d="M78,0 C70,22 64,40 52,52 C44,60 26,66 22,72 C20,76 26,80 36,82 L36,84 ${''}" class="skin-l"/>`;
    s += `<path d="M150,0 L150,8 C156,40 150,70 146,96 C142,130 144,170 150,200 L74,200 C70,190 62,${ly + 48} 56,${ly + 44} C46,${ly + 38} 40,${ly + 26} 38,${ly + 14} L30,${ly} L30,98 L36,84 C26,80 20,76 22,72 C26,66 44,60 52,52 C64,40 70,22 78,0 Z" class="skin"/>`;
    // 입 안 (어두운 부분)
    s += `<path d="M42,92 C52,90 60,85 90,80 C104,79 116,82 126,88 C134,94 138,104 140,118 L141,176 L136,176 C134,150 133,130 133,124 C128,112 120,104 100,104 L56,120 L44,${ly + 2} Z" class="cav"/>`;
    // 코 안
    s += `<path d="M38,78 C60,70 100,66 130,70 C138,72 142,80 140,92 C132,84 120,80 104,79 C80,79 60,84 44,90 Z" class="nas"/>`;
    // 입천장(딱딱한/여린)
    s += `<path d="M44,91 C50,90 54,88 60,85 C72,80 92,77 112,81" class="pal-h"/>`;
    s += `<path d="M112,81 C122,84 128,90 131,98 C132,102 131,106 129,107" class="pal-s"/>`;
    // 이
    s += `<path d="M40,90 L46,90 L45,98 L41,98 Z" class="tooth"/><path d="M41,${ly + 1} L46,${ly + 1} L46,${ly + 8} L42,${ly + 8} Z" class="tooth"/>`;
    s += `<path d="${tongue(tip, hump)}" class="tng"/>`;
    s += `<path d="${lipU}" class="lip"/><path d="${lipL}" class="lip"/>`;
    // 성대
    s += `<path d="M134,170 L144,164 M134,176 L144,170" class="vc${o.place === 'glo' ? ' hot' : ''}"/>`;
    // 공기 흐름
    const air = o.air || (o.nasal ? 'nose' : 'mouth');
    if (air === 'nose') s += `<path d="M139,166 C140,120 142,96 128,80 C110,72 70,72 30,74" class="air"/>`;
    else if (air === 'mouth') s += `<path d="M138,166 C136,140 134,118 112,${Math.max(hump[1] - 6, 86)} C88,${Math.min(hump[1] - 4, 92)} 60,${closed ? 96 : 96} ${closed ? 40 : 14},${closed ? 99 : 99 + gap / 2}" class="air${closed ? ' stop' : ''}"/>`;
    if (o.asp) s += `<path d="M14,92 l-8,-4 M12,${100 + gap / 2} l-10,0 M14,${106 + gap} l-8,4" class="puff"/>`;
    if (o.mark) s += `<circle cx="${o.mark[0]}" cy="${o.mark[1]}" r="7" class="mark"/>`;
    s += `</svg>`;
    return s;
  }
  // 소리 위치별 접촉 표시 지점
  const MARK = { lab: [31, 98], alv: [47, 93], alvS: [48, 96], liq: [47, 93], pal: [70, 85], vel: [116, 84], glo: [139, 170] };
  const place = (p, extra = {}) => side(Object.assign({ place: p, mark: MARK[p] }, extra));

  /* 앞에서 본 입술: w 넓이(0~1), h 벌림(0~1), round 둥글게 */
  function mouth(o) {
    const w = 18 + o.w * 30, h = 3 + o.h * 22, cx = 60, cy = 50;
    let s = `<svg viewBox="0 0 120 100" class="art front" role="img" aria-label="${o.label || ''}">`;
    s += `<ellipse cx="60" cy="50" rx="56" ry="46" class="face"/>`;
    if (o.round) {
      s += `<ellipse cx="${cx}" cy="${cy}" rx="${w + 9}" ry="${h + 9}" class="lipf"/>`;
      s += `<ellipse cx="${cx}" cy="${cy}" rx="${w}" ry="${h}" class="hole"/>`;
    } else {
      s += `<path d="M${cx - w - 8},${cy} Q${cx},${cy - h - 14} ${cx + w + 8},${cy} Q${cx},${cy + h + 14} ${cx - w - 8},${cy} Z" class="lipf"/>`;
      s += `<path d="M${cx - w},${cy} Q${cx},${cy - h * 1.25} ${cx + w},${cy} Q${cx},${cy + h * 1.25} ${cx - w},${cy} Z" class="hole"/>`;
      if (o.h > 0.15) s += `<rect x="${cx - w * 0.55}" y="${cy - h * 0.95}" width="${w * 1.1}" height="${Math.min(5, h * 0.35)}" rx="1.5" class="teeth"/>`;
    }
    s += `</svg>`;
    return s;
  }
  /* 모음 혀 위치표: 앞/뒤(가로) · 높/낮(세로). cur: 강조할 모음 */
  const VPOS = { 'ㅣ': [22, 16], 'ㅟ': [26, 22], 'ㅡ': [62, 16], 'ㅜ': [92, 16], 'ㅔ': [30, 44], 'ㅚ': [36, 50], 'ㅐ': [38, 62], 'ㅓ': [86, 52], 'ㅗ': [92, 36], 'ㅏ': [58, 84] };
  function chart(cur, labels) {
    let s = `<svg viewBox="0 0 120 104" class="art chart" role="img"><path d="M10,6 L112,6 L112,98 L46,98 Z" class="quad"/>`;
    s += `<text x="10" y="4" class="ax">${labels[0]}</text><text x="112" y="4" text-anchor="end" class="ax">${labels[1]}</text>`;
    for (const [v, [x, y]] of Object.entries(VPOS)) {
      const on = cur && cur.includes(v);
      s += `<g class="vp${on ? ' on' : ''}"><circle cx="${x}" cy="${y}" r="${on ? 8 : 6.5}"/><text x="${x}" y="${y + 3.2}" text-anchor="middle">${v}</text></g>`;
    }
    return s + `</svg>`;
  }
  /* 숨 세기: kind 'plain' | 'tense' | 'asp' — 입 앞 종이가 흔들리는 정도 */
  function breath(kind) {
    const bend = kind === 'asp' ? 26 : kind === 'plain' ? 9 : 0;
    let s = `<svg viewBox="0 0 120 70" class="art breath" role="img">`;
    s += `<path d="M10,14 C22,10 30,18 30,30 L30,44 C30,54 22,60 10,58" class="skin"/><path d="M30,30 L36,30 L36,42 L30,42" class="lip"/>`;
    const n = kind === 'asp' ? 4 : kind === 'plain' ? 2 : 0;
    for (let i = 0; i < n; i++) s += `<path d="M42,${30 + i * 4 - n * 2 + 2} l${10 + i * 2},0" class="puff"/>`;
    s += `<path d="M86,8 Q${86 + bend},34 ${86 + bend * 1.6},${62 - bend * 0.5}" class="paper"/>`;
    if (kind === 'tense') s += `<path d="M18,62 l4,-6 l4,6 l4,-6 l4,6" class="tense"/>`;
    return s + `</svg>`;
  }
  /* 글자 짜임 그림: 'V' 'H' 'M' (+F) — 초성/중성/종성 칸 */
  function frame(type, hi) {
    const B = {
      V: [[6, 14, 50, 86], [52, 4, 96, 96]], H: [[18, 4, 82, 48], [4, 52, 96, 96]], M: [[6, 4, 54, 46], [58, 4, 96, 96], [4, 50, 54, 70]],
      VF: [[6, 6, 48, 50], [52, 4, 96, 60], [10, 64, 90, 96]], HF: [[18, 4, 82, 30], [4, 34, 96, 60], [10, 64, 90, 96]], MF: [[6, 4, 50, 28], [56, 4, 96, 60], [4, 32, 52, 60], [10, 64, 90, 96]],
    }[type];
    const role = { V: 'ivx', H: 'iv', M: 'ivv', VF: 'ivf', HF: 'ivf', MF: 'ivvf' }[type] || 'iv';
    let s = `<svg viewBox="0 0 100 100" class="art frame">`;
    B.forEach((b, k) => { const r = role[k] === 'x' ? 'v' : role[k]; s += `<rect x="${b[0]}" y="${b[1]}" width="${b[2] - b[0]}" height="${b[3] - b[1]}" rx="4" class="fr fr-${r}${hi === r ? ' on' : ''}"/>`; });
    return s + `</svg>`;
  }
  G.ART = { side, place, mouth, chart, breath, frame, T };
})(typeof window !== 'undefined' ? window : globalThis);
