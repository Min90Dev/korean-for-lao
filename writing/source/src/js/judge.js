/* 손글씨 채점: 획 수, 획 순서, 방향, 모양을 기준 획과 비교한다. 모든 계산은 기기 안에서. */
(function (G) {
  const N = 24;
  const len = p => { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };
  function resample(p, n = N) {
    if (p.length < 2) return Array.from({ length: n }, () => [p[0][0], p[0][1]]);
    const L = len(p) || 1e-6, step = L / (n - 1), out = [[p[0][0], p[0][1]]];
    let acc = 0, i = 1, prev = p[0];
    while (out.length < n && i < p.length) {
      const cur = p[i], d = Math.hypot(cur[0] - prev[0], cur[1] - prev[1]);
      if (acc + d >= step && d > 0) {
        const t = (step - acc) / d, q = [prev[0] + t * (cur[0] - prev[0]), prev[1] + t * (cur[1] - prev[1])];
        out.push(q); prev = q; acc = 0;
      } else { acc += d; prev = cur; i++; }
    }
    while (out.length < n) out.push([p[p.length - 1][0], p[p.length - 1][1]]);
    return out;
  }
  const bbox = ss => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of ss) for (const [x, y] of s) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
  // 사용자 글씨를 기준 글자 크기·위치에 맞춘다 (모양만 보려고)
  function align(user, ref) {
    const [a, b, c, d] = bbox(user), [e, f, g, h] = bbox(ref);
    const su = Math.max(c - a, d - b, 1), sr = Math.max(g - e, h - f, 1);
    const k = Math.min(2.5, Math.max(0.4, sr / su));
    const ux = (a + c) / 2, uy = (b + d) / 2, rx = (e + g) / 2, ry = (f + h) / 2;
    return user.map(s => s.map(([x, y]) => [rx + (x - ux) * k, ry + (y - uy) * k]));
  }
  const mean = (A, B) => { let s = 0; for (let i = 0; i < A.length; i++) s += Math.hypot(A[i][0] - B[i][0], A[i][1] - B[i][1]); return s / A.length; };
  const closed = p => { const L = len(p); return L > 60 && Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < L * 0.15; };
  const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; s += x1 * y2 - x2 * y1; } return s / 2; };
  // 한 획 비교: {cost, rev(방향 반대)}
  function compare(u, r) {
    const U = resample(u), R = resample(r);
    if (closed(r)) {
      // 동그라미: 시작점은 너그럽게, 방향은 넓이 부호로 본다
      const Uo = U.slice(0, -1), Ro = R.slice(0, -1); let best = 1e9;
      for (const A of [Uo, Uo.slice().reverse()]) for (let s = 0; s < A.length; s++) { const B = A.slice(s).concat(A.slice(0, s)); best = Math.min(best, mean(B, Ro)); }
      return { cost: best, rev: Math.sign(area(U)) !== Math.sign(area(R)) && Math.abs(area(U)) > 80 };
    }
    const f = mean(U, R), b = mean(U.slice().reverse(), R);
    const short = len(r) < 18; // 아주 짧은 점·획은 방향을 엄하게 보지 않는다
    return { cost: Math.min(f, b), rev: !short && b + 2 < f };
  }
  // 헝가리안 알고리즘 (정사각 비용 행렬, 최소 합)
  function hungarian(a) {
    const n = a.length, INF = 1e18, u = new Array(n + 1).fill(0), v = new Array(n + 1).fill(0), p = new Array(n + 1).fill(0), way = new Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      p[0] = i; let j0 = 0; const minv = new Array(n + 1).fill(INF), used = new Array(n + 1).fill(false);
      do {
        used[j0] = true; const i0 = p[j0]; let delta = INF, j1 = 0;
        for (let j = 1; j <= n; j++) if (!used[j]) {
          const cur = a[i0 - 1][j - 1] - u[i0] - v[j];
          if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
          if (minv[j] < delta) { delta = minv[j]; j1 = j; }
        }
        for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
        j0 = j1;
      } while (p[j0] !== 0);
      do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
    }
    const ans = new Array(n); for (let j = 1; j <= n; j++) ans[p[j] - 1] = j - 1; return ans; // ans[row] = col
  }
  const shapeScore = cost => Math.max(0, Math.min(1, 1 - Math.max(0, cost - 5) / 22));
  const clean = strokes => strokes.filter(s => s.length > 1 && len(s) > 2.5);

  /* 전체 글자 채점. user: 획 배열(0~100 좌표), ref: 획 배열.
     mode 'test'면 순서·방향 감점을 줄인다. 반환: score(0~100), ok(통과), per(기준 획별), extra, issues */
  function grade(userRaw, ref, mode = 'practice') {
    const user = clean(userRaw);
    const res = { score: 0, ok: false, per: [], extra: [], issues: [], userCount: user.length, refCount: ref.length };
    if (!user.length) { res.issues.push({ k: 'empty' }); return res; }
    const U = align(user, ref);
    const n = Math.max(U.length, ref.length), BIG = 200;
    const cmp = U.map(u => ref.map(r => compare(u, r)));
    const M = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i < U.length && j < ref.length ? cmp[i][j].cost + 3 * Math.abs(i / Math.max(1, U.length - 1) - j / Math.max(1, ref.length - 1)) : BIG));
    const as = hungarian(M);
    const userOf = new Array(ref.length).fill(-1);
    as.forEach((j, i) => { if (i < U.length && j < ref.length) userOf[j] = i; });
    U.forEach((_, i) => { if (!(as[i] < ref.length)) res.extra.push(i); });
    let sum = 0, rev = 0, bad = 0;
    for (let j = 0; j < ref.length; j++) {
      const i = userOf[j];
      if (i < 0) { res.per.push({ j, i: -1, s: 0, miss: true }); bad++; continue; }
      const c = cmp[i][j], s = shapeScore(c.cost);
      res.per.push({ j, i, s, rev: c.rev, cost: c.cost });
      sum += s; if (c.rev) rev++; if (s < 0.35) bad++;
    }
    // 자리 관계: 기준에서 뚜렷이 오른쪽/아래에 있는 획은 사용자 글씨에서도 그래야 한다 (가↔거, 고↔구)
    const cen = p => { let x = 0, y = 0; const R = resample(p, 12); for (const q of R) { x += q[0]; y += q[1]; } return [x / 12, y / 12]; };
    const mp = res.per.filter(x => x.i >= 0 && x.s >= 0.35);
    const rc = ref.map(cen), uc = U.map(cen);
    for (let a = 0; a < mp.length; a++) for (let b = a + 1; b < mp.length; b++) {
      const A = mp[a], B = mp[b];
      for (const ax of [0, 1]) {
        const rd = rc[B.j][ax] - rc[A.j][ax], ud = uc[B.i][ax] - uc[A.i][ax];
        if (Math.abs(rd) >= 6 && ud * rd < 0 && Math.abs(ud) >= Math.max(3, 0.35 * Math.abs(rd))) { A.pos = B.pos = true; }
      }
    }
    for (const p of res.per) if (p.pos) bad++;
    // 순서: 사용자가 쓴 차례대로 기준 획 번호가 올라가야 한다
    const seq = res.per.filter(x => x.i >= 0).sort((a, b) => a.i - b.i).map(x => x.j);
    let order = 0; seq.forEach((j, k) => { const before = seq.slice(0, k).filter(x => x > j).length; if (before) { order++; const p = res.per.find(x => x.j === j); p.order = true; } });
    const t = mode === 'test';
    let score = sum / ref.length - res.extra.length * 0.1 - rev * (t ? 0.02 : 0.05) - order * (t ? 0.02 : 0.05);
    score = Math.max(0, Math.round(score * 100));
    if (bad || res.extra.length) score = Math.min(score, 49);
    if (!t && (rev || order)) score = Math.min(score, 74); // 연습에서는 방향·순서가 틀리면 별 하나까지
    res.score = score; res.ok = score >= 55;
    if (user.length !== ref.length) res.issues.push({ k: 'count', want: ref.length, got: user.length });
    for (const p of res.per) {
      if (p.miss) res.issues.push({ k: 'miss', n: p.j + 1 });
      else if (p.s < 0.35) res.issues.push({ k: 'shape', n: p.j + 1 });
      else if (p.pos) res.issues.push({ k: 'pos', n: p.j + 1 });
      else {
        if (p.rev) res.issues.push({ k: 'dir', n: p.j + 1 });
        if (p.order) res.issues.push({ k: 'order', n: p.j + 1, at: p.i + 1 });
        if (p.s < 0.6) res.issues.push({ k: 'neat', n: p.j + 1 });
      }
    }
    res.aligned = U;
    return res;
  }
  /* 따라 쓰기: 방금 쓴 한 획이 다음 차례 획(want)과 맞는지. 위치도 본다(정렬하지 않음). */
  function traceCheck(stroke, ref, want) {
    if (stroke.length < 2 || len(stroke) < 2.5) return { k: 'tiny' };
    const c = compare(stroke, ref[want]);
    if (c.cost <= 14 && !c.rev) return { k: 'ok', s: shapeScore(c.cost * 0.7) };
    if (c.cost <= 14 && c.rev) return { k: 'dir' };
    for (let j = 0; j < ref.length; j++) if (j !== want) { const d = compare(stroke, ref[j]); if (d.cost <= 12) return { k: 'order', n: j + 1 }; }
    return { k: 'off' };
  }
  const stars = s => s >= 90 ? 3 : s >= 75 ? 2 : s >= 55 ? 1 : 0;
  G.JD = { grade, traceCheck, stars, resample, compare, len };
})(typeof window !== 'undefined' ? window : globalThis);
