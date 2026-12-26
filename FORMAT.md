# Format danych ćwiczeń (data.js)
Skrypt klasyczny (bez modułów). Na górze pomocniki: L(a,b,k) lerp, V(a,b,k) lerp tablic, sin/cos w stopniach. Definiuje globalne `M` (id mięśnia → polska nazwa), `PART`, `window.EX` i `window.PLANS`.

EX[id] =
- n: nazwa PL; cat: jedna z 'nogi','gora','core','cardio','kalistenika','joga','rozciaganie','rozgrzewka' (tablica, może być kilka); lvl: 1 początkujący, 2 średni, 3 zaawansowany
- eq: tablica wymaganego sprzętu: 'hantle','gumy','drazek','lawka','sciana' ([] = bez sprzętu; mata nie jest wymagana)
- pri / sec: id mięśni z M (główne / pomocnicze). Przy rozciąganiu i jodze: mięśnie rozciągane lub pracujące; st:1 = podświetlone mięśnie są rozciągane
- u:'r' powtórzenia albo 's' sekundy; v: typowa wartość; r:[min,max] zakres celu; per: 'na nogę' | 'na stronę' (opcjonalne); half:1 = połowa czasu na każdą stronę (tylko u:'s'; druga połowa pokazana lustrzanie)
- w:1 = wpisuje się ciężar (hantle, gumy = opór w kg)
- s: 3 zdania „jak wykonać”; cue: 2-3 bardzo krótkie wskazówki dla lektora (do 6 słów); bad: najczęstszy błąd (1 zdanie)
- ez: id łatwiejszej wersji, hd: id trudniejszej (ścieżka progresji), sw: [id...] 2-4 zamienniki na te same mięśnie, możliwie z innym sprzętem
- j: obciążone miejsca z: 'kolana','barki','ledzwie','nadgarstki','lokcie','kark','biodra' (do omijania przy bólu)
- T: sekundy na cykl ruchu; split: ułamek cyklu na drogę z k=0 do k=1 (domyślnie .5; np. przysiad schodzi wolniej: .6); iso:1 utrzymanie; alt:1 zmiana strony co cykl; wave:1 ruch naprzemienny
- f:[cy,cz,pół_szerokości,pół_wysokości] kadr; az kąt kamery (0 przód, 90 bok, 180 tył), el wysokość kamery; mat:1 mata pod ciałem (mz: przesunięcie maty w z; r90:1 mata w poprzek)
- rekwizyty: db:1 hantle w dłoniach, hipdb:1 hantel na biodrach, bench:1 ławka za ciałem (albo [x,y,z] środka blatu 60x7x30), wall:1 ściana za plecami (albo z ściany), bar:1 drążek na 228 cm (albo wysokość)
- pose(k,strona,u): zwraca pozę dla k 0..1

Poza (cm; +Y góra, +Z przód, +X LEWA strona postaci; podłoga y=0; postać stoi: biodra h:[92,0], wzrost ok. 173):
- h:[y,z,x] środek bioder; p pochylenie tułowia w przód (stopnie; 90 = na brzuchu głową do +Z, -90 = na plecach głową do -Z); r przechył bokiem; yw obrót
- b zgięcie kręgosłupa (+ skulenie, - wyprost), tw skręt, lt skłon boczny, n zgięcie szyi (+ w przód), hy skręt głowy
- F/FR lewa/prawa stopa: [x,y,z,φ,ψ]; punkt = śródstopie na podłodze (kostka jest 13 cm za nim i 8.5 cm wyżej), φ = pięta w górę, ψ = palce na zewnątrz. Bez FR prawa jest lustrem lewej. ak:1 = F podaje KOSTKĘ zamiast śródstopia. fr przechył stóp. toe: zgięcie palców (domyślnie samo)
- H/HR nadgarstki [x,y,z]; hc:1 = dłonie w układzie klatki piersiowej
- ep/epR kierunek łokcia, kp/kpR kierunek kolana (wektory)
- hd/hdR kierunek palców dłoni (null = wzdłuż przedramienia; płasko na podłodze [0,0,1]); pa/paR oś dłoni od palca wskazującego do małego dla LEWEJ ręki: [0,0,-1] chwyt neutralny, [1,0,0] nachwyt / dłoń w dół na podłodze, [-1,0,0] podchwyt; g zacisk dłoni 0..1
- band:[x,y,z] punkt zaczepienia gum; gumy biegną do obu dłoni; y<5 = guma pod stopami. loop:"ha" guma między dłońmi, loop:"an" guma wokół kostek
Długości: udo 43, podudzie 42, ramię 29, przedramię 26 (nadgarstek na podłodze: y≈5), bark ok. 44.5 cm nad biodrem i 18-20 cm w bok, biodro 10.6 w bok, promień kolana ok. 5, leżące ciało: h y≈11.

PLANS = [{id,name,cat,lvl:1..3,desc (1 zdanie),items:[{e,sets,v,r:[min,max],rest}]}]

## Umiejętności (window.SKILLS)

`{id,n,desc,unit:'s'|'r'|'cm',less:1,start,goal,ask,main,warn,steps:[{n,need,items:[I(...)]}]}`. Wynik mierzony jest jedną liczbą przez całą ścieżkę; `less:1` oznacza, że mniej znaczy lepiej (cm w szpagacie). `need` kończy etap, ostatnie = `goal`. Etapy stają się planami `sk-<id>-<n>`.

## Oddech (oddech.js)

`{id,n,lvl,desc,hold,ph:[[tekst,sekundy,koło 0-1]],min:[minuty]}` albo relaksacja `{steps:[[tekst,sekundy]]}`. Nowe teksty wymagają dogrania głosów (agent `lektor`) i miniatur dla nowych ćwiczeń.
