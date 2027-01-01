/* Obliczenia bez ekranu: sen i tętno z zegarka, gotowość do treningu, szybki trening, link z planem. */
window.LOGIKA=(()=>{
const SH='com.sec.android.app.shealth',p2=n=>String(n).padStart(2,'0'),dzien=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
/* Kilka aplikacji może zapisać tę samą noc, więc źródeł nie sumuję: liczy się Samsung Health, a bez niego najdłuższe. */
const sen=L=>{const Z={};for(const x of(Array.isArray(L)?L:[]).filter(x=>x&&x.e>x.s&&x.e-x.s<864e5).sort((a,b)=>a.s-b.s)){const z=Z[x.p]=Z[x.p]||{k:0,d:{}},s=Math.max(x.s,z.k);if(x.e<=s)continue;const m=(x.e-s-Math.min(Math.max(0,+x.w||0),x.e-s))/6e4,d=dzien(x.e);z.k=x.e;z.d[d]=(z.d[d]||0)+m}
 const o={};for(const p in Z)for(const d in Z[p].d)if(p===SH||!Z[SH]?.d[d])o[d]=Math.max(p===SH?0:o[d]||0,Math.round(Z[p].d[d]));return o};
const tetno=Z=>{const k=Z&&(Z[SH]?.n?SH:Object.keys(Z).sort((a,b)=>Z[b].n-Z[a].n)[0]),z=k&&Z[k];return z&&z.n>0?{n:Math.round(z.n),sr:Math.round(z.sum/z.n),max:Math.round(z.max)}:null};
/* Keytel i in. 2005; wynik ponad spoczynek. Tylko gdy pomiary są gęste, a tętno odpowiada wysiłkowi. */
const kcalT=({sr,n,min,kg,wiek,plec})=>{if(!(wiek>=14&&wiek<=100)||!'km'.includes(plec||'-')||!(kg>0)||sr<90||n<min/2)return null;const k=(plec==='m'?-55.0969+.6309*sr+.1988*kg+.2017*wiek:-20.4022+.4472*sr-.1263*kg+.074*wiek)/4.184*min-kg*min/60;return Math.max(0,Math.round(k))};
/* 0: normalnie, 2: lepiej lżej. sam: samopoczucie 1 słabo, 2 normalnie, 3 świetnie */
const gotowosc=({sen,sam,dni=0,moc=0})=>{let p=0;const w=[],h=m=>Math.floor(m/60)+' h '+p2(m%60)+' min';if(sen>0&&sen<330){p+=2;w.push('krótki sen: '+h(sen))}else if(sen>0&&sen<390){p++;w.push('mało snu: '+h(sen))}if(sam===1){p+=2;w.push('słabe samopoczucie')}if(sam===3)p--;if(moc){p++;w.push('ciężki trening wczoraj')}if(dni>=3){p++;w.push(dni+' dni treningów z rzędu')}return{lvl:p>=2?2:0,w}};
/* ---- szybki trening ---- */
const G={nogi:['quads','glutes','hams'],pchanie:['pecs','tri','df','ds'],ciagniecie:['lats','mid','dr','bi','low','traps'],brzuch:['abs','obl'],lydki:['calves','add']},
 CEL={cale:['Całe ciało',['nogi','pchanie','ciagniecie','brzuch']],gora:['Góra',['pchanie','ciagniecie','pchanie','brzuch']],nogi:['Nogi',['nogi','nogi','lydki']],core:['Brzuch',['brzuch','brzuch','ciagniecie']],ruch:['Rozruszanie',['ruch']]},
 NIE=['planche','kruk','lsit','wejscienasciane','stanierece','pompkistanie','mostekkolo','pistolet','hollow'],SILA=['nogi','gora','core','kalistenika','cardio'];
const sek=(x,v,rest)=>(x.u==='s'?v:v*3.2*(/nog|stron/.test(x.per||'')?2:1))+rest;
const szybki=({min,cel,boli=[],lvl=1,has,EX,rnd=Math.random})=>{const ok=([k,x])=>has(k)&&x.lvl<=lvl&&!(x.j||[]).some(j=>boli.includes(j))&&!NIE.includes(k)&&k!=='savasana',A=Object.entries(EX).filter(ok),ruch=A.filter(([,x])=>x.cat.includes('ruchomosc')||x.cat.includes('rozciaganie')&&cel==='ruch'),sila=A.filter(([,x])=>!x.st&&x.cat.some(c=>SILA.includes(c))),
 uz=new Set,mies={},wez=(L)=>{const w=L.filter(([k])=>!uz.has(k)).map(([k,x])=>[k,x,rnd()+(x.lvl===lvl?.5:0)-x.pri.reduce((a,m)=>a+(mies[m]||0),0)*.6]).sort((a,b)=>b[2]-a[2])[0];if(!w)return 0;uz.add(w[0]);w[1].pri.forEach(m=>mies[m]=(mies[m]||0)+1);const r=w[1].r||[w[1].v,w[1].v];return I.push({e:w[0],sets:1,v:w[1].v,r:[...r],rest:cel==='ruch'?10:30})},I=[],lim=min*60,T=()=>I.reduce((a,i)=>a+i.sets*sek(EX[i.e],i.v,i.rest),0);
 const ile=cel==='ruch'?Math.round(min*.8):min<=5?3:min<=10?5:min<=15?6:min<=20?7:8,start=min>=10&&cel!=='ruch'?1:0;if(start)wez(A.filter(([,x])=>x.cat.includes('ruchomosc')&&!x.st));const g=CEL[cel][1];
 for(let n=0,f=0;I.length<ile&&f<g.length&&T()<lim;n++){const q=g[n%g.length],L=q==='ruch'?ruch:sila.filter(([,x])=>G[q].includes(x.pri[0]));f=wez(L)?0:f+1}
 if(!I.length||start&&I.length<2)return[];while(I.length>1&&T()>lim*1.1)I.pop();for(let c=1;c;){c=0;for(const i of I.slice(start&&I.length>1?1:0))if(i.sets<(cel==='ruch'?2:4)&&T()+sek(EX[i.e],i.v,i.rest)<=lim*1.05){i.sets++;c=1}}return I};
/* ---- link z planem: cały plan jest w części po #, której przeglądarka nie wysyła na serwer ---- */
const kod=o=>{let s='';for(const b of new TextEncoder().encode(JSON.stringify(o)))s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const odkod=t=>{try{const m=/(?:plan=|[?&]d=)([\w-]+)/.exec(t)||/^\s*([\w-]{8,})\s*$/.exec(t);if(!m||m[1].length>3e4)return null;const s=atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),o=JSON.parse(new TextDecoder().decode(Uint8Array.from(s,c=>c.charCodeAt(0))));return o&&typeof o==='object'&&!Array.isArray(o)?o:null}catch(e){return null}};
return{sen,tetno,kcalT,gotowosc,szybki,kod,odkod,CEL,dzien,sek}})();
