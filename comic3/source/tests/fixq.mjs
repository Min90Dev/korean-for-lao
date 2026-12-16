// validate 출력의 "quiz panel" 문제를 가장 닮은 말풍선 번호로 고친다
import fs from 'fs'; import { execSync } from 'child_process';
const out = execSync('node tests/validate.mjs', { encoding: 'utf8' });
const fixes = [];
for (const l of out.split('\n')) { const m = l.match(/^(\S+) quiz panel (\d+) (?:but best (\d+)|not speech)/); if (m) fixes.push([m[1], m[3]]); }
const files = fs.readdirSync('src/story').filter(f => f.endsWith('.js'));
for (const [id, best] of fixes) {
  if (best == null) { console.log('manual', id); continue; }
  for (const f of files) { const p = 'src/story/' + f; let s = fs.readFileSync(p, 'utf8'); const i = s.indexOf(`{ id: '${id}'`); if (i < 0) continue;
    const j = s.indexOf('q: [', i); s = s.slice(0, j) + s.slice(j).replace(/^q: \[\d+/, `q: [${best}`); fs.writeFileSync(p, s); console.log('fixed', id, best); }
}
