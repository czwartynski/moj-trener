// Service worker PWA "Mój Trener". Bloki między znacznikami uzupełnia tools/release.sh.
/*RELEASE-START*/
const VERSION = "1.7.0", REV = '1082774c';
const PRECACHE = {
 "app.js": "3ba11dc3ea",
 "brow.png": "8497ec8d72",
 "data.js": "f27a81df29",
 "dziennik.js": "a7d7e0fbc9",
 "eye.jpg": "921f72b1c2",
 "figure.js": "eb77a58ece",
 "google.json": "154db96e94",
 "hair.png": "1ba5552ae0",
 "index.html": "2bf829d056",
 "lektorzy.js": "edae1ae172",
 "logika.js": "ea2a345e67",
 "manifest.webmanifest": "0f7524fcab",
 "model.js": "cf01fe2dbf",
 "oddech.js": "673e65ea95",
 "programy.js": "18d6d1797b",
 "shoe.jpg": "f5eeafeb20",
 "skin.jpg": "fb29f46fcc",
 "three.min.js": "9274bbcec8",
 "version.json": "a1d0eb3978",
 "vision.js": "7762eeb5b4",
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
 "glosy/adam.bin": "140ce68b0b",
 "glosy/adam.json": "52352060d7",
 "glosy/kuba.bin": "0011a0c9ac",
 "glosy/kuba.json": "9ae3d2beae",
 "glosy/ola.bin": "ef30acc768",
 "glosy/ola.json": "d8672386e0",
 "icons/apple-touch-icon.png": "80961e4c95",
 "icons/icon-192.png": "347f2ea028",
 "icons/icon-512.png": "d1bcf58cc9",
 "icons/maskable-192.png": "49bb5bb06d",
 "icons/maskable-512.png": "243333f59f",
 "kafle/cardio.webp": "eb576310af",
 "kafle/core.webp": "a2e2cc7241",
 "kafle/fbw.webp": "6d56843929",
 "kafle/gora.webp": "275666ec7b",
 "kafle/gumy.webp": "8e8877836e",
 "kafle/joga.webp": "ead57f5a07",
 "kafle/kalistenika.webp": "e31e1a79d6",
 "kafle/moj.webp": "2266327362",
 "kafle/nogi.webp": "cdb735e20f",
 "kafle/oddech.webp": "2f8864e4d8",
 "kafle/rozciaganie.webp": "9f540d60c1",
 "kafle/rozgrzewka.webp": "0419de1392",
 "kafle/ruchomosc.webp": "a8a5c72af9",
 "kafle/skill.webp": "40c8c2f81c",
 "kobieta/brow.png": "6b0ceb5552",
 "kobieta/eye.jpg": "723b2ae6c0",
 "kobieta/hair.png": "b9a0a6ab52",
 "kobieta/model.js": "9865409b38",
 "kobieta/skin.jpg": "9da2408c9e",
 "lektor/adam-0.jpg": "b1bea1ff1b",
 "lektor/adam-1.jpg": "e5b130cba7",
 "lektor/adam-2.jpg": "3f6b289f94",
 "lektor/kuba-0.jpg": "5fe5563d75",
 "lektor/kuba-1.jpg": "9072ee0d9c",
 "lektor/kuba-2.jpg": "13a6a55890",
 "lektor/ola-0.jpg": "44de9dc61d",
 "lektor/ola-1.jpg": "7e7f89cf47",
 "lektor/ola-2.jpg": "82168ccad2",
 "mini/aniolysciana.webp": "e683d673bf",
 "mini/australijskie.webp": "ed388b4503",
 "mini/barkirozciaganie.webp": "833f6dd42a",
 "mini/biceps.webp": "af0db7d9a7",
 "mini/biodra.webp": "22e1286e38",
 "mini/birddog.webp": "420ab60994",
 "mini/bokiem.webp": "aaee3bbcac",
 "mini/bokiwznos.webp": "1f34f72064",
 "mini/brzuszki.webp": "2370004502",
 "mini/bulgar.webp": "da8229047a",
 "mini/burpee.webp": "e6c6a1b882",
 "mini/chaturanga.webp": "8515f7559f",
 "mini/czworoglowe.webp": "75e9b7d3e3",
 "mini/deskaboczna.webp": "3755b8c9fe",
 "mini/dipy.webp": "b0d9861f59",
 "mini/dipylatwe.webp": "d140082559",
 "mini/drzewo.webp": "1e51f8b015",
 "mini/dziecko.webp": "2e6c5344ab",
 "mini/golab.webp": "e6402cadbf",
 "mini/golabspiacy.webp": "2aa8a2840c",
 "mini/gumabarki.webp": "30a41b3102",
 "mini/gumabiceps.webp": "6ef40b1ca4",
 "mini/gumafacepull.webp": "68f0eb45d9",
 "mini/gumarozciaganie.webp": "58e04bd29b",
 "mini/gumasciaganie.webp": "1809944d49",
 "mini/gumatriceps.webp": "cc1d8270c0",
 "mini/gumawioslo.webp": "d350051612",
 "mini/gumawyciskanie.webp": "febf7c8751",
 "mini/hollow.webp": "d287b88ffb",
 "mini/jaszczurka.webp": "be59c43948",
 "mini/kark.webp": "1441227f19",
 "mini/karkruch.webp": "2d4db5e852",
 "mini/klatkasciana.webp": "c7c05a9031",
 "mini/kobra.webp": "95151d563b",
 "mini/kocigrzbiet.webp": "6676d5e318",
 "mini/kolanaklatka.webp": "6c330a5eb8",
 "mini/kolanazwis.webp": "92e59d82b3",
 "mini/kostki.webp": "280957cd1d",
 "mini/kozacki.webp": "a49e3f35c2",
 "mini/krazenia.webp": "c01eff575b",
 "mini/krazeniabarkow.webp": "55830415f5",
 "mini/kruk.webp": "b3821efc0a",
 "mini/krzeselko.webp": "ffdf7a0e35",
 "mini/krzeslo.webp": "ed453f5154",
 "mini/lezac.webp": "689a1da497",
 "mini/lodka.webp": "dea60ba405",
 "mini/lopatki.webp": "a1f1a792d4",
 "mini/lopatkizwis.webp": "77d24b42d6",
 "mini/lsit.webp": "931c36b6bb",
 "mini/lydki.webp": "f4cca7fc46",
 "mini/lydkisciana.webp": "fac9020a23",
 "mini/marsz.webp": "50817782bc",
 "mini/martwyrobak.webp": "c75c7a8b20",
 "mini/miednica.webp": "ec963ca88d",
 "mini/mostek.webp": "68c2368f1e",
 "mini/mostekhantel.webp": "c50aea8952",
 "mini/mostekjednonoz.webp": "c9d7e084a7",
 "mini/mostekkolo.webp": "35a1e9d9cf",
 "mini/mostekmaly.webp": "f8961e655b",
 "mini/napieciuda.webp": "274c4a21ff",
 "mini/negatywy.webp": "47eed66e91",
 "mini/nogaprosta.webp": "cee5068fc0",
 "mini/nogi.webp": "053868973a",
 "mini/nogizwis.webp": "20f025d5e1",
 "mini/obrotyglowy.webp": "fa5de9b8d9",
 "mini/odwodzenieguma.webp": "6becbebbe8",
 "mini/pajacyki.webp": "778a9bc4f8",
 "mini/pies.webp": "8e3140680f",
 "mini/piesgora.webp": "2027eb9516",
 "mini/pistolet.webp": "82860c0cf9",
 "mini/planche.webp": "fdc29f4b90",
 "mini/plank.webp": "77f520f5a2",
 "mini/plankbarki.webp": "a96fa458cd",
 "mini/plankkolana.webp": "34a5577198",
 "mini/plug.webp": "e4f845b78e",
 "mini/podchwyt.webp": "e43cf0bc48",
 "mini/podciaganie.webp": "97f078f7a8",
 "mini/podciaganieszerokie.webp": "c4f5b4454a",
 "mini/polksiezyc.webp": "f2d5f5c92a",
 "mini/polmost.webp": "abb5f63ca5",
 "mini/polszpagat.webp": "a49064c319",
 "mini/pompki.webp": "291697cb66",
 "mini/pompkidiament.webp": "946aae3c87",
 "mini/pompkifala.webp": "9b73fc69b5",
 "mini/pompkikolana.webp": "a4dbf2c671",
 "mini/pompkilawka.webp": "be39bd28d4",
 "mini/pompkilucznicze.webp": "e2dc9a7414",
 "mini/pompkinogi.webp": "3dbd3add70",
 "mini/pompkipike.webp": "7fa8c1d5a9",
 "mini/pompkisciana.webp": "0c1d0b8c17",
 "mini/pompkistanie.webp": "5565742073",
 "mini/pompkiszerokie.webp": "0354ea13e0",
 "mini/przysiad.webp": "3688ab5073",
 "mini/przysiadguma.webp": "747c4e25e9",
 "mini/przysiadhantle.webp": "b3659a7dcc",
 "mini/przysiadlawka.webp": "08458c6e19",
 "mini/przysiadskok.webp": "a0ede2df8a",
 "mini/rdl.webp": "e130ed9a92",
 "mini/rowerek.webp": "5e17f8491d",
 "mini/rozkroksiad.webp": "bd239484cd",
 "mini/savasana.webp": "ba74bf22f2",
 "mini/sfinks.webp": "7da2ab65fa",
 "mini/sklon.webp": "78845fbc2c",
 "mini/sklonsiad.webp": "aae381301f",
 "mini/skretlezac.webp": "35a61e1888",
 "mini/skretsiad.webp": "cae71489e9",
 "mini/skrety.webp": "bf0fec5fac",
 "mini/slizgpiety.webp": "a218983913",
 "mini/stanierece.webp": "b2afdf9c2e",
 "mini/superman.webp": "a6e7e2b28a",
 "mini/swieca.webp": "b13d1d64ef",
 "mini/szczesliwydzieciak.webp": "c441780c3e",
 "mini/szpagat.webp": "f36225a8a0",
 "mini/szpagatboczny.webp": "875c2e1e8e",
 "mini/tancerz.webp": "d8ded21040",
 "mini/triceps.webp": "9b6add09f5",
 "mini/trojkat.webp": "9ca954a4f8",
 "mini/tyluda.webp": "378d66cb5d",
 "mini/wejscienasciane.webp": "0660291796",
 "mini/wielblad.webp": "feefadf4a4",
 "mini/wioslo.webp": "522fcd91cd",
 "mini/wojownik1.webp": "8992b27b7e",
 "mini/wojownik2.webp": "ffa751357e",
 "mini/wojownik3.webp": "0b53997df4",
 "mini/wojownikodwrocony.webp": "f491cac53e",
 "mini/wspinaczka.webp": "61481a7242",
 "mini/wyciskanie.webp": "4f7c3a5972",
 "mini/wykroki.webp": "d109af7f53",
 "mini/wykrokihantle.webp": "1a513b75de",
 "mini/wykrokiskok.webp": "1806ff3d8e",
 "mini/wymachy.webp": "7ebd3275d7",
 "mini/zabka.webp": "14e496b8de",
 "mini/zwis.webp": "5e580ef91c",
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
