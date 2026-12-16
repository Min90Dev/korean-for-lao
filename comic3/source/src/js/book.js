// 책 묶기: story/*.js 가 CH()로 장을, END()로 결말을 넣는다.
// 말빛 마법소녀: 루트 4개(마루 M, 이슬 L, 별하 S, 다온 D) + 왕자 한결 W의 마음. 마법 주문 쪽(sp)은 성공/실패로 갈린다.
(function () {
  const B = window.BOOK = { pages: {}, seq: {}, chap: {}, chName: {}, chNum: {}, chStart: {}, chOrder: [], start: null, routeStart: {}, endList: [], endGroups: [], routeEnd: {}, hiW: {}, hiC: {},
    LI: ['M', 'L', 'S', 'D'], HEARTS: ['W', 'M', 'L', 'S', 'D'], FLAGS: ['mong', 'demon'] };
  // CH(장 키, [번호 ko,lo,th], [제목 ko,lo,th], 페이지들)
  window.CH = function (key, num, name, pages) {
    B.chName[key] = name; B.chNum[key] = num;
    // 앞 장의 마지막 쪽을 이 장 첫 쪽으로 잇는다 (루트 시작 장, 8장 뒤는 잇지 않음)
    if (B._last && !('n' in B.pages[B._last]) && !B.pages[B._last].sp && !/^[MLSD]5$/.test(key) && !/8$/.test(B._lastKey)) B.seq[B._last] = pages[0].id;
    B._last = pages[pages.length - 1].id; B._lastKey = key;
    pages.forEach((p, i) => {
      if (B.pages[p.id]) throw new Error('dup ' + p.id);
      B.pages[p.id] = p; B.chap[p.id] = key;
      if (i < pages.length - 1 && !('n' in p)) B.seq[p.id] = pages[i + 1].id;
    });
    B.chStart[pages[0].id] = 1; B.chOrder.push(pages[0].id);
    if (!B.start) B.start = pages[0].id;
    const m = key.match(/^([MLSD])5$/); if (m) B.routeStart[m[1]] = pages[0].id;
  };
  // END(무리 이름, 결말들) — 결말 페이지: {id, title:[..], hint:[..], bg, cast, p:[...]}
  window.END = function (gname, ends) {
    const g = { name: gname, ids: [] };
    ends.forEach(p => {
      p.end = 1; B.pages[p.id] = p; B.chap[p.id] = 'E'; B.chStart[p.id] = 1;
      B.endList.push(p.id); g.ids.push(p.id);
    });
    B.chName.E = ['엔딩', 'ຈຸດຈົບ', 'ฉากจบ'];
    B.endGroups.push(g);
  };
  // 결말 고르기
  B.resolve = function (st, r) {
    const R = st.route, a = st.aff;
    const pct = st.tot ? st.ok / st.tot : 0;            // 뜻 맞추기 첫 시도 정답률
    const spr = st.spTot ? st.spOk / st.spTot : 0;      // 주문 성공률
    const hi = a.W >= B.hiW[R];                         // 왕자 한결의 마음
    const comp = a[R] >= B.hiC[R];                      // 함께 간 동료의 마음
    const others = B.LI.filter(k => k !== R);
    if (r('dream') < 0.03) return 'E_X6';                                                            // 몽글이의 꿈?
    if (hi && comp && others.every(k => a[k] >= B.hiCommon) && r('team') < 0.6) return 'E_X1';      // 모두의 고백, 말빛 원정대
    if (!hi && spr >= 0.9 && st.fin === 'r' && r('arch') < 0.7) return 'E_X5';                       // 전설의 대마법사
    if (!hi && st.fl.demon >= 12 && r('demon') < 0.7) return 'E_X4';                                  // 마왕의 말동무
    if (!hi && st.fin === 'l' && st.fl.mong >= 16 && r('mong') < 0.7) return 'E_X3';                 // 몽글이 빵집
    if (!hi && st.fin === 'r' && spr < 0.5 && r('home') < 0.6) return 'E_X2';                        // 고향으로
    // 진 엔딩: 왕자의 마음 높음 + 한국어로 고백 + 주문 성공 75% + 이해도 70% + A 분기
    if (hi && st.fin === 'k' && spr >= 0.75 && pct >= 0.7 && st.br === 'A') return 'E_' + R + '1';
    // 동료와 이어지는 결말 (왕자의 마음은 낮고 동료의 마음은 높음)
    if (!hi && comp && st.fin !== 'r' && r('comp') < 0.8) return 'E_' + R + '10';
    const key = `${st.br || 'A'},${st.fin || 'k'},${hi ? 'hi' : 'lo'}`;
    const list = B.routeEnd[key];
    const pick = list[Math.floor(r('end' + key) * list.length) % list.length];
    return 'E_' + R + pick;
  };
  // 루트 결말 표 (번호는 루트마다 같은 틀, 내용은 루트별). 10번은 동료와 이어지는 결말.
  B.routeEnd = {
    'A,k,hi': [1, 2], 'A,l,hi': [3, 2], 'A,r,hi': [4], 'A,k,lo': [5], 'A,l,lo': [6], 'A,r,lo': [7],
    'B,k,hi': [8, 2], 'B,l,hi': [9, 3], 'B,r,hi': [4, 8], 'B,k,lo': [5, 11], 'B,l,lo': [11, 6], 'B,r,lo': [7, 11],
  };
})();
