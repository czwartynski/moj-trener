/* Liczenie powtórzeń z kamery. Obraz jest analizowany na urządzeniu i nigdzie nie jest wysyłany. */
window.Vision=(()=>{
let lm=null,stream=null,run=0,last=-1;
const P=[[11,13],[13,15],[12,14],[14,16],[11,12],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];
const A={elbow:[11,13,15],knee:[23,25,27],hip:[11,23,25],shoulder:[13,11,23]},NAME={elbow:'łokcie',knee:'kolana',hip:'biodra',shoulder:'ramiona'};
const ang=(a,b,c)=>{const u=[a.x-b.x,a.y-b.y,a.z-b.z],v=[c.x-b.x,c.y-b.y,c.z-b.z],d=u[0]*v[0]+u[1]*v[1]+u[2]*v[2];return Math.acos(Math.max(-1,Math.min(1,d/(Math.hypot(...u)*Math.hypot(...v)+1e-9))))*180/Math.PI};
/* z modelu 3D wybieram staw, który w tym ćwiczeniu porusza się najmocniej */
const plan=(fig,id)=>{const a=fig.joints(id,0),b=fig.joints(id,1);let best=null;for(const j in A){const d=Math.max(...['L','R'].map(s=>Math.abs(b[s][j]-a[s][j])));if(!best||d>best.d){const s=Math.abs(b.L[j]-a.L[j])>=Math.abs(b.R[j]-a.R[j])?'L':'R';best={j,d,a:a[s][j],b:b[s][j]}}}return{...best,hip:(a.L.hip+b.L.hip)/2,lean:Math.max(a.lean,b.lean),flat:a.lean>50}};
async function load(){if(lm)return;const m=await import('./vision/vision_bundle.mjs');const f={wasmLoaderPath:new URL('vision/vision_wasm_internal.js',location.href).href,wasmBinaryPath:new URL('vision/vision_wasm_internal.wasm',location.href).href},o=d=>({baseOptions:{modelAssetPath:new URL('vision/pose.task',location.href).href,delegate:d},runningMode:'VIDEO',numPoses:1});
 try{lm=await m.PoseLandmarker.createFromOptions(f,o('GPU'))}catch(e){lm=await m.PoseLandmarker.createFromOptions(f,o('CPU'))}}
/* czysta logika licznika: karmiona kątami, łatwa do testowania */
const counter=(p,x)=>{let st=0,mx=0,n=0,sm=null,holdBad=0,tLow=0,arm=0;return(q,now)=>{const out={n,tip:null};sm=sm===null?q.v:sm*.55+q.v*.45;const s=(sm-p.a)/(p.b-p.a);out.s=s;
 if(x.u==='r'){if(!st){if(s<.12){if(mx>.35){out.tip='Zrób pełniejszy ruch';out.bad=1}arm=1;mx=0}else if(arm)mx=Math.max(mx,s);if(s>.62){st=1;mx=s}}
  else{mx=Math.max(mx,s);if(s<.3){st=0;arm=0;n++;out.n=n;out.rep=1;if(mx<.8)out.tip='Dobrze, następne trochę głębiej';mx=0}}}
 if(x.iso&&p.flat&&q.hip){const d=q.hip-p.hip;if(d<-22)holdBad++;else holdBad=Math.max(0,holdBad-2);if(holdBad>18){out.tip=q.hipUp?'Opuść biodra, ciało w jednej linii':'Unieś biodra, nie zapadaj lędźwi';holdBad=0;out.bad=1}}
 if(!p.flat&&q.lean!==undefined&&q.lean-p.lean>24&&s>.4){tLow++;if(tLow>14){out.tip='Wyprostuj plecy, klatka wyżej';tLow=-40;out.bad=1}}
 if(q.knock&&s>.45){tLow++;if(tLow>14){out.tip='Kolana na zewnątrz, w linii stóp';tLow=-40;out.bad=1}}
 return out}};
const measure=(p,w,im,x)=>{const vis=i=>im[i].visibility??1,side=[0,1].map(o=>{const t=A[p.j].map(i=>i+o);return{q:Math.min(...t.map(vis)),v:ang(...t.map(i=>w[i])),o}});const ok=side.filter(s=>s.q>.45);if(!ok.length)return null;
 const alt=x.alt||/nog|stron/.test(x.per||''),v=alt&&ok.length>1?(p.b<p.a?Math.min(...ok.map(s=>s.v)):Math.max(...ok.map(s=>s.v))):ok.sort((a,b)=>b.q-a.q).slice(0,2).reduce((s,q,_,a)=>s+q.v/a.length,0);
 const o=ok[0].o,sh=w[11+o],hp=w[23+o],r={v,hip:Math.min(vis(11+o),vis(23+o),vis(25+o))>.45?ang(w[11+o],w[23+o],w[25+o]):0,lean:Math.atan2(Math.hypot(sh.x-hp.x,sh.z-hp.z),hp.y-sh.y)*180/Math.PI};
 const line=(im[11+o].y+im[27+o].y)/2;r.hipUp=im[23+o].y<line;const front=Math.abs(im[11].x-im[12].x)>Math.abs(im[11].y-im[23].y)*.45;if(front&&p.j==='knee'&&vis(27)>.5&&vis(28)>.5)r.knock=Math.abs(im[25].x-im[26].x)<Math.abs(im[27].x-im[28].x)*.72;return r};
async function start(fig,id,x,box,cb){const my=++run;const vid=box.querySelector('video'),cv=box.querySelector('canvas');cb({state:'Włączam kamerę…'});
 if(!navigator.mediaDevices?.getUserMedia)throw Error('Ta przeglądarka nie daje dostępu do kamery.');
 const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}},audio:false});if(my!==run){st.getTracks().forEach(t=>t.stop());return}stream=st;vid.srcObject=st;await vid.play();if(my!==run)return;box.hidden=false;cb({state:'Wczytuję rozpoznawanie ruchu…'});await load();if(my!==run)return;
 const p=plan(fig,id),count=counter(p,x),g=cv.getContext('2d');cb({state:'Stań tak, aby było widać całe ciało, najlepiej bokiem',joint:NAME[p.j]});let seen=0;
 const step=()=>{if(my!==run)return;requestAnimationFrame(step);if(vid.readyState<2||vid.currentTime===last)return;last=vid.currentTime;let r;try{r=lm.detectForVideo(vid,performance.now())}catch(e){return}
  cv.width=vid.videoWidth;cv.height=vid.videoHeight;const im=r.landmarks[0],w=r.worldLandmarks[0];if(!im){if(seen){seen=0;cb({state:'Nie widzę Cię w kadrze'})}return}
  g.lineWidth=5;g.lineCap='round';for(const[a,b]of P){if((im[a].visibility??1)<.4||(im[b].visibility??1)<.4)continue;const hot=A[p.j].includes(a>12&&a%2===0?a-1:a)&&A[p.j].includes(b%2===0&&b>12?b-1:b);g.strokeStyle=hot?'#ff5a36':'#ffffffcc';g.beginPath();g.moveTo(im[a].x*cv.width,im[a].y*cv.height);g.lineTo(im[b].x*cv.width,im[b].y*cv.height);g.stroke()}
  const q=measure(p,w,im,x);if(!q){cb({state:'Pokaż '+NAME[p.j]+' w kadrze'});seen=0;return}if(!seen){seen=1;cb({state:'Widzę Cię, zaczynaj'})}const o=count(q,performance.now());if(o.rep||o.tip)cb(o)};step()}
function stop(){run++;stream?.getTracks().forEach(t=>t.stop());stream=null}
return{start,stop,counter,plan}})();
