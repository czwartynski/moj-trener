/* Dziennik zdarzeń i błędów: zostaje na urządzeniu, wychodzi tylko przyciskiem „Wyślij logi”. */
{const K='trn-log';let L=[];try{L=JSON.parse(localStorage.getItem(K))||[]}catch(e){}if(!Array.isArray(L))L=[];let t=0;
/* wycina adresy e-mail, tokeny i długie identyfikatory */
const czysc=s=>String(s??'').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,'[e-mail]').replace(/ya29\.[\w.-]+|Bearer\s+\S+|[A-Za-z0-9_-]{40,}/g,'[ukryte]').replace(/(content|file):\/\/\S+/g,'[plik]').slice(0,600);
const zapis=()=>{t=0;try{localStorage.setItem(K,JSON.stringify(L))}catch(e){}};
window.LOG=(typ,...m)=>{const s=czysc(m.map(x=>x instanceof Error?x.message+' @ '+(x.stack||'').split('\n').slice(1,4).join(' < '):typeof x==='object'?JSON.stringify(x):x).join(' ')),z=L[L.length-1];if(z&&z[1]===typ&&z[2]===s){z[3]=(z[3]||1)+1;z[0]=Date.now()}else L.push([Date.now(),typ,s]);if(L.length>400)L=L.slice(-400);if(typ==='BŁĄD')zapis();else t=t||setTimeout(zapis,1500)};
addEventListener('error',e=>{const q=e.target;if(q&&q!==window&&(q.src||q.href))LOG('BŁĄD','Nie wczytano pliku',(q.src||q.href).replace(location.origin,''));else LOG('BŁĄD',e.message,(e.filename||'').split('/').pop()+':'+e.lineno+':'+e.colno,e.error||'')},true);
addEventListener('unhandledrejection',e=>LOG('BŁĄD','Obietnica:',e.reason));const ce=console.error;console.error=(...a)=>{LOG('BŁĄD',...a);ce.apply(console,a)};
addEventListener('pagehide',zapis);
/* szybkie sprawdzenie, co działa na tym urządzeniu */
window.DIAGNOZA=async()=>{const o=[],w=async(n,f)=>{try{const r=await f();o.push([n,r===false?'NIE':r===true?'TAK':String(r)])}catch(e){o.push([n,'BŁĄD '+czysc(e.message||e)])}},A=window.AndroidApp;
 await w('pamięć',()=>{localStorage.setItem('trn-t','1');localStorage.removeItem('trn-t');return true});
 await w('zdjęcia (IndexedDB)',()=>new Promise((ok,no)=>{const r=indexedDB.open('trn-foto',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>{r.result.close();ok(true)};r.onerror=()=>no(r.error)}));
 await w('grafika 3D',()=>{const g=document.createElement('canvas').getContext('webgl');if(!g)return false;const i=g.getExtension('WEBGL_debug_renderer_info'),n=i?g.getParameter(i.UNMASKED_RENDERER_WEBGL):'tak';g.getExtension('WEBGL_lose_context')?.loseContext();return n});
 await w('dźwięk',()=>!!(window.AudioContext||window.webkitAudioContext));await w('głosy systemowe pl',()=>A?A.voices():speechSynthesis.getVoices().filter(v=>/^pl/i.test(v.lang)).length);
 for(const f of['model.js','kobieta/model.js','glosy/kuba.bin','glosy/ola.bin','glosy/adam.bin','vision.js','vision/pose.task'])await w('plik '+f,async()=>{const r=await fetch(f);const b=await r.blob();return r.ok?Math.round(b.size/1024)+' KB':'HTTP '+r.status});
 await w('kamera',()=>!!navigator.mediaDevices?.getUserMedia);await w('nie gaś ekranu',()=>A?true:'wakeLock'in navigator);
 await w('aktualizacje (GitHub)',async()=>{const r=await fetch('https://raw.githubusercontent.com/czwartynski/moj-trener/main/version.json?'+Date.now());return(await r.json()).version});
 if(A){await w('kroki z zegarka',()=>A.stepsState());await w('powiadomienia',()=>A.notifyState())}else await w('service worker',()=>!!navigator.serviceWorker?.controller);return o};
window.RAPORT=async(wersja,stan)=>{const A=window.AndroidApp;let awaria='';try{awaria=A?A.lastCrash():''}catch(e){}const d=await DIAGNOZA(),c=x=>new Date(x).toLocaleString('sv-SE');
 return['MÓJ TRENER – LOGI','wersja: '+wersja+(A?' (Android)':''),'czas: '+c(Date.now()),'urządzenie: '+czysc(navigator.userAgent),'ekran: '+innerWidth+'×'+innerHeight+' ×'+devicePixelRatio,'stan: '+czysc(JSON.stringify(stan)),'','== CO DZIAŁA ==',...d.map(x=>x[0]+': '+x[1]),'',...(awaria?['== AWARIA ANDROID ==',awaria.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,'[e-mail]'),'']:[]),'== ZDARZENIA ==',...L.map(x=>c(x[0]).slice(5)+' ['+x[1]+'] '+x[2]+(x[3]?' ×'+x[3]:''))].join('\n')};
window.LOGI_CZYSC=()=>{L=[];zapis()};LOG('START',document.referrer?'z linku':'')}
