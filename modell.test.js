'use strict';
// Mit „node --test modell.test.js“ ausführen. Keine Zusatzpakete nötig.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {plan,standard,rechnen}=require('./modell.js');
const p=plan[1];

test('Ordentliche Ergebnisse entsprechen dem Haushaltsplan S. 48',()=>{
  const ergebnisse=[137050,23400,-1032450,-1166800,-204350];
  plan.forEach((jahr,i)=>{
    const erg=rechnen(jahr,standard);
    assert.equal(erg.ergebnis,ergebnisse[i]);
    assert.equal(erg.luecke,Math.max(0,-ergebnisse[i]));
    assert.deepEqual(erg.teile,[0,0,0,0,0,0,0]);
  });
});
test('Globaler Minderaufwand ist schon im Plan enthalten',()=>{
  assert.equal(rechnen(p,[0,0,0,0,0,0,0]).ergebnis,-226600);
  assert.equal(rechnen(p,[80,0,0,0,0,0,0]).luecke,26600);
  assert.equal(rechnen(p,[90.64,0,0,0,0,0,0]).ergebnis,0);
});
test('Ein Prozentpunkt Kreisumlage wirkt in beide Richtungen',()=>{
  assert.equal(rechnen(p,[100,0,0,0,0,-1,0]).ergebnis,180580.57);
  assert.equal(rechnen(p,[100,0,0,0,0,1,0]).luecke,133780.57);
  assert.equal(rechnen(p,[100,0,0,0,0,0.5,0]).ergebnis,-55190.29);
});
test('Einsparbeispiel 2027 und Abweichungen in Euro',()=>{
  const v=rechnen(p,[100,5,5,1,0,0,0]);
  assert.deepEqual(v.teile,[0,27100,27530,20200,0,0,0]);
  assert.equal(v.ergebnis,98230);
  assert.equal(rechnen(p,[100,5,5,1,-100000,0,1770]).ergebnis,0);
  assert.equal(rechnen(p,[100,0,0,0,12345.67,0,-10]).ergebnis,35735.67);
});
test('Unvollständige und unplausible Werte ergeben keine scheinbare Null',()=>{
  for(const z of [null,[],[100,0], [100,0,0,null,0,0,0],[100,-2,0,0,0,0,0],
    [100,0,0,0,-8400001,0,0],[100,0,0,0,0,60,0],[101,0,0,0,0,0,0],
    [100,0,0,0,'10',0,0],[100,0,0,0,Infinity,0,0],[0,0,0,0,0,0,1.001]]) {
    assert.equal(rechnen(p,z),null);
  }
  assert.equal(rechnen(p,[0,0,0,0,0,0,0]).delta,-250000);
});
test('Liquidität mit Vorjahresermächtigungen 2026',()=>{
  let anfang=1742813;
  for(const j of plan){
    const uebertrag=j.jahr===2026?895000:0;
    anfang+=j.zahlung-j.tilgung+j.investEin-j.investAus+j.kredite+uebertrag;
    assert.equal(j.liquide,anfang);
  }
  assert.equal(p.liquide-p.minimum,16563);
});
