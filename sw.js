// Service worker PWA "Mój Trener". Bloki między znacznikami uzupełnia tools/release.sh.
/*RELEASE-START*/
const VERSION = "1.0.1", REV = 'cab9d99b';
const PRECACHE = {
 "app.js": "8b076ec66f",
 "brow.png": "8497ec8d72",
 "data.js": "6ce9216877",
 "eye.jpg": "921f72b1c2",
 "figure.js": "636d1fce03",
 "hair.png": "1ba5552ae0",
 "index.html": "62d75a92f7",
 "manifest.webmanifest": "0f7524fcab",
 "model.js": "cf01fe2dbf",
 "shoe.jpg": "f5eeafeb20",
 "skin.jpg": "fb29f46fcc",
 "three.min.js": "9274bbcec8",
 "version.json": "fbc11185f7",
 "vision.js": "eb77026ec7",
 "fonts/b1.woff2": "122b24bc2a",
 "fonts/b10.woff2": "3787a5a419",
 "fonts/b2.woff2": "b0a8ad37ac",
 "fonts/b3.woff2": "3facdf66b6",
 "fonts/b4.woff2": "cd759df8ef",
 "fonts/b5.woff2": "b7f099c421",
 "fonts/b6.woff2": "4b52ddd483",
 "fonts/b7.woff2": "aef7edf54f",
 "fonts/b8.woff2": "215a93c696",
 "fonts/b9.woff2": "9d351bd922",
 "fonts/fonts.css": "33a7f5a53c",
 "icons/apple-touch-icon.png": "80961e4c95",
 "icons/icon-192.png": "347f2ea028",
 "icons/icon-512.png": "d1bcf58cc9",
 "icons/maskable-192.png": "49bb5bb06d",
 "icons/maskable-512.png": "243333f59f",
 "lektor/adam-0.jpg": "b1bea1ff1b",
 "lektor/adam-1.jpg": "e5b130cba7",
 "lektor/adam-2.jpg": "3f6b289f94",
 "lektor/kuba-0.jpg": "5fe5563d75",
 "lektor/kuba-1.jpg": "9072ee0d9c",
 "lektor/kuba-2.jpg": "13a6a55890",
 "lektor/ola-0.jpg": "44de9dc61d",
 "lektor/ola-1.jpg": "7e7f89cf47",
 "lektor/ola-2.jpg": "82168ccad2",
 "mini/aniolysciana.webp": "5d2a38b01f",
 "mini/australijskie.webp": "4294814259",
 "mini/barkirozciaganie.webp": "c4e7d5120e",
 "mini/biceps.webp": "69b9278df6",
 "mini/biodra.webp": "afdee71f93",
 "mini/birddog.webp": "d1bfad5adf",
 "mini/bokiem.webp": "577d68db98",
 "mini/bokiwznos.webp": "103ea96b9b",
 "mini/brzuszki.webp": "fe33078658",
 "mini/bulgar.webp": "5f52f7b369",
 "mini/czworoglowe.webp": "6ff6f5af73",
 "mini/dipy.webp": "58d914e08c",
 "mini/dipylatwe.webp": "d17ebfb69f",
 "mini/drzewo.webp": "84f63ed9e7",
 "mini/dziecko.webp": "8ea5d342f1",
 "mini/golab.webp": "34f29886b3",
 "mini/gumabarki.webp": "9eabbf37e0",
 "mini/gumabiceps.webp": "ec53341d29",
 "mini/gumafacepull.webp": "1d8d5504b8",
 "mini/gumarozciaganie.webp": "202a9b60ba",
 "mini/gumasciaganie.webp": "43fe1d6607",
 "mini/gumatriceps.webp": "45d502d7c7",
 "mini/gumawioslo.webp": "f77573ada9",
 "mini/gumawyciskanie.webp": "2dc5e7fcdb",
 "mini/hollow.webp": "b0e47eaaff",
 "mini/kark.webp": "f19fe49584",
 "mini/karkruch.webp": "41fe87a130",
 "mini/klatkasciana.webp": "e21d443a60",
 "mini/kobra.webp": "c1550944e7",
 "mini/kocigrzbiet.webp": "5ef4f2980e",
 "mini/kolanaklatka.webp": "0861fd0451",
 "mini/kolanazwis.webp": "035891f0e3",
 "mini/kostki.webp": "9c5444af3d",
 "mini/krazenia.webp": "a149542780",
 "mini/krazeniabarkow.webp": "51f75736eb",
 "mini/krzeselko.webp": "db0f8e5849",
 "mini/lezac.webp": "508c77915d",
 "mini/lopatki.webp": "e5452ad07a",
 "mini/lsit.webp": "2a32425f97",
 "mini/lydki.webp": "5728635f5d",
 "mini/lydkisciana.webp": "8a20886ec0",
 "mini/marsz.webp": "8c0b6113a3",
 "mini/martwyrobak.webp": "cbff2789bd",
 "mini/miednica.webp": "89fee19e23",
 "mini/mostek.webp": "bc659f0b7b",
 "mini/mostekhantel.webp": "90af359c3a",
 "mini/mostekmaly.webp": "fbbfa6c2e1",
 "mini/napieciuda.webp": "ad520c6277",
 "mini/negatywy.webp": "31bb06b440",
 "mini/nogaprosta.webp": "cc27ed9c7f",
 "mini/nogi.webp": "c57db048f6",
 "mini/obrotyglowy.webp": "91945e1317",
 "mini/odwodzenieguma.webp": "6ff12327e2",
 "mini/pajacyki.webp": "58d026a533",
 "mini/pies.webp": "641fc8f503",
 "mini/pistolet.webp": "8ea8d03ab4",
 "mini/plank.webp": "8cb4412fa5",
 "mini/plankkolana.webp": "e128d1b91d",
 "mini/podchwyt.webp": "35708bff52",
 "mini/podciaganie.webp": "2ab882cc0b",
 "mini/pompki.webp": "a6cfbe00fa",
 "mini/pompkidiament.webp": "b5cbfb2560",
 "mini/pompkikolana.webp": "8a3fa42bb1",
 "mini/pompkilawka.webp": "ba042707da",
 "mini/pompkipike.webp": "37a588848b",
 "mini/pompkisciana.webp": "e29440cf6b",
 "mini/przysiad.webp": "ebf6f49b83",
 "mini/przysiadguma.webp": "4e9bd4c1f3",
 "mini/przysiadhantle.webp": "022d6118fb",
 "mini/przysiadlawka.webp": "07a0afc624",
 "mini/rdl.webp": "c8f9d11694",
 "mini/rowerek.webp": "a36b623479",
 "mini/savasana.webp": "74c3ac579b",
 "mini/sklon.webp": "45dcf25891",
 "mini/skrety.webp": "7379ca43c3",
 "mini/slizgpiety.webp": "d8f4655496",
 "mini/superman.webp": "16617e4fd3",
 "mini/triceps.webp": "5ef69bec5d",
 "mini/tyluda.webp": "b41d2f141e",
 "mini/wioslo.webp": "f38c9d1396",
 "mini/wojownik1.webp": "c53dc26874",
 "mini/wojownik2.webp": "c2ecb378ea",
 "mini/wspinaczka.webp": "e5101d0bce",
 "mini/wyciskanie.webp": "12d5cb57c6",
 "mini/wykroki.webp": "5ac2ed9782",
 "mini/wykrokihantle.webp": "8716713087",
 "mini/wymachy.webp": "3b28f08990",
 "mini/zwis.webp": "c86e68e0c5",
 "vision/pose.task": "59929e1d1e",
 "vision/vision_bundle.mjs": "e77f281f96",
 "vision/vision_wasm_internal.js": "9440cf0cc0",
 "vision/vision_wasm_internal.wasm": "f82a8e6c05"
};
/*RELEASE-END*/
// PRECACHE: ścieżka względem sw.js -> skrót treści. Zasoby zmienione bez zmiany wersji też trafią do nowego cache.
const PREFIX = 'moj-trener-', CACHE = PREFIX + VERSION + '-' + REV;
const BASE = new URL('./', self.location).href, HASHES = BASE + '__skroty.json';
const abs = p => new URL(p, BASE).href;

