// 책 묶기: story/*.js 가 CH()로 장을, END()로 결말을 넣는다. 마지막에 BOOK.finish().
(function () {
  const B = window.BOOK = { pages: {}, seq: {}, chap: {}, chName: {}, chNum: {}, chStart: {}, chOrder: [], start: null, routeStart: {}, endList: [], endGroups: [], routeEnd: {}, hi: {} };
  // CH(장 키, [번호 ko,lo,th], [제목 ko,lo,th], 페이지들)
  window.CH = function (key, num, name, pages) {
    B.chName[key] = name; B.chNum[key] = num;
    // 앞 장의 마지막 쪽을 이 장 첫 쪽으로 잇는다 (루트 시작 장, 8장 뒤는 잇지 않음)
    if (B._last && !('n' in B.pages[B._last]) && !/^[HSGR]5$/.test(key) && !/8$/.test(B._lastKey)) B.seq[B._last] = pages[0].id;
    B._last = pages[pages.length - 1].id; B._lastKey = key;
    pages.forEach((p, i) => {
      if (B.pages[p.id]) throw new Error('dup ' + p.id);
      B.pages[p.id] = p; B.chap[p.id] = key;
      if (i < pages.length - 1 && !('n' in p)) B.seq[p.id] = pages[i + 1].id;
    });
    B.chStart[pages[0].id] = 1; B.chOrder.push(pages[0].id);
    if (!B.start) B.start = pages[0].id;
    const m = key.match(/^([HSGR])5$/); if (m) B.routeStart[m[1]] = pages[0].id;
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
    const LI = ['H', 'S', 'G', 'R'], R = st.route, a = st.aff;
    const pct = st.tot ? st.ok / st.tot : 0;
    const hi = a[R] >= B.hi[R];
    const others = LI.filter(k => k !== R);
    // 특별 결말
    if (r('dream') < 0.03) return 'E_X6';                                                  // 모든 게 꿈? (별님)
    if (hi && others.every(k => a[k] >= B.hiCommon) && r('harem') < 0.6) return 'E_X1';     // 네 명 모두 고백: 다섯 번째 멤버
    if (!hi && st.fin === 'r' && st.fl.rival >= 5 && r('rival') < 0.7) return 'E_X5';      // 라이벌 솔로 가수 레온
    if (!hi && pct >= 0.9 && st.fl.sora >= 10 && r('sora') < 0.7) return 'E_X3';           // 소라와 통역사 데뷔
    if (!hi && st.fin === 'l' && st.fl.food >= 9 && r('food') < 0.7) return 'E_X4';       // 호떡 트럭
    if (!hi && st.fin === 'r' && pct < 0.6 && r('home') < 0.6) return 'E_X2';             // 고향으로
    // 진 엔딩: 호감 높음 + 한국어로 고백 + 이해도 80% 이상
    if (hi && st.fin === 'k' && pct >= 0.8 && st.br === 'A') return 'E_' + R + '1';
    const key = `${st.br || 'A'},${st.fin || 'k'},${hi ? 'hi' : 'lo'}`;
    const list = B.routeEnd[key];
    const pick = list[Math.floor(r('end' + key) * list.length) % list.length];
    return 'E_' + R + pick;
  };
  // 루트 결말 표 (번호는 루트마다 같은 틀, 내용은 루트별)
  B.routeEnd = {
    'A,k,hi': [1, 2], 'A,l,hi': [3, 2], 'A,r,hi': [4], 'A,k,lo': [5], 'A,l,lo': [6], 'A,r,lo': [7],
    'B,k,hi': [8, 2], 'B,l,hi': [9, 3], 'B,r,hi': [4, 10], 'B,k,lo': [10, 5], 'B,l,lo': [11, 6], 'B,r,lo': [7, 11],
  };
})();
