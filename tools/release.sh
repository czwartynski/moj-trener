#!/usr/bin/env bash
# Wydanie "Mój Trener": wersja -> lista precache w sw.js -> dist/pwa -> podpisany dist/moj-trener.apk
#   tools/release.sh                          zbuduj bieżącą wersję z version.json
#   tools/release.sh patch|minor|major        podbij wersję i code o 1
#   tools/release.sh 1.2.0                    ustaw wersję (code +1)
#   opcje: --notes "Co nowego"   --pwa-only (bez APK, używa tego GitHub Actions)
# Zmienne: ANDROID_HOME (domyślnie /opt/android-sdk), KEY_DIR (domyślnie /home/user/moj-trener-klucz)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DIST="$ROOT/dist"
BUMP="" NOTES="" APK=1
while [ $# -gt 0 ]; do
  case "$1" in
    --notes) NOTES="${2:?--notes wymaga tekstu}"; shift ;;
    --pwa-only) APK=0 ;;
    patch|minor|major) BUMP="$1" ;;
    [0-9]*.[0-9]*.[0-9]*) BUMP="$1" ;;
    -h|--help) sed -n '2,7p' "$0"; exit 0 ;;
    *) echo "Nieznany argument: $1" >&2; exit 2 ;;
  esac
  shift
done

if [ "$APK" = 1 ]; then # sprawdź narzędzia, zanim ruszysz numer wersji
  SDK="${ANDROID_HOME:-/opt/android-sdk}"
  KEY_DIR="${KEY_DIR:-/home/user/moj-trener-klucz}"
  BT="$(ls -d "$SDK"/build-tools/* 2>/dev/null | sort -V | tail -1)"
  JAR="$SDK/platforms/android-35/android.jar"
  for f in "$BT/aapt2" "$JAR" "$KEY_DIR/moj-trener.jks" "$KEY_DIR/haslo.txt"; do
    [ -f "$f" ] || { echo "Brak: $f" >&2; exit 1; }
  done
fi

python3 - "$ROOT" "$BUMP" "$NOTES" <<'PY'
import sys, os, re, json, hashlib, shutil
root, bump, notes = sys.argv[1:]
j = lambda *p: os.path.join(root, *p)
def write(p, s):
    with open(p, 'w', encoding='utf-8', newline='\n') as f: f.write(s)
def read(p):
    with open(p, encoding='utf-8') as f: return f.read()

# 1. wersja
ver = json.loads(read(j('version.json')))
if bump:
    a = [int(x) for x in ver['version'].split('.')]
    if bump == 'major': a = [a[0]+1, 0, 0]
    elif bump == 'minor': a = [a[0], a[1]+1, 0]
    elif bump == 'patch': a[2] += 1
    else:
        if not re.fullmatch(r'\d+\.\d+\.\d+', bump): sys.exit('Zła wersja: ' + bump)
        n = [int(x) for x in bump.split('.')]
        if n < a: sys.exit(f"Wersja {bump} jest starsza niż {ver['version']}")
        a = n
    ver['version'] = '.'.join(map(str, a)); ver['code'] += 1
if notes: ver['notes'] = notes
if bump or notes: write(j('version.json'), json.dumps(ver, ensure_ascii=False, indent=2) + '\n')

aj = read(j('app.js')); aj2, n = re.subn(r"VERSION='[\d.]+'", "VERSION='%s'" % ver['version'], aj, count=1)
if n != 1: sys.exit('app.js: brak VERSION')
if aj2 != aj: write(j('app.js'), aj2)

# 2. dist/pwa
SKIP_DIRS = {'tools', 'android', 'dist', 'node_modules', 'test', 'tests', 'agents', '__pycache__'}
SKIP_FILES = {'package.json', 'package-lock.json'}
SKIP_EXT = {'.md', '.py', '.sh', '.map', '.apk', '.idsig', '.log'}
SECRET = re.compile(r'\.(jks|keystore|p12|pem|key)$|haslo|password|^\.env', re.I)
pwa = j('dist', 'pwa')
shutil.rmtree(pwa, ignore_errors=True); os.makedirs(pwa)
write(j('dist', '.gitignore'), '*\n')
files = []
for d, dirs, fs in os.walk(root):
    dirs[:] = sorted(x for x in dirs if x not in SKIP_DIRS and not x.startswith('.'))
    for f in sorted(fs):
        rel = os.path.relpath(os.path.join(d, f), root).replace(os.sep, '/')
        if SECRET.search(f): sys.exit('Plik wygląda na sekret, przerywam: ' + rel)
        if f.startswith('.') or f in SKIP_FILES or os.path.splitext(f)[1].lower() in SKIP_EXT: continue
        os.makedirs(os.path.dirname(os.path.join(pwa, rel)), exist_ok=True)
        shutil.copyfile(os.path.join(root, rel), os.path.join(pwa, rel)); files.append(rel)
for need in ('index.html', 'sw.js', 'manifest.webmanifest', 'version.json'):
    if need not in files: sys.exit('Brak pliku ' + need)
sha = lambda rel: hashlib.sha256(open(os.path.join(pwa, rel), 'rb').read()).hexdigest()[:10]

# index.html w dist: lokalny three.js, manifest i ikony, skróty ?v= przy lokalnych skryptach i stylach
html = read(os.path.join(pwa, 'index.html'))
if 'three.min.js' in files:
    html = re.sub(r'https://cdnjs\.cloudflare\.com/ajax/libs/three\.js/r128/three\.min\.js', 'three.min.js', html)
