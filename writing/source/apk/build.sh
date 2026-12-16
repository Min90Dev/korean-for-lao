#!/bin/bash
# APK 다시 만들기. tools/: android.jar(com.google.android:android:4.1.1.4), dx.jar(com.jakewharton.android.repackaged:dalvik-dx:16.0.1), apksig.jar(com.android.tools.build:apksig).
# 새로 낼 때마다 axml.py의 VERSION_CODE를 올린다. key.p12는 같은 것을 써야 설치된 앱이 업데이트된다 (저장소에 올리지 않는다). 비밀번호는 KEY_PASS 환경변수로 넘긴다.
set -e; cd "$(dirname "$0")"
node ../build/build.js assets/index.html apk
rm -rf classes dexin && mkdir classes dexin
javac --release 8 -nowarn -cp tools/android.jar -d classes $(find src -name '*.java')
cp -r classes/net dexin/
java -cp tools/dx.jar com.android.dx.command.Main --dex --min-sdk-version=24 --output=classes.dex dexin
rm -rf gen && mkdir gen && python3 axml.py gen
python3 - <<'PY'
import zipfile
files = [('AndroidManifest.xml', 'gen/AndroidManifest.xml', False), ('resources.arsc', 'gen/resources.arsc', True), ('classes.dex', 'classes.dex', False),
         ('res/mipmap/ic_launcher.png', 'res/mipmap/ic_launcher.png', True), ('assets/index.html', 'assets/index.html', False)]
with open('unsigned.apk', 'wb') as fp:
    z = zipfile.ZipFile(fp, 'w')
    for name, path, stored in files:
        zi = zipfile.ZipInfo(name, date_time=(2026, 12, 16, 0, 0, 0)); zi.create_system = 0
        if stored:
            zi.compress_type = zipfile.ZIP_STORED; off = fp.tell() + 30 + len(name.encode()); zi.extra = b'\0' * ((4 - off % 4) % 4)
        else: zi.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(zi, open(path, 'rb').read())
    z.close()
print('packed')
PY
javac -nowarn -cp tools/apksig.jar Sign.java
J="--add-exports java.base/sun.security.x509=ALL-UNNAMED --add-exports java.base/sun.security.pkcs=ALL-UNNAMED --add-exports java.base/sun.security.util=ALL-UNNAMED"
rm -f hangul-writing.apk && java $J -cp tools/apksig.jar:. Sign sign "${KEY_FILE:-key.p12}" "${KEY_PASS:?set KEY_PASS to the keystore password}" unsigned.apk hangul-writing.apk && java $J -cp tools/apksig.jar:. Sign verify hangul-writing.apk
