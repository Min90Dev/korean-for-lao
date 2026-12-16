require('./src/js/strokes.js'); require('./src/js/judge.js');
let seed = 1055; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// 사람 글씨 흉내: 크기·위치 변화 + 손떨림 + 점 간격
function human(ref, {scale=1, dx=0, dy=0, jit=2.5, warp=3} = {}) {
  return ref.map(s => { const ox = (rnd()-.5)*warp*2, oy = (rnd()-.5)*warp*2;
    const R = JD.resample(s, 30);
    return R.map(([x,y]) => [50+(x-50)*scale+dx+ox+(rnd()-.5)*jit, 50+(y-50)*scale+dy+oy+(rnd()-.5)*jit]); });
}
const chars = [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㄲㄸㅃㅆㅉㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅒㅔㅖㅘㅙㅚㅝㅞㅟㅢ가나다라고구기의과워한국말닭값꽃밖있삶읽쌍흙빵'];
let fails = [], scores = [];
for (const ch of chars) {
  const ref = HW.strokes(ch).map(s=>s.p);
  for (let k=0;k<6;k++){ const u = human(ref,{scale:.6+rnd()*.6, dx:(rnd()-.5)*20, dy:(rnd()-.5)*20});
    const g = JD.grade(u, ref); scores.push(g.score); if (!g.ok || g.issues.some(i=>i.k!=='neat')) fails.push(ch+' '+g.score+' '+JSON.stringify(g.issues)); }
  // 역방향, 순서 바꾸기
  if (ref.length>=2) { const u = human(ref); const sw = [u[1],u[0],...u.slice(2)]; const g = JD.grade(sw, ref); if (!g.issues.some(i=>i.k==='order')) fails.push(ch+' order not caught'); }
  const longest = ref.reduce((b,s,i)=>JD.len(s)>JD.len(ref[b])?i:b,0);
  { const u = human(ref); u[longest] = u[longest].slice().reverse(); const g = JD.grade(u, ref); if (!g.issues.some(i=>i.k==='dir')) fails.push(ch+' dir not caught '+JSON.stringify(g.issues)); }
}
console.log('good-writing min', Math.min(...scores), 'avg', (scores.reduce((a,b)=>a+b)/scores.length).toFixed(1));
console.log('fails', fails.length); fails.slice(0,30).forEach(f=>console.log(' ',f));
// 다른 글자를 쓰면 떨어져야 한다
const wrong = [['가','거'],['고','구'],['나','너'],['ㅏ','ㅓ'],['ㄱ','ㄴ'],['ㅗ','ㅜ'],['한','할'],['말','발'],['ㄷ','ㅌ'],['ㅂ','ㅁ'],['기','지'],['ㅅ','ㅈ'],['의','외'],['꽃','꼿'],['ㅐ','ㅔ'],['ㅑ','ㅕ']];
let wf=0; for (const [t,w] of wrong){ const g = JD.grade(human(HW.strokes(w).map(s=>s.p)), HW.strokes(t).map(s=>s.p),'test'); if (g.ok){wf++; console.log('wrong passed', t, w, g.score);} }
console.log('wrong-letter passes', wf, '/', wrong.length);
// 따라 쓰기
let tf=0; for (const ch of chars){ const ref=HW.strokes(ch).map(s=>s.p); const u=human(ref,{jit:2,warp:2}); u.forEach((s,i)=>{const r=JD.traceCheck(s,ref,i); if(r.k!=='ok'){tf++; if(tf<10)console.log('trace',ch,i,r);} }); }
console.log('trace fails', tf);