head = ''
if 'rel="manifest"' not in html and 'rel=manifest' not in html: head += '<link rel="manifest" href="manifest.webmanifest">\n'
if 'apple-touch-icon' not in html: head += '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n'
if 'rel="icon"' not in html and 'rel=icon' not in html: head += '<link rel="icon" href="icons/icon-192.png">\n'
if not re.search(r'name=["\']?theme-color', html): head += '<meta name="theme-color" content="#000000">\n'
if head:
    if '</head>' not in html: sys.exit('index.html nie ma </head>')
    html = html.replace('</head>', head + '</head>', 1)
def stamp(m):
    rel = re.sub(r'^\./', '', m[3])
    return f'{m[1]}{m[2]}{m[3]}?v={sha(rel)}{m[2]}' if rel in files else m[0]
html = re.sub(r'(<(?:script|link)\b[^>]*?\b(?:src|href)=)(["\'])([^"\'?#]+\.(?:js|mjs|css))\2', stamp, html)
write(os.path.join(pwa, 'index.html'), html)

# 3. precache w sw.js (źródło i dist mają identyczny blok)
pre = {f: sha(f) for f in files if f != 'sw.js' and not f.endswith('.php')}
rev = hashlib.sha256(json.dumps(pre, sort_keys=True).encode()).hexdigest()[:8]
block = ("/*RELEASE-START*/\nconst VERSION = %s, REV = '%s';\nconst PRECACHE = %s;\n/*RELEASE-END*/"
         % (json.dumps(ver['version']), rev, json.dumps(pre, ensure_ascii=False, indent=1)))
sw, n = re.subn(r'/\*RELEASE-START\*/.*?/\*RELEASE-END\*/', lambda m: block, read(j('sw.js')), flags=re.S)
if n != 1: sys.exit('sw.js: brak znaczników RELEASE')
write(j('sw.js'), sw); write(os.path.join(pwa, 'sw.js'), sw)
write(os.path.join(pwa, '.nojekyll'), '')
size = sum(os.path.getsize(os.path.join(pwa, f)) for f in files)
print(f"PWA {ver['version']} (code {ver['code']}, {rev}): {len(files)} plików, {size/1e6:.1f} MB -> dist/pwa")
if not any(f.startswith('vision/') for f in files): print('Uwaga: brak vision/, wydanie bez kamery.')
PY
# 3b. paczka na własny serwer (zawartość ZIP-a wgrywa się do katalogu strony)
python3 - "$ROOT" <<'PY'
import sys, os, zipfile
r = sys.argv[1]; p = os.path.join(r, 'dist/pwa')
with zipfile.ZipFile(os.path.join(r, 'dist/moj-trener-www.zip'), 'w', zipfile.ZIP_DEFLATED) as z:
    for d, _, fs in os.walk(p):
        for f in fs:
            if f != '.nojekyll': z.write(os.path.join(d, f), os.path.relpath(os.path.join(d, f), p))
    z.write(os.path.join(r, 'tools/htaccess.txt'), '.htaccess')
PY

[ "$APK" = 1 ] || exit 0

# 4. APK
read -r VNAME VCODE < <(python3 -c 'import json,sys;v=json.load(open(sys.argv[1]));print(v["version"],v["code"])' "$ROOT/version.json")
A="$ROOT/android" B="$ROOT/android/build"
rm -rf "$B"; mkdir -p "$B/assets/www" "$B/gen" "$B/classes" "$B/dex"
cp -r "$DIST/pwa/." "$B/assets/www/"
rm -f "$B/assets/www/sw.js" "$B/assets/www/sync.php" "$B/assets/www/.nojekyll"
"$BT/aapt2" compile --dir "$A/res" -o "$B/res.zip"
"$BT/aapt2" link -o "$B/base.apk" -I "$JAR" --manifest "$A/AndroidManifest.xml" --java "$B/gen" -A "$B/assets" \
  -0 task -0 tflite -0 bin -0 mp3 -0 ogg -0 opus -0 m4a \
  --min-sdk-version 26 --target-sdk-version 35 --version-code "$VCODE" --version-name "$VNAME" "$B/res.zip"
quiet() { "$@" 2> >(grep -v '^Picked up' >&2); }
find "$A/src" "$B/gen" -name '*.java' > "$B/src.txt"
quiet javac -nowarn -Xlint:-options -encoding UTF-8 -source 8 -target 8 \
  -bootclasspath "$JAR:$BT/core-lambda-stubs.jar" -d "$B/classes" @"$B/src.txt"
find "$B/classes" -name '*.class' > "$B/classes.txt"
quiet "$BT/d8" --release --min-api 26 --lib "$JAR" --output "$B/dex" @"$B/classes.txt"
(cd "$B/dex" && python3 -c 'import zipfile;zipfile.ZipFile("../base.apk","a",zipfile.ZIP_DEFLATED).write("classes.dex")')
"$BT/zipalign" -f 4 "$B/base.apk" "$B/aligned.apk"
rm -f "$DIST/moj-trener.apk"
quiet "$BT/apksigner" sign --v4-signing-enabled false --ks "$KEY_DIR/moj-trener.jks" --ks-key-alias moj-trener \
  --ks-pass "file:$KEY_DIR/haslo.txt" --out "$DIST/moj-trener.apk" "$B/aligned.apk"
quiet "$BT/apksigner" verify "$DIST/moj-trener.apk"
rm -rf "$B"
echo "APK $VNAME (code $VCODE): $(du -h "$DIST/moj-trener.apk" | cut -f1) -> dist/moj-trener.apk"
cp "$DIST/moj-trener.apk" "$ROOT/moj-trener.apk"
