'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const h=require('./modell.js');
const {leer,neu,lesen,rechnen,importieren}=h;
function position(betrag,ergebnis='',finanz='',zahlung=null){
  return {...leer(),betrag,ergebnis,finanz,getrennt:zahlung!==null,zahlung:zahlung??''};
}
function jahr(...rows){
  const daten=neu();daten[1]=rows;
  return rechnen(daten)[1];
}
test('Start ohne Beispieldaten, beide Planwerte für die fünf Jahre',()=>{
  const daten=neu();
  assert.ok(daten.every(a=>a.length===1 && Object.values(a[0]).every(v=>!v)));
  const gruppe=rechnen(daten);
  assert.deepEqual(gruppe.map(q=>q.ergebnis/100),[137050,23400,-1032450,-1166800,-204350]);
  assert.deepEqual(gruppe.map(q=>q.saldo/100),[-1666100,-439150,527100,-15550,-45000]);
  assert.deepEqual(gruppe.map(q=>q.liquide/100),[971713,532563,1059663,1044113,999113]);
  let anfang=1742813;
  for(const p of h.plan){
    anfang+=p.saldo+(p.jahr===2026?895000:0);
    assert.equal(p.liquide,anfang);
  }
});
test('Alle Einzel- und Doppelkombinationen mit Erhöhung und Minderung',()=>{
  for(const [e,ve] of [['',0],['aufwand',-1],['ertrag',1]]){
    for(const [f,vf] of [['',0],['auszahlung',-1],['einzahlung',1]]){
      if(!e&&!f)continue;
      for(const v of [12345,-12345,0]){
        const r=jahr(position((v/100).toFixed(2),e,f));
        assert.equal(r.ergebnis,2340000+ve*v);
        assert.equal(r.saldo,-43915000+vf*v);
        assert.equal(r.anzahl,1);
      }
    }
  }
});
test('Abweichender Finanzbetrag und mehrere frei benannte Positionen',()=>{
  const r=jahr(position('1.000,25','aufwand','auszahlung','10.000,75'),
    position('100,25','ertrag'),position('500,75','','einzahlung'));
  assert.equal(r.e,-90000);assert.equal(r.f,-950000);
  assert.equal(r.ergebnis,2250000);assert.equal(r.saldo,-44865000);
  assert.equal(r.abstand,706300);
  assert.deepEqual(r.aenderung,{aufwand:100025,ertrag:10025,auszahlung:1000075,einzahlung:50075});
});
test('Zahlungen gehen einmal in den Saldo ein und bleiben im Bestand',()=>{
  const d=neu();
  d[1]=[position('25.000','aufwand','auszahlung')];
  d[3]=[position('15.000','','einzahlung')];
  const a=rechnen(d);
  assert.equal(a[1].abstand,-843700);
  assert.equal(a[2].liquide,103466300);
  assert.equal(a[2].f,0);assert.equal(a[2].e,0);
  assert.equal(a[3].vorjahre,-2500000);
  assert.equal(a[4].liquide,98911300);
});
test('Beliebig erweiterbare Liste und Summen in Cent',()=>{
  const rows=Array.from({length:1500},(_,i)=>({...position('0,01','ertrag'),name:'Nr. '+i}));
  assert.equal(jahr(...rows).e,1500);
});
test('Deutsche Zahleneingabe, Minus und Null',()=>{
  for(const [txt,n] of [['1.234.567,89',123456789],['−1.200',-120000],['+0,05',5],
    [',5',50],['-.99',-99],['000',0],['10.32',1032],[' -0 ',0]])assert.equal(lesen(txt),n);
  for(const v of ['',null,'e6','+','-','1,234','-1.23.456','099,3,7','0x10','1e9'])assert.equal(lesen(v),null);
});
test('Leere und unvollständige Einträge unterscheiden',()=>{
  const r=jahr(leer(),position('','aufwand'),position('200'),position('300','ertrag','einzahlung',''),
    position('Text','aufwand'),position('0','aufwand'));
  assert.equal(r.anzahl,1);assert.equal(r.offen,4);
  assert.equal(r.e,0);assert.equal(r.f,0);
});
test('Rundreise einer Datei mit freien Texten, geteilten Werten und Entwürfen',()=>{
  const daten=neu();
  daten[1]=[{...position('500','ertrag','einzahlung','0'),name:'Änderung A & B <C>'},position('-')];
  const obj=importieren(JSON.parse(JSON.stringify({format:h.format,jahr:1,daten})));
  assert.deepEqual(obj.daten,daten);
  assert.equal(rechnen(obj.daten)[1].e,50000);
  assert.equal(rechnen(obj.daten)[1].f,0);
  daten[0][0].finanz='weg';
  assert.throws(()=>importieren({format:h.format,jahr:0,daten}));
  assert.throws(()=>importieren({format:h.format,jahr:0,daten:[]}));
  assert.throws(()=>importieren({format:'falsch',jahr:0,daten:neu()}));
});
test('Alte Dateien übernehmen nur die Ergebnisänderung, ohne erfundene Zahlungen',()=>{
  const daten=h.plan.map(()=>[100,0,0,0,0,0,0]);
  daten[1][5]=-1;
  daten[3][0]=50;
  const obj=importieren({format:'Knittlingen-2026-2030-v1',jahr:1,daten});
  const a=rechnen(obj.daten);
  assert.equal(a[1].ergebnis,18058057);
  assert.equal(a[3].e,-10000000);
  assert.ok(a.every(r=>r.f===0));
  assert.equal(a[0].anzahl,0);
});
