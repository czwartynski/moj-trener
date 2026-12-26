// Service worker PWA "Mój Trener". Bloki między znacznikami uzupełnia tools/release.sh.
/*RELEASE-START*/
const VERSION = "1.3.1", REV = '04c53c61';
const PRECACHE = {
 "app.js": "56f4f136fa",
 "brow.png": "8497ec8d72",
 "data.js": "f27a81df29",
 "dziennik.js": "a7d7e0fbc9",
 "eye.jpg": "921f72b1c2",
 "figure.js": "eb77a58ece",
 "google.json": "fe1e543786",
 "hair.png": "1ba5552ae0",
 "index.html": "284571a11b",
 "lektorzy.js": "edae1ae172",
 "manifest.webmanifest": "0f7524fcab",
 "model.js": "cf01fe2dbf",
 "oddech.js": "673e65ea95",
 "programy.js": "18d6d1797b",
 "shoe.jpg": "f5eeafeb20",
 "skin.jpg": "fb29f46fcc",
 "three.min.js": "9274bbcec8",
 "version.json": "44c8e9361c",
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
 "mini/burpee.webp": "05185c40e8",
 "mini/chaturanga.webp": "b6d49ee174",
 "mini/czworoglowe.webp": "6ff6f5af73",
 "mini/deskaboczna.webp": "79d3724454",
 "mini/dipy.webp": "58d914e08c",
 "mini/dipylatwe.webp": "d17ebfb69f",
 "mini/drzewo.webp": "84f63ed9e7",
 "mini/dziecko.webp": "8ea5d342f1",
 "mini/golab.webp": "34f29886b3",
 "mini/golabspiacy.webp": "87eff59e4d",
 "mini/gumabarki.webp": "9eabbf37e0",
 "mini/gumabiceps.webp": "ec53341d29",
 "mini/gumafacepull.webp": "1d8d5504b8",
 "mini/gumarozciaganie.webp": "202a9b60ba",
 "mini/gumasciaganie.webp": "43fe1d6607",
 "mini/gumatriceps.webp": "45d502d7c7",
 "mini/gumawioslo.webp": "f77573ada9",
 "mini/gumawyciskanie.webp": "2dc5e7fcdb",
 "mini/hollow.webp": "b0e47eaaff",
 "mini/jaszczurka.webp": "700e57bc8d",
 "mini/kark.webp": "f19fe49584",
 "mini/karkruch.webp": "41fe87a130",
 "mini/klatkasciana.webp": "e21d443a60",
 "mini/kobra.webp": "c1550944e7",
 "mini/kocigrzbiet.webp": "5ef4f2980e",
 "mini/kolanaklatka.webp": "0861fd0451",
 "mini/kolanazwis.webp": "035891f0e3",
 "mini/kostki.webp": "9c5444af3d",
 "mini/kozacki.webp": "9d0784c1a7",
 "mini/krazenia.webp": "a149542780",
 "mini/krazeniabarkow.webp": "51f75736eb",
 "mini/kruk.webp": "1ba3bb0b18",
 "mini/krzeselko.webp": "db0f8e5849",
 "mini/krzeslo.webp": "2419ad88ed",
 "mini/lezac.webp": "508c77915d",
 "mini/lodka.webp": "753cd3d6d0",
 "mini/lopatki.webp": "e5452ad07a",
 "mini/lopatkizwis.webp": "e3286fc8e1",
 "mini/lsit.webp": "2a32425f97",
 "mini/lydki.webp": "5728635f5d",
 "mini/lydkisciana.webp": "8a20886ec0",
 "mini/marsz.webp": "8c0b6113a3",
 "mini/martwyrobak.webp": "cbff2789bd",
 "mini/miednica.webp": "89fee19e23",
 "mini/mostek.webp": "bc659f0b7b",
 "mini/mostekhantel.webp": "90af359c3a",
 "mini/mostekjednonoz.webp": "d6cfb2f911",
 "mini/mostekkolo.webp": "c35559675b",
 "mini/mostekmaly.webp": "fbbfa6c2e1",
 "mini/napieciuda.webp": "ad520c6277",
 "mini/negatywy.webp": "31bb06b440",
 "mini/nogaprosta.webp": "cc27ed9c7f",
 "mini/nogi.webp": "c57db048f6",
 "mini/nogizwis.webp": "5e964d2a7f",
 "mini/obrotyglowy.webp": "91945e1317",
 "mini/odwodzenieguma.webp": "6ff12327e2",
 "mini/pajacyki.webp": "58d026a533",
 "mini/pies.webp": "641fc8f503",
 "mini/piesgora.webp": "736d1730da",
 "mini/pistolet.webp": "8ea8d03ab4",
 "mini/planche.webp": "36ea69c88b",
 "mini/plank.webp": "8cb4412fa5",
 "mini/plankbarki.webp": "5138cc6b0c",
 "mini/plankkolana.webp": "e128d1b91d",
 "mini/plug.webp": "772090e8a0",
 "mini/podchwyt.webp": "35708bff52",
 "mini/podciaganie.webp": "2ab882cc0b",
 "mini/podciaganieszerokie.webp": "17bf144d32",
 "mini/polksiezyc.webp": "b3622dbc7e",
 "mini/polmost.webp": "5a8ca7dbb5",
 "mini/polszpagat.webp": "12737b43e8",
 "mini/pompki.webp": "a6cfbe00fa",
 "mini/pompkidiament.webp": "b5cbfb2560",
 "mini/pompkifala.webp": "675be93274",
 "mini/pompkikolana.webp": "8a3fa42bb1",
 "mini/pompkilawka.webp": "ba042707da",
 "mini/pompkilucznicze.webp": "cca32c3eb4",
 "mini/pompkinogi.webp": "0530b75efe",
 "mini/pompkipike.webp": "37a588848b",
 "mini/pompkisciana.webp": "e29440cf6b",
 "mini/pompkistanie.webp": "5ad2de4228",
 "mini/pompkiszerokie.webp": "32c1ff8dff",
 "mini/przysiad.webp": "ebf6f49b83",
 "mini/przysiadguma.webp": "4e9bd4c1f3",
 "mini/przysiadhantle.webp": "022d6118fb",
 "mini/przysiadlawka.webp": "07a0afc624",
 "mini/przysiadskok.webp": "746531e7f0",
 "mini/rdl.webp": "c8f9d11694",
 "mini/rowerek.webp": "a36b623479",
 "mini/rozkroksiad.webp": "08341d75a5",
 "mini/savasana.webp": "74c3ac579b",
 "mini/sfinks.webp": "8a5704cc28",
 "mini/sklon.webp": "45dcf25891",
 "mini/sklonsiad.webp": "bfc120272c",
 "mini/skretlezac.webp": "e12a19d653",
 "mini/skretsiad.webp": "5bf8af15a7",
 "mini/skrety.webp": "7379ca43c3",
 "mini/slizgpiety.webp": "d8f4655496",
 "mini/stanierece.webp": "b7cbb10198",
 "mini/superman.webp": "16617e4fd3",
 "mini/swieca.webp": "05d40ec3e1",
 "mini/szczesliwydzieciak.webp": "6664d4f1b6",
 "mini/szpagat.webp": "3bfd103ed2",
 "mini/szpagatboczny.webp": "d15823019d",
 "mini/tancerz.webp": "59759c3aaa",
 "mini/triceps.webp": "5ef69bec5d",
 "mini/trojkat.webp": "7c49485540",
 "mini/tyluda.webp": "b41d2f141e",
 "mini/wejscienasciane.webp": "90df4567d9",
 "mini/wielblad.webp": "d0824ba369",
 "mini/wioslo.webp": "f38c9d1396",
 "mini/wojownik1.webp": "c53dc26874",
 "mini/wojownik2.webp": "c2ecb378ea",
 "mini/wojownik3.webp": "d143993d0e",
 "mini/wojownikodwrocony.webp": "4696da4ce9",
 "mini/wspinaczka.webp": "e5101d0bce",
 "mini/wyciskanie.webp": "12d5cb57c6",
 "mini/wykroki.webp": "5ac2ed9782",
 "mini/wykrokihantle.webp": "8716713087",
 "mini/wykrokiskok.webp": "d9e65d80cb",
 "mini/wymachy.webp": "3b28f08990",
 "mini/zabka.webp": "99592f7b20",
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
