#!/bin/bash
# 썸투어 APK 만들기 (안드로이드 SDK·Gradle 없이). vocal-game의 방식을 그대로 따른다.
# 도구(TOOLS 폴더, 기본 /home/user/tools): android.jar = com.google.android:android:4.1.1.4, dx.jar = com.jakewharton.android.repackaged:dalvik-dx:16.0.1, apksig.jar = com.android.tools.build:apksig:2.3.0 (모두 Maven Central)
# 서명 키: keys/key.p12 (별칭 ssumtour, 비밀번호 keys/KEY_PASS.txt). 같은 키로 서명해야 설치된 앱이 업데이트된다. 키는 어디에도 올리지 않는다.
# 새 버전은 axml.py의 VERSION_CODE를 올린다.
set -e; cd "$(dirname "$0")"
T=${TOOLS:-/home/user/tools}
mkdir -p assets && node ../build.js assets/index.html >/dev/null
rm -rf classes dexin && mkdir classes dexin
javac --release 8 -nowarn -cp $T/android.jar -d classes $(find src -name '*.java')
cp -r classes/net dexin/
java -cp $T/dx.jar com.android.dx.command.Main --dex --min-sdk-version=24 --output=classes.dex dexin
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
javac -nowarn -cp $T/apksig.jar -d . Sign.java
J="--add-exports java.base/sun.security.x509=ALL-UNNAMED --add-exports java.base/sun.security.pkcs=ALL-UNNAMED --add-exports java.base/sun.security.util=ALL-UNNAMED"
OUT=../../dist/ssumtour.apk; mkdir -p ../../dist; rm -f $OUT
java $J -cp $T/apksig.jar:. Sign sign keys/key.p12 "$(cat keys/KEY_PASS.txt)" unsigned.apk $OUT && java $J -cp $T/apksig.jar:. Sign verify $OUT
rm -rf classes dexin unsigned.apk *.class
ls -la $OUT
