# Writes a binary AndroidManifest.xml and a minimal resources.arsc (one icon), without aapt.
import struct, sys

ANDROID_NS = 'http://schemas.android.com/apk/res/android'
ATTR = {  # ids read from android.R$attr in the API jar
    'theme': 0x01010000, 'label': 0x01010001, 'icon': 0x01010002, 'name': 0x01010003,
    'exported': 0x01010010, 'configChanges': 0x0101001f, 'minSdkVersion': 0x0101020c,
    'versionCode': 0x0101021b, 'versionName': 0x0101021c, 'windowSoftInputMode': 0x0101022b,
    'targetSdkVersion': 0x01010270, 'allowBackup': 0x01010280, 'hardwareAccelerated': 0x010102d3,
    'resource': 16842789, 'textSize': 16842901, 'textStyle': 16842903, 'textColor': 16842904, 'ellipsize': 16842923,
    'gravity': 16842927, 'orientation': 16842948, 'id': 16842960, 'background': 16842964, 'padding': 16842965,
    'paddingLeft': 16842966, 'paddingTop': 16842967, 'paddingRight': 16842968, 'paddingBottom': 16842969,
    'layout_width': 16842996, 'layout_height': 16842997, 'layout_margin': 16842998, 'layout_marginTop': 16843000,
    'layout_marginLeft': 16842999, 'layout_marginRight': 16843001, 'layout_marginBottom': 16843002,
    'minWidth': 16843071, 'minHeight': 16843072, 'maxLines': 16843091, 'includeFontPadding': 16843103,
    'layout_weight': 16843137, 'shape': 16843162, 'color': 16843173, 'radius': 16843176,
    'updatePeriodMillis': 16843344, 'initialLayout': 16843345, 'resizeMode': 16843619,
    'minResizeWidth': 16843669, 'minResizeHeight': 16843670,
}
T_REF, T_STR, T_FLOAT, T_DEC, T_HEX, T_BOOL = 0x01, 0x03, 0x04, 0x10, 0x11, 0x12
T_DIM, T_COLOR = 0x05, 0x1c
def dp(n): return (T_DIM, (n << 8) | 1)
def sp(n): return (T_DIM, (n << 8) | 2)
def col(x): return (T_COLOR, x)
MATCH, WRAP = (T_DEC, -1), (T_DEC, -2)

def pad4(b): return b + b'\0' * ((4 - len(b) % 4) % 4)

def strpool(strings, utf8=True):
    data, offs = b'', []
    for s in strings:
        offs.append(len(data))
        if utf8:
            e = s.encode('utf-8'); n = len(s)
            def ln(x): return bytes([x]) if x < 0x80 else bytes([0x80 | (x >> 8), x & 0xff])
            data += ln(n) + ln(len(e)) + e + b'\0'
        else:
            u = s.encode('utf-16-le'); n = len(u) // 2
            assert n < 0x8000
            data += struct.pack('<H', n) + u + b'\0\0'
    data = pad4(data)
    hdr = 28
    start = hdr + 4 * len(strings)
    body = b''.join(struct.pack('<I', o) for o in offs) + data
    flags = 0x100 if utf8 else 0
    return struct.pack('<HHIIIIII', 0x0001, hdr, hdr + len(body), len(strings), 0, flags, start, 0) + body

class AXML:
    def __init__(self):
        self.attr_names = []   # android attrs, in resource-map order
        self.strings = []
        self.nodes = []
    def s(self, x):
        if x not in self.strings: self.strings.append(x)
        return x
    def build(self, tree):
        # collect android attribute names first so they lead the pool (resource map)
        def walk(n):
            tag, attrs, kids = n
            for (ns, k, v) in attrs:
                if ns == 'android' and k not in self.attr_names: self.attr_names.append(k)
            for c in kids: walk(c)
        walk(tree)
        self.attr_names.sort(key=lambda k: ATTR[k])
        self.strings = list(self.attr_names)
        for x in ['android', ANDROID_NS]: self.s(x)
        def walk2(n):
            tag, attrs, kids = n
            self.s(tag)
            for (ns, k, v) in attrs:
                self.s(k)
                if isinstance(v, str): self.s(v)
            for c in kids: walk2(c)
        walk2(tree)
        idx = {x: i for i, x in enumerate(self.strings)}
        nsi, uri = idx['android'], idx[ANDROID_NS]
        out = []
        out.append(struct.pack('<HHIIiII', 0x0100, 16, 24, 1, -1, nsi, uri))
        def node(n, line=[1]):
            tag, attrs, kids = n
            line[0] += 1
            enc = []
            def key(a):
                ns, k, v = a
                return ATTR[k] if ns == 'android' else 0x7fffffff
            for (ns, k, v) in sorted(attrs, key=key):
                nsx = uri if ns == 'android' else 0xffffffff
                if isinstance(v, str): raw, typ, data = idx[v], T_STR, idx[v]
                else:
                    typ, data = v; raw = 0xffffffff
                enc.append(struct.pack('<IIIHBBI', nsx, idx[k], raw, 8, 0, typ, data & 0xffffffff))
            body = struct.pack('<IIHHHHHH', 0xffffffff, idx[tag], 20, 20, len(enc), 0, 0, 0) + b''.join(enc)
            out.append(struct.pack('<HHIIi', 0x0102, 16, 16 + len(body), line[0], -1) + body)
            for c in kids: node(c)
            out.append(struct.pack('<HHIIiII', 0x0103, 16, 24, line[0], -1, 0xffffffff, idx[tag]))
        node(tree)
        out.append(struct.pack('<HHIIiII', 0x0101, 16, 24, 1, -1, nsi, uri))
        pool = strpool(self.strings, utf8=True)
        rmap = struct.pack('<HHI', 0x0180, 8, 8 + 4 * len(self.attr_names)) + b''.join(struct.pack('<I', ATTR[k]) for k in self.attr_names)
        body = pool + rmap + b''.join(out)
        return struct.pack('<HHI', 0x0003, 8, 8 + len(body)) + body

