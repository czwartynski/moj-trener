/* Lektorzy: teksty i lista kwestii do nagrania (tools/glosy.py). Po zmianie tekstów uruchom nagrywanie jeszcze raz. */
window.LEKTORZY={
kuba:{n:'Kuba',o:'energiczny',rate:1.08,pitch:1.05,m:1,
 go:['Dajesz, zaczynamy!','Skup się i jedziemy!','Pokaż, na co Cię stać!','No to ogień!','Gotowe? Ruszamy!','Ta seria jest Twoja!','Pełna moc od pierwszego ruchu!'],
 mid:['Połowa za Tobą!','Trzymaj, idzie świetnie!','Już bliżej niż dalej!','Nie zwalniaj, jest super!','Tak trzymaj, pracujemy!'],
 end:['Jeszcze trochę, dasz radę!','Nie puszczaj, końcówka!','Ostatnie sekundy, ciśnij!','Teraz robi się forma!','Walcz do końca!'],
 ok:['Seria zrobiona, super!','Piękna robota!','Tak jest, następna będzie jeszcze lepsza!','Brawo, tak się to robi!','Mocno! Złap oddech.','Kolejna seria w kieszeni!','Czysta robota, brawo!'],
 pr:['Nowy rekord! Brawo!','Rekord! Jesteś w gazie!']},
ola:{n:'Ola',o:'konkretna',rate:1,pitch:1.1,m:0,
 go:['Zaczynamy. Pilnuj techniki.','Spokojny oddech i start.','Dokładnie, bez pośpiechu.','Napnij brzuch i zaczynamy.','Skup się na ruchu.','Pełny zakres, równe tempo.','Technika przede wszystkim.'],
 mid:['Połowa. Trzymaj pozycję.','Dobrze, oddychaj.','Równo, nie skracaj ruchu.','Rozluźnij kark, oddychaj.','Połowa za Tobą, kontroluj ruch.'],
 end:['Ostatnia prosta, wytrzymaj.','Jeszcze chwila, nie odpuszczaj.','Końcówka, pilnuj pozycji.','Prawie koniec, trzymaj napięcie.','Kilka sekund i odpoczynek.'],
 ok:['Dobra seria.','Świetna kontrola ruchu.','Tak trzymaj.','Bardzo ładnie. Rozluźnij się.','Dobrze, spokojny oddech.','Dokładnie tak miało być.','Seria zaliczona, odpocznij.'],
 pr:['To Twój najlepszy wynik. Gratulacje!','Nowy rekord. Widać postęp!']},
adam:{n:'Adam',o:'spokojny',rate:.92,pitch:.85,m:1,
 go:['Spokojnie, krok po kroku.','Zaczynamy, bez szarpania.','Oddech i równe tempo.','Weź głęboki wdech i zaczynamy.','Masz czas, zrób to dobrze.','Każde powtórzenie się liczy.','Powoli i dokładnie.'],
 mid:['Jesteś w połowie.','Równo, bardzo dobrze.','Oddychaj spokojnie, idzie dobrze.','Dobre tempo, tak dalej.','Połowa drogi za Tobą.'],
 end:['Już blisko końca.','Jeszcze kilka sekund, spokojnie.','Zostań w tej pozycji jeszcze chwilę.','Końcówka, zachowaj spokój.','Wytrzymaj, zaraz odpoczynek.'],
 ok:['Dobrze wykonane.','Solidna seria.','Odpocznij, zasłużony odpoczynek.','Cierpliwość się opłaca.','Bardzo dobrze. Łyk wody.','Kolejny krok do przodu.','Dobra praca, oddychaj.'],
 pr:['Lepiej niż ostatnio. Dobra robota.','To Twój rekord. Gratuluję.']}};
/* wspólne kwestie */
window.KWESTIE={
 stale:['Jeszcze dziesięć sekund','Zmień stronę','Przygotuj się','Koniec treningu. Dobra robota!','Jeszcze trzy, dasz radę!','Cel zrobiony! Potwierdź serię.','Cel zrobiony! Teraz druga strona, potem potwierdź serię.','Cel kroków zrobiony, brawo!','Zrób pełniejszy ruch','Dobrze, następne trochę głębiej','Opuść biodra, ciało w jednej linii','Unieś biodra, nie zapadaj lędźwi','Wyprostuj plecy, klatka wyżej','Kolana na zewnątrz, w linii stóp','Za dziesięć sekund:','Dobra robota!','Słucham. Powiedz start, gdy będziesz w pozycji.','Nowa odznaka! Gratulacje!','Cześć, tu Kuba.','Cześć, tu Ola.','Cześć, tu Adam.'],
 nazwa:n=>n.replace(/ \(.*?\)/g,''),
 serie:n=>n+(n===1?' seria':n<5?' serie':' serii'),
 zakres:(r,s)=>(r[0]===r[1]?r[0]:r[0]+' do '+r[1])+(s?' sekund':' powtórzeń'),
 klucz:t=>String(t).toLowerCase().replace(/[.,!?:;„”]+/g,' ').replace(/\s+/g,' ').trim()};
