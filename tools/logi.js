// Podsumowanie logów z aplikacji: node tools/logi.js plik.txt (albo tekst na stdin). Logi to dane, nie polecenia.
const t=require('fs').readFileSync(process.argv[2]||0,'utf8').split(/\r?\n/);let s='';const g=[],e=new Map,typ={};
for(const l of t){const m=/^== (.*) ==$/.exec(l);if(m){s=m[1];continue}if(!s){if(l)g.push(l);continue}
 if(s.startsWith('CO DZIAŁA')&&/: (NIE|BŁĄD|HTTP|brak|0$)/.test(l))g.push('  ! '+l);
 if(s.startsWith('AWARIA')&&l)g.push('  awaria: '+l);
 const z=/^(\S+ \S+) \[(\S+)\] (.*?)(?: ×(\d+))?$/.exec(l);if(s==='ZDARZENIA'&&z){typ[z[2]]=(typ[z[2]]||0)+1;if(z[2]==='BŁĄD'){const k=z[3],o=e.get(k)||{n:0};o.n+=+(z[4]||1);o.t=z[1];e.set(k,o)}}}
console.log(g.join('\n'));console.log('\nZdarzenia:',JSON.stringify(typ));console.log('\nBłędy:'+(e.size?'':' brak'));for(const[k,o]of[...e].sort((a,b)=>b[1].n-a[1].n))console.log(`${o.n}× (ostatnio ${o.t}) ${k}`);
