// 한 파일로 묶기. node build.js <out> [html|pwa|apk]
//  html: index.html 하나 (오프라인)  pwa: out 폴더에 index.html+manifest+sw+icons  apk: out 파일 하나
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [out, mode = 'html'] = process.argv.slice(2);
const SRC = path.join(__dirname, '..', 'src');
let html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
const font = fs.readFileSync(path.join(__dirname, 'lao.woff2')).toString('base64');
const must = (a, b) => { if (!html.includes(a)) throw new Error('missing ' + a); html = html.replace(a, () => b); };
must('/*FONT*/', `@font-face{font-family:"Noto Sans Lao Looped";font-style:normal;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${font}) format("woff2");unicode-range:U+0E81-0EDF,U+200C-200D,U+25CC}`);
const js = ['ko', 'strokes', 'judge', 'art', 'data', 'app'].map(n => `<script>\n${fs.readFileSync(path.join(SRC, 'js', n + '.js'), 'utf8').replace(/<\/script/gi, '<\\/script')}\n</script>`).join('\n');
let head = '';
if (mode === 'pwa') head = `<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="icons/favicon-32.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="ຂຽນຮັນກຶນ">
<meta name="description" content="Hangul writing and pronunciation practice for Lao speakers, offline. ຝຶກຂຽນ ແລະ ອອກສຽງຮັນກຶນ ສຳລັບຄົນລາວ.">`;
must('<!--HEAD-->', head);
let tail = js;
if (mode === 'pwa') tail += `\n<script>
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
</script>`;
must('<!--SCRIPTS-->', tail);
if (mode === 'pwa') {
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'index.html'), html);
  const ver = crypto.createHash('sha256').update(html).digest('hex').slice(0, 10);
  fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({
    name: 'ຂຽນ ແລະ ອອກສຽງ ຮັນກຶນ · Hangul writing for Lao speakers', short_name: 'ຂຽນຮັນກຶນ', lang: 'lo',
    start_url: './', scope: './', display: 'standalone', orientation: 'any', background_color: '#f4f6fb', theme_color: '#2459d8',
    icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }]
  }, null, 1));
  fs.writeFileSync(path.join(out, 'sw.js'), `// 앱 파일을 기기에 보관해서 인터넷 없이 열리게 한다. 새 버전이면 캐시 이름이 바뀐다.
const CACHE = 'hw4lao-${ver}';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hw4lao-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).catch(() => e.request.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
`);
  const ic = path.join(out, 'icons'); fs.mkdirSync(ic, { recursive: true });
  for (const f of ['icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon-32.png']) fs.copyFileSync(path.join(__dirname, 'icons', f), path.join(ic, f));
  console.log('pwa', out, html.length, ver);
} else { fs.writeFileSync(out, html); console.log(mode, out, html.length); }
