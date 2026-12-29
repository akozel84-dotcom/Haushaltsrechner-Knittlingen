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
    // Gesamtfinanzhaushalt, PDF S. 57–61 und 637
    laufAus:   [27246900, 26615350, 28586500, 28580150, 27733600],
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
    p.einzahlung=p.laufAus+p.zahlung+p.investEin+p.kredite;
    p.auszahlung=p.laufAus+p.investAus+p.tilgung;
    // Zeile 36, ohne die gesondert ausgewiesenen Vorjahresermächtigungen.
    p.saldo=p.einzahlung-p.auszahlung;
    return Object.freeze(p);
  });

  // Nur für zuvor gespeicherte Dateien aus Version 1.
  const standard = [100, 0, 0, 0, 0, 0, 0];
  const grenzen = p => [[0,100],[0,100],[0,100],[0,100],
    [-p.gewerbe,999999999],[-p.satz,100-p.satz],[-999999999,999999999]];

  // Intern bleiben die Eurobeträge bis zur Endsumme ungerundet.
  // Hundertstel Euro, Prozent bzw. Prozentpunkte ergeben 1/10000 Euro.
  function altRechnen(p, eingaben) {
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
  // Version 2. Alle Auswirkungen sowie die Jahreswerte im Ergebnisobjekt sind Cent.
  const format='Knittlingen-2026-2030-v2';
  const typen = Object.freeze({aufwand:'Aufwendungen',ertrag:'Erträge',
    auszahlung:'Auszahlungen',einzahlung:'Einzahlungen'});
  const leer=()=>({name:'',betrag:'',ergebnis:'',finanz:'',getrennt:false,zahlung:''});
  const neu=()=>plan.map(()=>[leer()]);
  function lesen(eingabe) {
    if(typeof eingabe!=='string')return null;
    let s=eingabe.trim().replace(/−/g,'-');
    if(/^[+-]?\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(s)) s=s.replaceAll('.','');
    if(!/^[+-]?(?:\d+(?:[,.]\d{1,2})?|[,.]\d{1,2})$/.test(s))return null;
    const [euro,cent='']=s.replace(/^[+-]/,'').split(/[,.]/);
    const wert=Number(euro)*100+Number(cent.padEnd(2,'0'));
    if(!Number.isSafeInteger(wert)||wert>9999999999999)return null;
    return (s.startsWith('-')?-wert:wert)||0;
  }
  function gueltigeForm(r){
    return r && typeof r.name==='string' && typeof r.betrag==='string' &&
      typeof r.zahlung==='string' && typeof r.getrennt==='boolean' &&
      ['','aufwand','ertrag'].includes(r.ergebnis) &&
      ['','auszahlung','einzahlung'].includes(r.finanz) &&
      (!r.getrennt || !!(r.ergebnis && r.finanz));
  }
  function istLeer(r){
    return !r.name.trim()&&!r.betrag.trim()&&!r.ergebnis&&!r.finanz&&!r.getrennt;
  }
  function wirkung(r){
    if(!gueltigeForm(r)) throw Error('Ungültige Position');
    if(istLeer(r))return {leer:true};
    const wert=lesen(r.betrag);
    const zahlung=r.getrennt?lesen(r.zahlung):wert;
    if(wert===null || zahlung===null) {
      const feld=wert===null?'betrag':'zahlung';
      const ziel=r.getrennt?(feld==='zahlung'?' im Finanzhaushalt':' im Ergebnishaushalt'):'';
      return {feld,fehler:!r[feld].trim()?'Betrag'+ziel+' fehlt.':
        'Betrag'+ziel+' prüfen. Bis zu elf Eurostellen und zwei Nachkommastellen sind möglich.'};
    }
    if(!r.ergebnis&&!r.finanz)return {fehler:'Bitte mindestens eine Art ankreuzen.'};
    const e=r.ergebnis==='aufwand'?-wert:r.ergebnis==='ertrag'?wert:0;
    const f=r.finanz==='auszahlung'?-zahlung:r.finanz==='einzahlung'?zahlung:0;
    return {e:e||0,f:f||0,wert,zahlung};
  }
  function summe(a,b){
    const c=a+b;
    if(!Number.isSafeInteger(c))throw RangeError('Gesamtbetrag zu hoch.');
    return c;
  }
  function rechnen(daten){
    let vorjahre=0;
    return plan.map((p,i)=>{
      const rows=daten[i].map(wirkung);
      const aenderung={aufwand:0,ertrag:0,auszahlung:0,einzahlung:0};
      let anzahl=0,offen=0;
      rows.forEach((v,j)=>{
        if(v.leer)return;
        if(v.fehler){offen++;return}
        anzahl++;
        const {ergebnis,finanz}=daten[i][j];
        if(ergebnis)aenderung[ergebnis]=summe(aenderung[ergebnis],v.wert);
        if(finanz)aenderung[finanz]=summe(aenderung[finanz],v.zahlung);
      });
      const e=summe(aenderung.ertrag,-aenderung.aufwand);
      const f=summe(aenderung.einzahlung,-aenderung.auszahlung);
      const ergebnis=summe(p.ergebnis*100,e);
      const saldo=summe(p.saldo*100,f);
      const kumuliert=summe(vorjahre,f);
      const liquide=summe(p.liquide*100,kumuliert);
      const abstand=summe(liquide,-p.minimum*100);
      const jahr={rows,anzahl,offen,aenderung,e,f,ergebnis,saldo,liquide,vorjahre,abstand};
      vorjahre=kumuliert;
      return jahr;
    });
  }

  // Nicht zahlungswirksame Altdateien enthalten nur eine Ergebnissimulation.
  // Importiere die gerundete Gesamtwirkung genau einmal pro Jahr.
  function importieren(raw){
    if(!raw || !Number.isInteger(raw.jahr)||!plan[raw.jahr]||
      !Array.isArray(raw.daten)||raw.daten.length!==plan.length)throw Error('Datei passt nicht');
    let daten;
    const alt=raw.format==='Knittlingen-2026-2030-v1';
    if(alt){
      daten=raw.daten.map((v,i)=>{
        const altwert=altRechnen(plan[i],v);
        if(!altwert)throw Error('Ungültige Werte');
        const delta=Math.round(altwert.ergebnis*100)-plan[i].ergebnis*100;
        if(!delta)return [leer()];
        return [{...leer(),name:'Saldo aus Version 1',betrag:(Math.abs(delta)/100).toFixed(2).replace('.',','),
          ergebnis:delta<0?'aufwand':'ertrag'}];
      });
    }else if(raw.format===format){
      daten=raw.daten.map(arr=>{
        if(!Array.isArray(arr))throw Error('Ungültiges Jahr');
        return arr.length?arr.map(r=>{
          if(!gueltigeForm(r))throw Error('Ungültige Felder');
          return {name:r.name,betrag:r.betrag,ergebnis:r.ergebnis,finanz:r.finanz,
            getrennt:r.getrennt,zahlung:r.getrennt?r.zahlung:''};
        }):[leer()];
      });
    }else throw Error('Falsches Format');
    rechnen(daten);
    return {jahr:raw.jahr,daten,alt};
  }
  return {plan,kosten,typen,format,leer,neu,lesen,wirkung,rechnen,importieren};
})();
if(typeof module!=='undefined')module.exports=Haushalt;
