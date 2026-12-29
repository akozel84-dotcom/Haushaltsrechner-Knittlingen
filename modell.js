/* Knittlingen, Doppelhaushalt 2026/27. PDF-Seiten und Einheiten siehe unten.
   Alle Spalten laufen von 2026 bis 2030. Aufwendungen sind als Beträge erfasst. */
'use strict';
const Haushalt = (() => {
  const basis = {
    // Gesamtergebnishaushalt, PDF S. 43 und 45–48, Euro
    ertrag:    [30156900, 29030300, 29930700, 29770700, 29751700],
    transfers: [10470100, 11424800, 13490800, 13265800, 12566800],
    personal:  [8121050, 7907300, 7917800, 7999350, 8010450],
    sach:      [5400750, 4059900, 3941050, 4072400, 3925500],
    afa:       [2771950, 2391550, 2376650, 2357350, 2222450],
    sonstige:  [2746900, 2680250, 2709750, 2733500, 2697750],
    zinsen:    [509100, 543100, 527100, 509100, 533100],
    global:    [200000, 250000, 200000, 200000, 200000],
    gewerbe:   [8400000, 8400000, 10000000, 9000000, 9000000],
    reinigung: [530000, 542000, 540000, 542000, 540000],
    strom:     [266700, 264600, 264600, 264600, 264600],
    gas:       [17500, 17500, 17500, 17500, 17500],
    oel:       [247500, 247500, 247500, 247500, 247500],
    pellets:   [21000, 21000, 21000, 21000, 21000],
    // Erstattungen an andere Kita-Träger, S. 337
    kita:      [1940000, 2020000, 2020000, 2020000, 2020000],
    // Berechnungsanlage S. 689. Satz in Prozent.
    steuerkraft:[14186214, 15718057, 18640401, 17911729, 17013980],
    satz:      [36.50, 40.65, 41.20, 42.75, 42.00],
    // Unveränderte Finanzplanung, S. 58–61 und 637
    zahlung:   [1756900, 1568850, 498100, 344450, 1172000],
    tilgung:   [605000, 590000, 625000, 634000, 631000],
    investEin: [2632000, 5331000, 2870000, 1425000, 375000],
    investAus: [5450000, 10049000, 2216000, 1151000, 2161000],
    kredite:   [0, 3300000, 0, 0, 1200000],
    liquide:   [971713, 532563, 1059663, 1044113, 999113],
    minimum:   [483000, 516000, 536000, 550000, 559000]
  };
  const kosten = {transfers:'Transfers', personal:'Personal', sach:'Sach- und Dienstleistungen',
    afa:'Abschreibungen', sonstige:'Sonstiger Aufwand', zinsen:'Zinsen und Ähnliches'};
  const plan = [2026,2027,2028,2029,2030].map((jahr,i)=>{
    const p = {jahr};
    for (const [k,reihe] of Object.entries(basis)) p[k]=reihe[i];
    p.aufwand=Object.keys(kosten).reduce((s,k)=>s+p[k],0);
    p.ergebnis=p.ertrag-p.aufwand;
    p.energie=p.strom+p.gas+p.oel+p.pellets;
    return Object.freeze(p);
  });

  // Reihenfolge der sieben Eingaben im Szenarioformat 1.
  const standard = [100, 0, 0, 0, 0, 0, 0];
  const grenzen = p => [[0,100],[0,100],[0,100],[0,100],
    [-p.gewerbe,999999999],[-p.satz,100-p.satz],[-999999999,999999999]];

  // Intern bleiben die Eurobeträge bis zur Endsumme ungerundet.
  // Hundertstel Euro, Prozent bzw. Prozentpunkte ergeben 1/10000 Euro.
  function rechnen(p, eingaben) {
    const limits = grenzen(p);
    if (!Array.isArray(eingaben) || eingaben.length!==standard.length) return null;
    const werte=[];
    for (const [i,v] of eingaben.entries()){
      if (!Number.isFinite(v) || Math.abs(v*100-Math.round(v*100))>0.0001 ||
          v<limits[i][0]-1e-8 || v>limits[i][1]+1e-8) return null;
      werte.push(Math.round(v*100));
    }
    const [anteil, rein, energie, kita, steuer, kreis, extra] = werte;
    const teile=[p.global*(anteil-10000),p.reinigung*rein,p.energie*energie,
      p.kita*kita,steuer*100,-p.steuerkraft*kreis,extra*100];
    const summe=teile.reduce((a,b)=>a+b,0);
    const neu=p.ergebnis*10000+summe;
    const euro=n=>Math.sign(n)*Math.round(Math.abs(n)/100)/100 || 0;
    return {teile:teile.map(euro), delta:euro(summe), ergebnis:euro(neu),
      luecke:Math.max(0,-euro(neu))};
  }
  return {plan, kosten, standard, grenzen, rechnen};
})();
if (typeof module !== 'undefined') module.exports=Haushalt;