self.addEventListener('install', e => e.waitUntil((async () => {
  // Niezmienione pliki przepisz z poprzedniej wersji, żeby aktualizacja nie pobierała wszystkiego od nowa.
  const old = [];
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) {
    const c = await caches.open(k), h = await c.match(HASHES);
    if (h) old.push([c, await h.json()]);
  }
  const cache = await caches.open(CACHE), todo = Object.keys(PRECACHE);
  const one = async p => {
    for (const [c, h] of old) if (h[p] === PRECACHE[p]) {
      const r = await c.match(abs(p));
      if (r) return cache.put(abs(p), r);
    }
    const r = await fetch(abs(p), { cache: 'reload' });
    if (!r.ok) throw new Error(p + ': HTTP ' + r.status);
    await cache.put(abs(p), r);
  };
  await Promise.all(Array.from({ length: 6 }, async () => { while (todo.length) await one(todo.shift()); }));
  await cache.put(HASHES, new Response(JSON.stringify(PRECACHE), { headers: { 'Content-Type': 'application/json' } }));
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'skipWaiting') self.skipWaiting();
});

const cached = async p => (await caches.open(CACHE)).match(abs(p));

async function networkFirst(req, fallback) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 5000);
  try {
    const r = await fetch(req.url, { cache: 'no-cache', signal: ctl.signal });
    if (r.ok) return r;
    return (await cached(fallback)) || r;
  } catch (err) {
    return (await cached(fallback)) || Response.error();
  } finally { clearTimeout(t); }
}

// Element <audio>/<video> prosi o zakres bajtów; z cache trzeba go wyciąć samemu.
async function slice(req, res) {
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!m) return res;
  const b = await res.blob(), from = +m[1], to = Math.min(m[2] ? +m[2] : b.size - 1, b.size - 1);
  if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + b.size } });
  return new Response(b.slice(from, to + 1), { status: 206, headers: {
    'Content-Type': res.headers.get('Content-Type') || '', 'Accept-Ranges': 'bytes',
    'Content-Length': String(to - from + 1), 'Content-Range': `bytes ${from}-${to}/${b.size}` } });
}

async function cacheFirst(req, path, v) {
  // ?v= dopisuje release.sh w index.html. Inny skrót niż w tym cache oznacza, że strona jest już nowsza.
  const stale = v && PRECACHE[path] !== v;
  const hit = await cached(path);
  if (hit && !stale) return slice(req, hit);
  try { return await fetch(req); } catch (err) { if (hit) return slice(req, hit); throw err; }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(BASE)) return; // obce hosty i reszta domeny poza nami
  const url = new URL(req.url), path = decodeURIComponent(url.pathname.slice(new URL(BASE).pathname.length));
  if (req.mode === 'navigate') e.respondWith(networkFirst(req, 'index.html'));
  else if (path === 'version.json') e.respondWith(networkFirst(req, 'version.json'));
  else e.respondWith(cacheFirst(req, path || 'index.html', url.searchParams.get('v')));
});
