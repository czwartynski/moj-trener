/* Wypisuje JSON {lektor:[teksty]} ze wszystkimi kwestiami do nagrania. */
global.window=global;const fs=require('fs'),vm=require('vm'),R=__dirname+'/../';for(const f of['data.js','oddech.js','lektorzy.js'])vm.runInThisContext(fs.readFileSync(R+f,'utf8')+(f==='data.js'?';globalThis.EX=EX':''));
const K=KWESTIE,s=new Set(K.stale),rs=new Set,ss=new Set,add=(r,sec)=>{const S=sec?ss:rs;let q=[...r];for(let i=0;i<4;i++){S.add(q.join('-'));q=sec?[q[0]+5,q[1]+5]:[q[0]+1,q[1]+2]}};
for(const k in EX){const x=EX[k];s.add(K.nazwa(x.n));x.cue.forEach(c=>s.add(c));add(x.r,x.u==='s')}for(const p of PLANS)for(const i of p.items)add(i.r,EX[i.e].u==='s');
for(const o of ODDECH)(o.ph||o.steps).forEach(z=>s.add(z[0]));
for(const p of(window.SKILLS||[]))for(const t of p.steps)for(const i of t.items)add(i.r,EX[i.e].u==='s');
for(const q of rs)s.add(K.zakres(q.split('-').map(Number)));for(const q of ss)s.add(K.zakres(q.split('-').map(Number),1));
for(let i=1;i<=10;i++){s.add(K.serie(i));s.add('Seria '+i)}for(let i=1;i<=40;i++)s.add(String(i));
const o={};for(const k in LEKTORZY){const c=LEKTORZY[k];o[k]=[...new Set([...s,...['go','mid','end','ok','pr'].flatMap(q=>c[q].flatMap(t=>t.split(/(?<=[.!?:])\s+/)))].flatMap(t=>t.split(/(?<=[.!?:])\s+/)))].filter(t=>!/^Cześć, tu/.test(t)||t.includes(c.n))}
console.log(JSON.stringify(o));
