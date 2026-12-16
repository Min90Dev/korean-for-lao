// 한 파일로 묶기: node build/build.js <out.html> — 스크립트·글꼴을 모두 HTML 안에 넣어 인터넷 없이 동작
const fs = require('fs'), path = require('path');
const [out] = process.argv.slice(2);
const SRC = path.join(__dirname, '..', 'src');
let html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
const b64 = f => fs.readFileSync(path.join(__dirname, f)).toString('base64');
const must = (a, b) => { if (!html.includes(a)) throw new Error('missing ' + a); html = html.replace(a, () => b); };
must('/*FONT*/', `@font-face{font-family:"Noto Sans Lao Looped";font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${b64('lao.woff2')}) format("woff2");unicode-range:U+0E81-0EDF,U+200C-200D,U+25CC}` +
  `@font-face{font-family:"Noto Sans Thai";font-weight:400;font-display:swap;src:url(data:font/woff2;base64,${b64('thai.woff2')}) format("woff2");unicode-range:U+0E01-0E5B,U+200C-200D,U+25CC}`);
const story = JSON.parse(fs.readFileSync(path.join(SRC, 'story', 'order.json'), 'utf8')).map(n => 'story/' + n + '.js');
const files = ['js/i18n.js', 'js/art.js', 'js/book.js', ...story, 'js/app.js'];
const js = files.map(f => `<script>\n${fs.readFileSync(path.join(SRC, f), 'utf8').replace(/<\/script/gi, '<\\/script')}\n</script>`).join('\n');
must('<!--HEAD-->', `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:">`);
must('<!--SCRIPTS-->', js);
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, html); console.log(out, html.length);
