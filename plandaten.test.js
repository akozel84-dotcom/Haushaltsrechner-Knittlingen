'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {plan}=require('./modell.js');
const {ertraege,sonder,stellen,abgleich,investitionen}=require('./plandaten.js');
const sum=(rows,j,col)=>rows.reduce((n,r)=>n+r[col][j],0);

test('Nummern, Quellen und Beträge der fünf Planjahre',()=>{
  for(const [rows,n,len] of [[stellen,209,8],[abgleich,2,4],[investitionen,65,12]]){
    assert.equal(rows.length,n);
    assert.equal(new Set(rows.map(r=>r[0])).size,n);
    for(const [nr,name,s,...werte] of rows){
      assert.ok(/^\d+$/.test(nr)&&nr.length===len&&name.length>0&&s>=78&&s<=627);
      for(const row of werte.flatMap(v=>Array.isArray(v)?[v]:Object.values(v))){
        assert.equal(row.length,5);
        assert.ok(row.every(n=>Number.isSafeInteger(n)&&n>=0));
      }
    }
  }
});
for(const [j,p] of plan.entries()){
  test(p.jahr+' · Gesamtergebnis und Abgleich mit den Kostenstellen',()=>{
    assert.equal(sum(ertraege,j,1),p.ertrag);
    assert.equal(p.ergebnis+sonder[j],[637050,273400,-782450,-916800,45650][j]);
    assert.equal(sum(stellen,j,5),sum(stellen,j,6));
    assert.equal(sum(stellen,j,3)+sum(abgleich,j,3),p.ertrag);
    assert.equal(sum(stellen,j,4)+sum(abgleich,j,4),p.aufwand);
    assert.equal(sum(abgleich,j,3)-sum(abgleich,j,4),[0,22500,17500,22500,22500][j]);
    const bad=stellen.find(s=>s[0]==='42400100');
    assert.equal(bad[3][j]+bad[5][j]-bad[4][j]-bad[6][j],[-630150,-524650,-524650,-524650,-380650][j]);
  });
  test(p.jahr+' · Investitionen ohne Doppelzählung der Verpflichtungsermächtigungen',()=>{
    for(const [nr,,,ein,aus,arten] of investitionen){
      let plus=0,minus=0;
      for(const [z,reihe] of Object.entries(arten)){
        if(Number(z)<6)plus+=reihe[j];
        else minus+=reihe[j];
      }
      assert.equal(plus,ein[j],nr);
      assert.equal(minus,aus[j],nr);
    }
    assert.equal(sum(investitionen,j,3),p.investEin);
    assert.equal(sum(investitionen,j,4),p.investAus);
    assert.equal(investitionen.filter(r=>r[4][j]>0).length,[62,50,47,47,48][j]);
    const halle=investitionen.find(s=>s[0]==='742410105000');
    assert.equal(halle[4][j],[100000,6900000,0,0,0][j]);
    assert.equal(halle[3][j],[0,3150000,1850000,0,0][j]);
  });
}