def arsc(pkg, typename, keyname, path):
    gpool = strpool([path], utf8=False)
    tpool = strpool([typename], utf8=False)
    kpool = strpool([keyname], utf8=False)
    spec = struct.pack('<HHIBBHI', 0x0202, 16, 16 + 4, 1, 0, 0, 1) + struct.pack('<I', 0)
    config = struct.pack('<I', 64) + b'\0' * 60
    hsz = 20 + len(config)
    entry = struct.pack('<HHI', 8, 0, 0) + struct.pack('<HBBI', 8, 0, T_STR, 0)
    tbody = config
    typ = struct.pack('<HHIBBHII', 0x0201, hsz, hsz + 4 + len(entry), 1, 0, 0, 1, hsz + 4)[:20] + config + struct.pack('<I', 0) + entry
    name = pkg.encode('utf-16-le').ljust(256, b'\0')
    phdr = 288
    tstr_off = phdr
    kstr_off = phdr + len(tpool)
    pbody = tpool + kpool + spec + typ
    package = struct.pack('<HHII', 0x0200, phdr, phdr + len(pbody), 0x7f) + name + struct.pack('<IIIII', tstr_off, 1, kstr_off, 1, 0) + pbody
    body = gpool + package
    return struct.pack('<HHII', 0x0002, 12, 12 + len(body), 1) + body

def arsc_multi(pkg, types):
    """types: [(typename, [(key, path or None)])]; path None means an id entry. Type ids start at 1."""
    paths = [p for _, es in types for _, p in es if p]
    keys = [k for _, es in types for k, _ in es]
    gpool, tpool, kpool = strpool(paths, False), strpool([t for t, _ in types], False), strpool(keys, False)
    chunks = b''
    for ti, (tname, es) in enumerate(types, 1):
        n = len(es)
        chunks += struct.pack('<HHIBBHI', 0x0202, 16, 16 + 4 * n, ti, 0, 0, n) + b'\0' * (4 * n)
        config = struct.pack('<I', 64) + b'\0' * 60
        hsz = 20 + len(config)
        offs, ent = b'', b''
        for k, p in es:
            offs += struct.pack('<I', len(ent))
            val = struct.pack('<HBBI', 8, 0, T_STR, paths.index(p)) if p else struct.pack('<HBBI', 8, 0, T_BOOL, 0)
            ent += struct.pack('<HHI', 8, 0, keys.index(k)) + val
        start = hsz + len(offs)
        chunks += struct.pack('<HHIBBHII', 0x0201, hsz, start + len(ent), ti, 0, 0, n, start) + config + offs + ent
    name = pkg.encode('utf-16-le').ljust(256, b'\0')
    phdr = 288
    pbody = tpool + kpool + chunks
    package = struct.pack('<HHII', 0x0200, phdr, phdr + len(pbody), 0x7f) + name + struct.pack('<IIIII', phdr, len(types), phdr + len(tpool), len(keys), 0) + pbody
    body = gpool + package
    return struct.pack('<HHII', 0x0002, 12, 12 + len(body), 1) + body

if __name__ == '__main__':
    outdir = sys.argv[1]
    PKG = 'net.ssumtour.comic'
    VERSION_CODE, VERSION_NAME = 1, '1.0'
    ICON = 0x7f010000
    A = lambda k, v: ('android', k, v)
    TRUE = (T_BOOL, 0xffffffff)
    tree = ('manifest', [A('versionCode', (T_DEC, VERSION_CODE)), A('versionName', VERSION_NAME), (None, 'package', PKG)], [
        ('uses-sdk', [A('minSdkVersion', (T_DEC, 24)), A('targetSdkVersion', (T_DEC, 34))], []),
        # 권한 없음 (인터넷·마이크 모두 없음). 한국어 읽어 주기 엔진만 찾는다.
        ('queries', [], [('intent', [], [('action', [A('name', 'android.intent.action.TTS_SERVICE')], [])])]),
        ('application', [A('label', '썸투어 한국어 연애만화'), A('icon', (T_REF, ICON)), A('allowBackup', TRUE),
                         A('theme', (T_REF, 0x0103012c)), A('hardwareAccelerated', TRUE)], [
            ('activity', [A('name', PKG + '.Main'), A('exported', TRUE),
                          A('configChanges', (T_HEX, 0x0fa0)), A('windowSoftInputMode', (T_HEX, 0x10))], [
                ('intent-filter', [], [
                    ('action', [A('name', 'android.intent.action.MAIN')], []),
                    ('category', [A('name', 'android.intent.category.LAUNCHER')], []),
                ]),
            ]),
        ]),
    ])
    open(outdir + '/AndroidManifest.xml', 'wb').write(AXML().build(tree))
    open(outdir + '/resources.arsc', 'wb').write(arsc_multi(PKG, [('mipmap', [('ic_launcher', 'res/mipmap/ic_launcher.png')])]))
    print('written')
