// 만화 그림: 인물 상반신과 배경을 SVG로 그린다. 모든 인물·디자인은 창작.
(function () {
  const SKIN = '#ffe3cf', SKIN2 = '#f2c4a8', LINE = '#3a2a3a';
  // hair: 모양, hc: 머리색, oc: 옷색, ac: 포인트색, eye: 눈동자색, acc: 장식, big: 근육 체격
  const C = {
    me: { hair: 'long', hc: '#2b1d1a', oc: '#ff8fb1', ac: '#ffd36b', eye: '#4a2b1a', acc: 'flower', big: 0, name: ['나', 'ຂ້ອຍ', 'ฉัน'] },
    H: { hair: 'prince', hc: '#f6d36a', oc: '#3b5bd6', ac: '#ffd700', eye: '#2f6bd8', acc: 'crown', big: 1, name: ['하람', 'ຮາຣາມ', 'ฮารัม'] },
    S: { hair: 'priest', hc: '#dfe6f2', oc: '#f7f4ec', ac: '#7fb8a6', eye: '#3f9c83', acc: 'circlet', big: 1, name: ['세온', 'ເຊອອນ', 'เซอน'] },
    G: { hair: 'spiky', hc: '#c4382f', oc: '#7d8796', ac: '#b8c2cf', eye: '#7a3b1e', acc: 'armor', big: 2, name: ['강무', 'ກັງມູ', 'คังมู'] },
    R: { hair: 'idol', hc: '#b07ce8', oc: '#1f1f2e', ac: '#ff5fa8', eye: '#a64be0', acc: 'mic', big: 1, name: ['루이', 'ລູອີ', 'รูอี'] },
    K: { hair: 'king', hc: '#8a5a2b', oc: '#a3262f', ac: '#ffd700', eye: '#5a3a1a', acc: 'bigcrown', big: 2, name: ['국왕', 'ກະສັດ', 'พระราชา'] },
    C: { hair: 'bowl', hc: '#3f8f4f', oc: '#9ad28a', ac: '#ffffff', eye: '#2c5f34', acc: 'bow', big: 0, name: ['콩이', 'ກົງອີ', 'คงอี'] },
    B: { hair: 'short', hc: '#6b4a2f', oc: '#ffffff', ac: '#e05a3a', eye: '#4a3020', acc: 'chef', big: 2, name: ['빵돌', 'ປັງໂດລ', 'ปังดล'] },
    D: { hair: 'short', hc: '#2a2a2a', oc: '#e0a030', ac: '#ffd700', eye: '#3a2a10', acc: 'band', big: 1, name: ['돈만', 'ໂດນມານ', 'ดนมัน'] },
    P: { hair: 'priest', hc: '#ffffff', oc: '#e9e0c8', ac: '#c9a24a', eye: '#6a6a6a', acc: 'beard', big: 2, name: ['백근 대신관', 'ຫົວໜ້ານັກບວດ ແບັກກຶນ', 'มหาพระนักบวชแบ็กกึน'] },
    X: { hair: 'spiky', hc: '#1c1c24', oc: '#3a2448', ac: '#9b5cff', eye: '#c02a4a', acc: 'darkcrown', big: 2, name: ['흑철 왕자', 'ເຈົ້າຊາຍ ຮຶກຊອລ', 'เจ้าชายฮึกชอล'] },
    M: { hair: 'short', hc: '#4b3b2b', oc: '#5a6b7a', ac: '#ffffff', eye: '#3a3a3a', acc: 'glasses', big: 0, name: ['박매니', 'ປັກແມນີ', 'พัคแมนี'] },
    T: { hair: 'bowl', hc: '#a86a2a', oc: '#b8c2cf', ac: '#8a5a2a', eye: '#4a3a1a', acc: 'acorn', big: 1, name: ['도토리', 'ໂດໂທຣີ', 'โดโทรี'] },
    Y: { hair: 'short', hc: '#5b7bbd', oc: '#ffffff', ac: '#4fb0c6', eye: '#2a4a7a', acc: 'glasses', big: 1, name: ['약손', 'ຢັກຊົນ', 'ยักซน'] },
    F: { hair: 'hood', hc: '#2d2b55', oc: '#4b3f8f', ac: '#ffd36b', eye: '#e8c34a', acc: 'orb', big: 1, name: ['미르', 'ມີຣ', 'มีร์'] },
    E: { hair: 'idol', hc: '#7cc46a', oc: '#d9c08a', ac: '#ff9fb0', eye: '#3a7a2a', acc: 'leaf', big: 1, name: ['새싹', 'ແຊຊັກ', 'แซซัก'] },
    tv: { hair: 'prince', hc: '#3a2a2a', oc: '#ffffff', ac: '#c0c0c0', eye: '#3a2a2a', acc: '', big: 1, name: ['드라마 배우', 'ນັກສະແດງລະຄອນ', 'นักแสดงซีรีส์'] },
    cat: { cat: 1, name: ['단백이', 'ດັນແບກີ', 'ดันแบกี'] },
  };
  const esc = s => s;
  function hairBack(st, c) {
    switch (st) {
      case 'long': return `<path d="M-62,-160 C-70,-240 70,-240 62,-160 L70,-40 C40,-20 -40,-20 -70,-40 Z" fill="${c}"/>`;
      case 'priest': return `<path d="M-58,-170 C-66,-235 66,-235 58,-170 L56,-70 C44,-60 -44,-60 -56,-70 Z" fill="${c}"/>`;
      case 'idol': return `<path d="M-60,-160 C-66,-232 66,-232 60,-160 L58,-112 L-58,-112 Z" fill="${c}"/>`;
      case 'king': return `<path d="M-58,-165 C-64,-232 64,-232 58,-165 L60,-120 L-60,-120 Z" fill="${c}"/>`;
      case 'hood': return `<path d="M-78,-150 C-84,-250 84,-250 78,-150 L86,-60 L-86,-60 Z" fill="${c}"/>`;
      default: return `<path d="M-56,-165 C-62,-228 62,-228 56,-165 L54,-130 L-54,-130 Z" fill="${c}"/>`;
    }
  }
  function hairFront(st, c) {
    switch (st) {
      case 'long': return `<path d="M-56,-170 C-50,-222 50,-222 56,-170 C40,-190 20,-172 4,-196 C-10,-176 -34,-190 -56,-170 Z" fill="${c}"/>`;
      case 'prince': return `<path d="M-58,-160 C-62,-226 60,-232 58,-162 C46,-196 20,-178 -6,-206 C-14,-176 -40,-192 -58,-160 Z" fill="${c}"/><path d="M-6,-206 C10,-214 30,-214 40,-200" stroke="#fff6" stroke-width="4" fill="none"/>`;
      case 'priest': return `<path d="M-56,-162 C-58,-226 58,-226 56,-162 C40,-184 16,-182 0,-200 C-16,-182 -40,-184 -56,-162 Z" fill="${c}"/>`;
      case 'spiky': return `<path d="M-60,-158 L-74,-196 L-46,-196 L-50,-232 L-20,-212 L-6,-248 L12,-214 L42,-236 L40,-200 L72,-200 L58,-158 C40,-182 18,-170 0,-188 C-18,-170 -40,-182 -60,-158 Z" fill="${c}"/>`;
      case 'idol': return `<path d="M-60,-150 C-66,-226 62,-236 60,-160 C50,-176 44,-150 36,-168 C20,-196 -10,-186 -30,-200 C-40,-176 -54,-178 -60,-150 Z" fill="${c}"/><path d="M-60,-150 C-70,-130 -64,-110 -58,-104 L-54,-150 Z" fill="${c}"/>`;
      case 'bowl': return `<path d="M-60,-150 C-64,-232 64,-232 60,-150 L60,-168 L-60,-168 Z" fill="${c}"/>`;
      case 'king': return `<path d="M-58,-160 C-60,-224 60,-224 58,-160 C30,-186 -30,-186 -58,-160 Z" fill="${c}"/>`;
      case 'hood': return `<path d="M-70,-150 C-70,-236 70,-236 70,-150 C60,-196 -60,-196 -70,-150 Z" fill="${c}"/><path d="M-40,-178 C-20,-196 20,-196 40,-178 C24,-170 -24,-170 -40,-178Z" fill="#111a"/>`;
      default: return `<path d="M-56,-164 C-58,-224 58,-224 56,-164 C40,-188 -10,-176 -24,-196 C-34,-178 -46,-184 -56,-164 Z" fill="${c}"/>`;
    }
  }
  function eyes(emo, col) {
    const L = -22, R = 22, Y = -142;
    const oval = (x) => `<ellipse cx="${x}" cy="${Y}" rx="9" ry="13" fill="${col}"/><ellipse cx="${x}" cy="${Y + 3}" rx="5" ry="7" fill="#1a1020"/><circle cx="${x + 3}" cy="${Y - 5}" r="3.5" fill="#fff"/><path d="M${x - 12},${Y - 13} Q${x},${Y - 19} ${x + 12},${Y - 13}" stroke="${LINE}" stroke-width="3" fill="none"/>`;
    const arc = (x) => `<path d="M${x - 10},${Y + 2} Q${x},${Y - 10} ${x + 10},${Y + 2}" stroke="${LINE}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    const brow = (dir) => `<path d="M${L - 12},${Y - 24 + dir * 5} L${L + 8},${Y - 24 - dir * 5}" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/><path d="M${R + 12},${Y - 24 + dir * 5} L${R - 8},${Y - 24 - dir * 5}" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>`;
    switch (emo) {
      case 'h': return arc(L) + arc(R);
      case 'a': return oval(L) + oval(R) + brow(-1);
      case 's': return oval(L) + oval(R) + brow(1) + `<path d="M${R + 6},${Y + 12} q4,10 0,16 q-4,-6 0,-16" fill="#7cc6ff"/>`;
      case 'o': return `<circle cx="${L}" cy="${Y}" r="11" fill="#fff" stroke="${LINE}" stroke-width="3"/><circle cx="${L}" cy="${Y}" r="3" fill="#111"/><circle cx="${R}" cy="${Y}" r="11" fill="#fff" stroke="${LINE}" stroke-width="3"/><circle cx="${R}" cy="${Y}" r="3" fill="#111"/>`;
      case 'c': return `<path d="M${L - 11},${Y - 2} L${L + 10},${Y - 2}" stroke="${LINE}" stroke-width="4"/><path d="M${R - 10},${Y - 2} L${R + 11},${Y - 2}" stroke="${LINE}" stroke-width="4"/><ellipse cx="${L}" cy="${Y + 4}" rx="7" ry="5" fill="${col}"/><ellipse cx="${R}" cy="${Y + 4}" rx="7" ry="5" fill="${col}"/>`;
      case 'cry': return `<path d="M${L - 10},${Y} Q${L},${Y + 6} ${L + 10},${Y}" stroke="${LINE}" stroke-width="4" fill="none"/><path d="M${R - 10},${Y} Q${R},${Y + 6} ${R + 10},${Y}" stroke="${LINE}" stroke-width="4" fill="none"/><path d="M${L - 4},${Y + 6} L${L - 8},${Y + 40} L${L + 2},${Y + 40} Z M${R + 4},${Y + 6} L${R + 8},${Y + 40} L${R - 2},${Y + 40} Z" fill="#7cc6ff"/>` + brow(1);
      default: return oval(L) + oval(R);
    }
  }
  function mouth(emo) {
    const Y = -106;
    switch (emo) {
      case 'h': return `<path d="M-14,${Y - 4} Q0,${Y + 14} 14,${Y - 4} Z" fill="#c0395a" stroke="${LINE}" stroke-width="2.5"/>`;
      case 'a': return `<path d="M-12,${Y + 4} Q0,${Y - 6} 12,${Y + 4}" stroke="${LINE}" stroke-width="3.5" fill="none"/><path d="M-30,${Y - 70} l10,-6 m-6,10 l8,-12" stroke="#e03030" stroke-width="3"/>`;
      case 's': case 'cry': return `<path d="M-10,${Y + 2} Q-5,${Y - 4} 0,${Y + 2} Q5,${Y - 4} 10,${Y + 2}" stroke="${LINE}" stroke-width="3" fill="none"/>`;
      case 'o': return `<ellipse cx="0" cy="${Y}" rx="7" ry="10" fill="#7a2030" stroke="${LINE}" stroke-width="2.5"/>`;
      case 'c': return `<path d="M-10,${Y} Q4,${Y + 6} 14,${Y - 6}" stroke="${LINE}" stroke-width="3" fill="none"/>`;
      case 'b': return `<path d="M-6,${Y} Q0,${Y + 4} 6,${Y}" stroke="${LINE}" stroke-width="3" fill="none"/>`;
      default: return `<path d="M-9,${Y - 2} Q0,${Y + 6} 9,${Y - 2}" stroke="${LINE}" stroke-width="3" fill="none"/>`;
    }
  }
  function body(c) {
    const w = 70 + c.big * 14, oc = c.oc, ac = c.ac;
    let s = `<path d="M${-w},0 C${-w},-40 ${-w + 6},-62 ${-w * 0.55},-70 L-20,-84 L20,-84 L${w * 0.55},-70 C${w - 6},-62 ${w},-40 ${w},0 Z" fill="${oc}" stroke="${LINE}" stroke-width="3"/>`;
    s += `<rect x="-14" y="-98" width="28" height="22" fill="${SKIN2}"/>`;
    s += `<path d="M-22,-84 L0,-56 L22,-84" fill="${SKIN}" stroke="${LINE}" stroke-width="2.5"/>`;
    if (c.big) s += `<path d="M-38,-40 Q-20,-30 -4,-40 M38,-40 Q20,-30 4,-40" stroke="${LINE}55" stroke-width="3" fill="none"/>`;
    if (c.big > 1) s += `<path d="M${-w + 8},-48 Q${-w + 24},-66 ${-w + 40},-58 M${w - 8},-48 Q${w - 24},-66 ${w - 40},-58" stroke="${LINE}55" stroke-width="3" fill="none"/>`;
    s += `<path d="M${-w * 0.55},-70 L-20,-84 L-12,-60 Z M${w * 0.55},-70 L20,-84 L12,-60 Z" fill="${ac}" opacity=".85"/>`;
    return s;
  }
  function acc(c) {
    switch (c.acc) {
      case 'crown': return `<path d="M-30,-212 L-24,-240 L-10,-222 L0,-246 L10,-222 L24,-240 L30,-212 Z" fill="#ffd700" stroke="${LINE}" stroke-width="2.5"/><circle cx="0" cy="-226" r="4" fill="#e0304a"/>`;
      case 'bigcrown': return `<path d="M-44,-204 L-40,-250 L-18,-226 L0,-262 L18,-226 L40,-250 L44,-204 Z" fill="#ffd700" stroke="${LINE}" stroke-width="3"/><circle cx="0" cy="-222" r="6" fill="#2f6bd8"/><path d="M-34,-100 Q0,-60 34,-100 Q20,-80 0,-78 Q-20,-80 -34,-100Z" fill="#8a5a2b"/>`;
      case 'darkcrown': return `<path d="M-30,-214 L-22,-240 L-8,-224 L0,-252 L8,-224 L22,-240 L30,-214 Z" fill="#555" stroke="#9b5cff" stroke-width="2.5"/>`;
      case 'circlet': return `<path d="M-54,-178 Q0,-196 54,-178" stroke="#c9a24a" stroke-width="5" fill="none"/><circle cx="0" cy="-189" r="6" fill="#7fb8a6" stroke="#c9a24a" stroke-width="2"/>`;
      case 'armor': return `<path d="M-108,-30 C-108,-70 -80,-80 -60,-74 L-56,-40 Z M108,-30 C108,-70 80,-80 60,-74 L56,-40 Z" fill="#b8c2cf" stroke="${LINE}" stroke-width="3"/><path d="M14,-160 l18,10" stroke="#c98a7a" stroke-width="3"/>`;
      case 'mic': return `<path d="M52,-150 Q60,-110 24,-104" stroke="#222" stroke-width="3" fill="none"/><circle cx="22" cy="-104" r="5" fill="#222"/><path d="M-62,-138 l-6,8 l8,2 z" fill="#ff5fa8"/>`;
      case 'flower': return `<g transform="translate(-46,-196)"><circle r="9" fill="#ff6f91"/><circle cx="-8" cy="-6" r="7" fill="#ffb3c6"/><circle cx="8" cy="-6" r="7" fill="#ffb3c6"/><circle cx="0" cy="8" r="7" fill="#ffb3c6"/><circle r="4" fill="#ffd36b"/></g>`;
      case 'bow': return `<path d="M-10,-86 L-26,-96 L-26,-76 Z M10,-86 L26,-96 L26,-76 Z" fill="#e05a5a"/><circle cx="0" cy="-86" r="5" fill="#c03a3a"/>`;
      case 'chef': return `<path d="M-44,-200 C-60,-250 -20,-262 -10,-240 C0,-270 40,-260 30,-236 C60,-246 64,-206 44,-200 Z" fill="#fff" stroke="${LINE}" stroke-width="3"/><rect x="-44" y="-206" width="88" height="16" fill="#fff" stroke="${LINE}" stroke-width="3"/>`;
      case 'band': return `<rect x="-58" y="-186" width="116" height="12" fill="#e03a3a"/><circle cx="-56" cy="-120" r="5" fill="#ffd700"/><circle cx="56" cy="-120" r="5" fill="#ffd700"/>`;
      case 'beard': return `<path d="M-40,-118 Q-30,-40 0,-30 Q30,-40 40,-118 Q20,-96 0,-98 Q-20,-96 -40,-118Z" fill="#fff" stroke="#ccc" stroke-width="2"/>`;
      case 'glasses': return `<circle cx="-22" cy="-142" r="15" fill="none" stroke="#333" stroke-width="3"/><circle cx="22" cy="-142" r="15" fill="none" stroke="#333" stroke-width="3"/><path d="M-7,-142 L7,-142" stroke="#333" stroke-width="3"/>`;
      case 'acorn': return `<path d="M-60,-170 C-60,-230 60,-230 60,-170 Z" fill="#8a5a2a" stroke="${LINE}" stroke-width="3"/><path d="M0,-222 l0,-16" stroke="#5a3a1a" stroke-width="5"/>`;
      case 'orb': return `<circle cx="60" cy="-30" r="22" fill="#9be7ff" opacity=".8" stroke="#fff" stroke-width="3"/><circle cx="54" cy="-36" r="6" fill="#fff"/>`;
      case 'leaf': return `<path d="M-20,-214 q-20,-20 -2,-36 q14,16 2,36z M18,-216 q16,-24 34,-14 q-12,20 -34,14z" fill="#5ab04a"/>`;
      default: return '';
    }
  }
  function cat(emo) {
    const e = emo === 'h' ? `<path d="M-18,-60 q6,-8 12,0 M6,-60 q6,-8 12,0" stroke="#333" stroke-width="3" fill="none"/>` : `<circle cx="-12" cy="-60" r="5" fill="#333"/><circle cx="12" cy="-60" r="5" fill="#333"/>`;
    return `<ellipse cx="0" cy="-20" rx="50" ry="30" fill="#f3c27a" stroke="${LINE}" stroke-width="3"/><circle cx="0" cy="-62" r="34" fill="#f3c27a" stroke="${LINE}" stroke-width="3"/><path d="M-30,-82 L-26,-110 L-8,-92 Z M30,-82 L26,-110 L8,-92 Z" fill="#f3c27a" stroke="${LINE}" stroke-width="3"/>${e}<path d="M-6,-48 q6,6 12,0" stroke="#333" stroke-width="2.5" fill="none"/><path d="M20,-28 q30,-10 40,14" stroke="${LINE}" stroke-width="3" fill="none"/>`;
  }
  // 인물 하나: x,y는 아래 가운데, s는 크기
  const EMO = { laugh: 'h', happy: 'h', like: 'h', thanks: 'h', wow: 'o', shock: 'o', what: 'o', hmph: 'a', angry: 'a', blush: 'b', pound: 'b', cute: 'b', sad: 's', sorry: 's', no: 's', cool: 'c', hm: 'c', ok: 'n', yes: 'h' };
  function person(code, emo, x, y, s, flip) {
    const c = C[code] || C.C;
    emo = EMO[emo] || emo;
    let g;
    if (c.cat) g = cat(emo);
    else {
      g = hairBack(c.hair, c.hc) + body(c) +
        `<ellipse cx="-56" cy="-138" rx="9" ry="13" fill="${SKIN}" stroke="${LINE}" stroke-width="2.5"/><ellipse cx="56" cy="-138" rx="9" ry="13" fill="${SKIN}" stroke="${LINE}" stroke-width="2.5"/>` +
        `<path d="M-54,-150 C-54,-215 54,-215 54,-150 C54,-108 30,-88 0,-88 C-30,-88 -54,-108 -54,-150 Z" fill="${SKIN}" stroke="${LINE}" stroke-width="3"/>` +
        (emo === 'b' || emo === 'h' || emo === 'cry' ? `<ellipse cx="-34" cy="-118" rx="12" ry="6" fill="#ff8aa8" opacity=".75"/><ellipse cx="34" cy="-118" rx="12" ry="6" fill="#ff8aa8" opacity=".75"/>` : '') +
        (emo === 'b' ? `<path d="M-42,-122 l6,-6 M-34,-122 l6,-6 M30,-122 l6,-6 M38,-122 l6,-6" stroke="#e0507a" stroke-width="2"/>` : '') +
        eyes(emo, c.eye) + `<path d="M0,-128 l-3,8 l5,0" stroke="${LINE}88" stroke-width="2" fill="none"/>` + mouth(emo) +
        hairFront(c.hair, c.hc) + acc(c);
      if (emo === 'o') g += `<path d="M70,-230 l10,-26 M84,-214 l24,-14 M90,-190 l26,0" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>`;
      if (emo === 'b') g += `<path d="M78,-210 c-8,-12 -24,-4 -14,10 l14,14 l14,-14 c10,-14 -6,-22 -14,-10z" fill="#ff5f8f"/>`;
      if (emo === 'a') g += `<path d="M64,-226 l12,12 m0,-12 l-12,12" stroke="#e03030" stroke-width="4"/>`;
    }
    return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">${g}</g>`;
  }
  // 배경: W×H
  function sky(W, H, a, b) { return `<defs><linearGradient id="g${a.slice(1)}${b.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g${a.slice(1)}${b.slice(1)})"/>`; }
  const BG = {
    home(W, H) { let s = sky(W, H, '#1b1440', '#4a2a6a'); for (let i = 0; i < 7; i++) s += `<circle cx="${(i * 97) % W}" cy="${30 + (i * 37) % 60}" r="${6 + i % 3 * 3}" fill="#ffd36b" opacity=".8"/>`; s += `<rect y="${H * 0.7}" width="${W}" height="${H * 0.3}" fill="#2a1a3a"/><rect x="${W * 0.1}" y="${H * 0.55}" width="${W * 0.3}" height="${H * 0.2}" fill="#c05a3a"/><path d="M${W * 0.08},${H * 0.56} L${W * 0.25},${H * 0.42} L${W * 0.42},${H * 0.56}Z" fill="#e07a3a"/>`; return s; },
    sky(W, H) { let s = sky(W, H, '#6ec6ff', '#ffe0f0'); for (let i = 0; i < 6; i++) s += `<ellipse cx="${(i * 131) % W}" cy="${40 + (i * 53) % (H - 60)}" rx="50" ry="18" fill="#fff" opacity=".8"/>`; for (let i = 0; i < 14; i++) s += `<path d="M${(i * 73) % W},${(i * 41) % H} l0,30" stroke="#fff" stroke-width="2" opacity=".7"/>`; return s; },
    fountain(W, H) { let s = sky(W, H, '#8fd3ff', '#e8f7ff'); s += `<rect y="${H * 0.62}" width="${W}" height="${H * 0.38}" fill="#9bd48a"/><path d="M0,${H * 0.62} L${W},${H * 0.62}" stroke="#6aa860" stroke-width="3"/>`; s += `<path d="M${W * 0.2},${H * 0.6} L${W * 0.2},${H * 0.25} L${W * 0.35},${H * 0.15} L${W * 0.5},${H * 0.25} L${W * 0.5},${H * 0.6}Z" fill="#fff6e0" stroke="#d9c79a" stroke-width="3"/><path d="M${W * 0.55},${H * 0.6} L${W * 0.55},${H * 0.3} L${W * 0.72},${H * 0.18} L${W * 0.88},${H * 0.3} L${W * 0.88},${H * 0.6}Z" fill="#fff6e0" stroke="#d9c79a" stroke-width="3"/>`; s += `<ellipse cx="${W / 2}" cy="${H * 0.82}" rx="${W * 0.35}" ry="${H * 0.1}" fill="#7fd0f0" stroke="#5aa0c0" stroke-width="3"/>`; return s; },
    hall(W, H) { let s = sky(W, H, '#fbe9c8', '#f0c890'); for (let i = 0; i < 5; i++) s += `<rect x="${W * (0.05 + i * 0.22)}" y="0" width="${W * 0.06}" height="${H}" fill="#fff3dc" stroke="#d9b070" stroke-width="2"/>`; s += `<rect y="${H * 0.75}" width="${W}" height="${H * 0.25}" fill="#c0303a"/><path d="M${W * 0.35},${H * 0.75} L${W * 0.65},${H * 0.75} L${W * 0.75},${H} L${W * 0.25},${H}Z" fill="#e04050"/>`; return s; },
    room(W, H) { let s = sky(W, H, '#3a3366', '#5a4a80'); s += `<rect x="${W * 0.6}" y="${H * 0.1}" width="${W * 0.28}" height="${H * 0.35}" fill="#1b1440" stroke="#d9c79a" stroke-width="5"/><circle cx="${W * 0.74}" cy="${H * 0.22}" r="14" fill="#fff6c0"/><rect y="${H * 0.7}" width="${W}" height="${H * 0.3}" fill="#6a4a70"/><rect x="${W * 0.05}" y="${H * 0.55}" width="${W * 0.4}" height="${H * 0.2}" rx="10" fill="#f0d0e0"/>`; return s; },
    kitchen(W, H) { let s = sky(W, H, '#fff4e0', '#ffe0b8'); s += `<rect y="${H * 0.6}" width="${W}" height="${H * 0.4}" fill="#c98a5a"/><rect y="${H * 0.58}" width="${W}" height="${H * 0.05}" fill="#a06a40"/>`; for (let i = 0; i < 4; i++) s += `<circle cx="${W * (0.15 + i * 0.22)}" cy="${H * 0.2}" r="18" fill="none" stroke="#888" stroke-width="5"/><path d="M${W * (0.15 + i * 0.22)},${H * 0.2 - 18} l0,-24" stroke="#888" stroke-width="4"/>`; return s; },
    temple(W, H) { let s = sky(W, H, '#e8f4f0', '#c8e4dc'); s += `<path d="M${W * 0.1},${H * 0.4} L${W / 2},${H * 0.08} L${W * 0.9},${H * 0.4}Z" fill="#f7f4ec" stroke="#c9a24a" stroke-width="4"/>`; for (let i = 0; i < 4; i++) s += `<rect x="${W * (0.16 + i * 0.2)}" y="${H * 0.4}" width="${W * 0.07}" height="${H * 0.45}" fill="#fff" stroke="#c9a24a" stroke-width="3"/>`; s += `<rect y="${H * 0.85}" width="${W}" height="${H * 0.15}" fill="#d8cfb8"/><circle cx="${W / 2}" cy="${H * 0.26}" r="16" fill="#7fb8a6"/>`; return s; },
    yard(W, H) { let s = sky(W, H, '#ffd9a8', '#fff0d8'); s += `<rect y="${H * 0.6}" width="${W}" height="${H * 0.4}" fill="#d9b37a"/>`; s += `<rect x="${W * 0.78}" y="${H * 0.3}" width="${W * 0.04}" height="${H * 0.32}" fill="#8a5a2a"/><circle cx="${W * 0.8}" cy="${H * 0.3}" r="${H * 0.1}" fill="#fff" stroke="#e03a3a" stroke-width="6"/><circle cx="${W * 0.8}" cy="${H * 0.3}" r="${H * 0.04}" fill="#e03a3a"/>`; s += `<rect x="${W * 0.05}" y="${H * 0.5}" width="${W * 0.2}" height="${H * 0.04}" fill="#555"/><circle cx="${W * 0.05}" cy="${H * 0.52}" r="${H * 0.06}" fill="#333"/><circle cx="${W * 0.25}" cy="${H * 0.52}" r="${H * 0.06}" fill="#333"/>`; return s; },
    market(W, H) { let s = sky(W, H, '#9fe0ff', '#fff6e0'); const cols = ['#ff7a7a', '#ffd36b', '#7ad07a', '#7ab8ff']; for (let i = 0; i < 4; i++) { const x = W * (0.02 + i * 0.25); s += `<rect x="${x}" y="${H * 0.35}" width="${W * 0.22}" height="${H * 0.4}" fill="#f6e2c0" stroke="#b08a5a" stroke-width="2"/><path d="M${x - 6},${H * 0.36} L${x + W * 0.11},${H * 0.2} L${x + W * 0.22 + 6},${H * 0.36}Z" fill="${cols[i]}"/>`; for (let j = 0; j < 3; j++) s += `<circle cx="${x + W * (0.04 + j * 0.07)}" cy="${H * 0.5}" r="7" fill="${cols[(i + j + 1) % 4]}"/>`; } s += `<rect y="${H * 0.75}" width="${W}" height="${H * 0.25}" fill="#e8d0a8"/>`; return s; },
    stage(W, H) { let s = sky(W, H, '#14102a', '#3a1a5a'); for (let i = 0; i < 5; i++) s += `<path d="M${W * (0.1 + i * 0.2)},0 L${W * (0.02 + i * 0.2)},${H} L${W * (0.2 + i * 0.2)},${H} Z" fill="${['#ff5fa8', '#b07ce8', '#6ec6ff', '#ffd36b', '#ff5fa8'][i]}" opacity=".18"/>`; s += `<rect y="${H * 0.8}" width="${W}" height="${H * 0.2}" fill="#2a2040"/>`; for (let i = 0; i < 12; i++) s += `<circle cx="${(i * 53) % W}" cy="${H * 0.95}" r="5" fill="#ff5fa8"/>`; return s; },
    garden(W, H) { let s = sky(W, H, '#bfe8ff', '#f4fff0'); s += `<rect y="${H * 0.6}" width="${W}" height="${H * 0.4}" fill="#8fd07a"/>`; const fc = ['#ff6f91', '#ffd36b', '#b07ce8', '#ff9a5a']; for (let i = 0; i < 16; i++) { const x = (i * 47) % W, y = H * 0.65 + (i * 29) % (H * 0.3); s += `<circle cx="${x}" cy="${y}" r="7" fill="${fc[i % 4]}"/><circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`; } s += `<path d="M${W * 0.75},${H * 0.6} L${W * 0.75},${H * 0.3}" stroke="#7a5a3a" stroke-width="10"/><circle cx="${W * 0.75}" cy="${H * 0.25}" r="${H * 0.15}" fill="#5ab04a"/>`; return s; },
    festival(W, H) { let s = sky(W, H, '#0f1030', '#3a2060'); for (let i = 0; i < 10; i++) { const x = (i * 71 + 20) % W, y = 20 + (i * 43) % (H * 0.5); s += `<rect x="${x - 9}" y="${y}" width="18" height="24" rx="6" fill="#ff8a3a"/><rect x="${x - 6}" y="${y + 4}" width="12" height="16" rx="4" fill="#ffd36b"/>`; } for (let i = 0; i < 3; i++) { const x = W * (0.2 + i * 0.3), y = H * 0.2; for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; s += `<path d="M${x},${y} l${Math.cos(a) * 26},${Math.sin(a) * 26}" stroke="${['#ff5fa8', '#6ec6ff', '#ffd36b'][i]}" stroke-width="3"/>`; } } s += `<rect y="${H * 0.82}" width="${W}" height="${H * 0.18}" fill="#1a1030"/>`; return s; },
    farm(W, H) { let s = sky(W, H, '#a8dcff', '#fff8e0'); s += `<path d="M0,${H * 0.6} Q${W * 0.3},${H * 0.45} ${W * 0.6},${H * 0.6} T${W},${H * 0.55} L${W},${H} L0,${H}Z" fill="#9ad27a"/>`; s += `<rect x="${W * 0.1}" y="${H * 0.38}" width="${W * 0.2}" height="${H * 0.22}" fill="#c0503a"/><path d="M${W * 0.08},${H * 0.4} L${W * 0.2},${H * 0.26} L${W * 0.32},${H * 0.4}Z" fill="#8a3a2a"/>`; for (let i = 0; i < 6; i++) s += `<path d="M${W * 0.5 + i * 20},${H * 0.75} l0,-20" stroke="#5a9a3a" stroke-width="4"/>`; return s; },
    rain(W, H) { let s = sky(W, H, '#5a6a80', '#8a9ab0'); for (let i = 0; i < 40; i++) s += `<path d="M${(i * 37) % W},${(i * 53) % H} l-6,16" stroke="#cfe0ff" stroke-width="2"/>`; s += `<rect y="${H * 0.75}" width="${W}" height="${H * 0.25}" fill="#4a5a50"/>`; return s; },
    library(W, H) { let s = sky(W, H, '#f0e0c0', '#d8c098'); for (let r = 0; r < 3; r++) { s += `<rect x="0" y="${H * (0.1 + r * 0.25)}" width="${W}" height="6" fill="#8a5a2a"/>`; for (let i = 0; i < 18; i++) s += `<rect x="${i * W / 18 + 2}" y="${H * (0.1 + r * 0.25) - 34}" width="${W / 18 - 4}" height="34" fill="${['#c0503a', '#3a6ac0', '#3a9a5a', '#d0a03a', '#8a3ac0'][(i + r) % 5]}"/>`; } return s; },
    night(W, H) { let s = sky(W, H, '#05061a', '#1a2050'); for (let i = 0; i < 40; i++) s += `<circle cx="${(i * 89) % W}" cy="${(i * 47) % (H * 0.7)}" r="${1 + i % 3}" fill="#fff" opacity="${0.4 + (i % 5) / 10}"/>`; s += `<circle cx="${W * 0.8}" cy="${H * 0.2}" r="22" fill="#fff6c0"/><path d="M0,${H} L${W * 0.3},${H * 0.6} L${W * 0.55},${H * 0.85} L${W * 0.8},${H * 0.55} L${W},${H * 0.8} L${W},${H}Z" fill="#141a30"/>`; return s; },
    ball(W, H) { let s = sky(W, H, '#fff0f6', '#ffd0e4'); s += `<circle cx="${W / 2}" cy="${H * 0.1}" r="${H * 0.12}" fill="#fff6d0" stroke="#ffd700" stroke-width="4"/>`; for (let i = 0; i < 8; i++) s += `<path d="M${W / 2},${H * 0.22} l${(i - 3.5) * 16},26" stroke="#ffd700" stroke-width="2"/>`; for (let x = 0; x < W; x += 40) for (let y = H * 0.7; y < H; y += 20) s += `<rect x="${x + ((y / 20) % 2) * 20}" y="${y}" width="20" height="20" fill="#f0c0d8"/>`; return s; },
    sparkle(W, H) { let s = sky(W, H, '#ffd6e8', '#fff0f8'); for (let i = 0; i < 18; i++) { const x = (i * 67) % W, y = (i * 41) % H; s += `<path d="M${x},${y - 9} L${x + 3},${y - 3} L${x + 9},${y} L${x + 3},${y + 3} L${x},${y + 9} L${x - 3},${y + 3} L${x - 9},${y} L${x - 3},${y - 3}Z" fill="#fff"/>`; } for (let i = 0; i < 10; i++) s += `<circle cx="${(i * 113) % W}" cy="${(i * 71) % H}" r="10" fill="#ffb3c6" opacity=".7"/>`; return s; },
    shock(W, H) { let s = `<rect width="${W}" height="${H}" fill="#fffbe8"/>`; for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283; s += `<path d="M${W / 2},${H / 2} L${W / 2 + Math.cos(a) * W},${H / 2 + Math.sin(a) * W} L${W / 2 + Math.cos(a + 0.06) * W},${H / 2 + Math.sin(a + 0.06) * W}Z" fill="#2a2030" opacity=".85"/>`; } s += `<ellipse cx="${W / 2}" cy="${H / 2}" rx="${W * 0.32}" ry="${H * 0.34}" fill="#fffbe8"/>`; return s; },
    mountain(W, H) { let s = sky(W, H, '#ffc89a', '#ffe8d0'); s += `<path d="M0,${H * 0.7} L${W * 0.25},${H * 0.3} L${W * 0.45},${H * 0.6} L${W * 0.7},${H * 0.2} L${W},${H * 0.65} L${W},${H} L0,${H}Z" fill="#7a9a7a"/><path d="M${W * 0.65},${H * 0.28} L${W * 0.7},${H * 0.2} L${W * 0.75},${H * 0.28}Z" fill="#fff"/>`; return s; },
    dark(W, H) { let s = sky(W, H, '#1a0f24', '#3a1a3a'); s += `<path d="M${W * 0.15},${H} L${W * 0.15},${H * 0.3} L${W * 0.25},${H * 0.15} L${W * 0.35},${H * 0.3} L${W * 0.35},${H}Z M${W * 0.6},${H} L${W * 0.6},${H * 0.2} L${W * 0.72},${H * 0.05} L${W * 0.84},${H * 0.2} L${W * 0.84},${H}Z" fill="#0a0610"/>`; for (let i = 0; i < 6; i++) s += `<rect x="${W * (0.2 + (i % 2) * 0.47)}" y="${H * (0.35 + Math.floor(i / 2) * 0.15)}" width="10" height="14" fill="#9b5cff"/>`; return s; },
    sea(W, H) { let s = sky(W, H, '#8fd8ff', '#e0f8ff'); s += `<rect y="${H * 0.5}" width="${W}" height="${H * 0.5}" fill="#3aa0d8"/>`; for (let i = 0; i < 8; i++) s += `<path d="M${(i * 83) % W},${H * 0.6 + (i * 23) % (H * 0.35)} q10,-8 20,0 q10,8 20,0" stroke="#fff" stroke-width="3" fill="none"/>`; s += `<path d="M${W * 0.4},${H * 0.55} L${W * 0.7},${H * 0.55} L${W * 0.65},${H * 0.65} L${W * 0.45},${H * 0.65}Z" fill="#8a5a2a"/><path d="M${W * 0.55},${H * 0.55} L${W * 0.55},${H * 0.25} L${W * 0.68},${H * 0.5}Z" fill="#fff"/>`; return s; },
  };
  // 한 칸 그리기: cast = [[code, emo], ...], focus = 주인공급 크게 그릴 인물
  function panel(W, H, bg, cast, mode) {
    let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">`;
    s += (BG[bg] || BG.hall)(W, H);
    const n = cast.length;
    if (mode === 'face' && n) { const sc = W / 170; s += person(cast[0][0], cast[0][1], W / 2, H / 2 + 150 * sc, sc, false); }
    else if (mode === 'close' && n) { // 한 명 크게
      const [code, emo] = cast[0];
      s += person(code, emo, W / 2, H + 95, Math.min(W / 230, H / 230) * 1.0, false);
      if (cast[1]) s += person(cast[1][0], cast[1][1], W * 0.9, H + 10, Math.min(W, H) / 520, true);
    } else if (n) {
      const sc = Math.min(H / 300, (W / n) / 190) * (n > 2 ? 0.95 : 1.05);
      cast.forEach(([code, emo], i) => {
        const x = W * (i + 0.5) / n;
        s += person(code, emo, x, H + 6, sc, i >= n / 2 && n > 1);
      });
    }
    return s + '</svg>';
  }
  window.ART = { C, panel, person };
})();
