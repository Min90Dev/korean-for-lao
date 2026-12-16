# ຂຽນ ແລະ ອອກສຽງ ຮັນກຶນ · Hangul writing & pronunciation for Lao speakers

**ພາສາລາວ** · [English](#english)

**ເປີດແອັບ / Open the app:** https://min90dev.github.io/korean-for-lao/writing/
**Android APK:** [hangul-writing.apk](hangul-writing.apk)

ແອັບຝຶກຂຽນຕົວອັກສອນເກົາຫຼີ (ຮັນກຶນ) ດ້ວຍນິ້ວ ຫຼື ປາກກາ ໃສ່ໜ້າຈໍ, ຮຽນຕົວສະກົດ (받침) ແລະ ຝຶກອອກສຽງ ພ້ອມຮູບປາກ ແລະ ຮູບລີ້ນ. ຄຳອະທິບາຍເປັນພາສາລາວ ແລະ ອັງກິດ. ໃຊ້ໄດ້ໂດຍບໍ່ຕ້ອງມີອິນເຕີເນັດ.

## ມີຫຍັງແດ່
- **ຂຽນ**: ເບິ່ງລຳດັບຂີດ → ຂຽນຕາມຮອຍ → ຂຽນເອງ. ແອັບກວດຮູບ, ລຳດັບ ແລະ ທິດທາງຂອງແຕ່ລະຂີດ ແລ້ວໃຫ້ຄະແນນ ແລະ ດາວ.
- **ຕົວສະກົດ**: 7 ສຽງທ້າຍ, ຕົວສະກົດຄູ່, ການຕໍ່ສຽງ ແລະ ກົດການປ່ຽນສຽງ.
- **ອອກສຽງ**: ຈັດກຸ່ມຕາມບ່ອນອອກສຽງ (ສົບ, ປາຍລີ້ນ, ໂຄນລີ້ນ…), ສຽງທຳມະດາ/ແຂງ/ລົມແຮງ, ສະຫຼະ ພ້ອມຮູບປາກ ແລະ ຮູບລີ້ນ.
- **ທົດສອບ**: ຂຽນ, ອ່ານ ແລະ ຟັງ. ຜ່ານເມື່ອໄດ້ 85% ຂຶ້ນໄປ.
- XP, ມື້ຕິດຕໍ່ກັນ ແລະ ເປົ້າໝາຍປະຈຳວັນ. ຄວາມຄືບໜ້າເກັບໄວ້ໃນເຄື່ອງ, ສຳຮອງ ແລະ ກູ້ຄືນເປັນໄຟລ໌ໄດ້.
- ແທັບເລັດແນວນອນ: ແບ່ງຊ້າຍ-ຂວາ. ໂທລະສັບແນວຕັ້ງ: ແບ່ງເທິງ-ລຸ່ມ. ລາກເສັ້ນກາງເພື່ອປັບຂະໜາດ.

## ຕິດຕັ້ງ
- **Android**: ດາວໂຫຼດ `hangul-writing.apk` ແລ້ວເປີດ. ຖ້າເຄື່ອງຖາມ, ອະນຸຍາດໃຫ້ຕິດຕັ້ງແອັບຈາກແຫຼ່ງນີ້. (Android 7 ຂຶ້ນໄປ)
- **iPhone / iPad**: ເປີດໜ້າເວັບຂອງແອັບໃນ Safari → ປຸ່ມແບ່ງປັນ → "ເພີ່ມໃສ່ໜ້າຫຼັກ" (Add to Home Screen). ເປີດຄັ້ງທຳອິດຕອນມີອິນເຕີເນັດ, ຫຼັງຈາກນັ້ນໃຊ້ໄດ້ໂດຍບໍ່ມີອິນເຕີເນັດ.
- ສຽງພາສາເກົາຫຼີໃຊ້ສຽງອ່ານຂອງເຄື່ອງ. ຖ້າເຄື່ອງບໍ່ມີສຽງເກົາຫຼີ, ແອັບຈະສະແດງຕົວອັກສອນລາວ ແລະ ອັງກິດແທນ.

---

<a id="english"></a>
## English

An offline app for practising Korean handwriting on screen with a finger or stylus, studying final consonants (batchim) and practising pronunciation with mouth and tongue diagrams. Explanations are in Lao and English.

### Features
- **Writing**: watch the stroke order, trace, then write on your own. Each stroke is checked for shape, order and direction, with a score and stars.
- **Batchim**: the 7 final sounds, double finals, linking and sound-change rules.
- **Pronunciation**: groups by place of articulation, plain/tense/aspirated consonants, vowels with mouth and tongue diagrams.
- **Tests**: writing, reading and listening. Pass mark 85%.
- XP, streak and a daily goal. Progress stays on the device and can be backed up to a file and restored.
- Landscape tablet: left/right split. Portrait phone: top/bottom split. Drag the divider to resize.

### Install
- **Android**: download `hangul-writing.apk` and open it. Allow installing from this source if asked. Android 7 or newer. The app asks for no permissions and never uses the internet.
- **iPhone / iPad**: open the web app in Safari, tap Share, then **Add to Home Screen**. Open it once while online; after that it works offline.
- Korean audio uses the device's own text-to-speech voice. Without a Korean voice, Lao and English spellings are shown instead.

### Files
- `index.html`, `manifest.webmanifest`, `sw.js`, `icons/`: the web app (PWA).
- `hangul-writing.apk`: the Android app.
- `source/`: the source. `node source/build/build.js <out> html|pwa|apk` builds each version; `source/apk/build.sh` builds the APK (the signing key is not included).

### Notes
- The Lao text has not yet been reviewed by a native Lao speaker. Corrections are welcome.
- Lao font: Noto Sans Lao Looped, SIL Open Font License 1.1 ([../licenses/NotoSansLao-OFL.txt](../licenses/NotoSansLao-OFL.txt)).
