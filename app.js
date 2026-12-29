'use strict';
(() => {
  const {plan,kosten,typen,format,leer,neu,lesen,rechnen,importieren}=Haushalt;
  const $=id=>document.getElementById(id);
  const number=new Intl.NumberFormat('de-DE',{maximumFractionDigits:2});
  const decimal=new Intl.NumberFormat('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2});
  const euro=(ct,signed=false)=>ct==null?'–':(ct>0&&signed?'+':'')+
    (ct%100===0?number:decimal).format(ct/100).replace('-','−')+' €';
  const farbe=v=>v<0?'neg':v>0?'pos':'flat';
  const text=(id,t)=>{$(id).textContent=t};
  const escaped=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const label={ergebnis:'Ordentliches Ergebnis',saldo:'Finanzsaldo des Jahres',liquide:'Liquide Eigenmittel am Jahresende'};
  let jahr=1, daten=neu(), modus='ergebnis', eingabefeld=null;
  const verlauf=[];
  function hinweis(m=''){
    text('notice',m);$('notice').hidden=!m;
  }
  function merken(feld=null){
    if(feld && eingabefeld===feld)return;
    eingabefeld=feld;
    verlauf.push({jahr,daten:daten.map(arr=>arr.map(r=>({...r})))});
    if(verlauf.length>20)verlauf.shift();
    $('undo').disabled=false;
    hinweis();
  }
  function zeile(name,inhalt,cls='',art=''){
    return '<div class="datum '+art+'"><span>'+name+'</span><b class="'+cls+'">'+inhalt+'</b></div>';
  }
  function tabelle(titel,kopf,rows){
    return '<table aria-label="'+titel+'"><thead><tr>'+kopf.map(h=>'<th scope="col">'+h+'</th>').join('')+
      '</tr></thead><tbody>'+rows.map((reihe,i)=>'<tr class="'+(i===jahr?'active':'')+'">'+
        reihe.map((z,j)=>j===0?'<th scope="row">'+z+'</th>':'<td data-label="'+kopf[j]+'">'+z+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  }
  function wechseln(i){
    if(jahr!==i){jahr=i;hinweis();anzeigen()}
    $('years').scrollIntoView({block:'nearest'});
  }
  function jahre(){
    $('years').innerHTML=plan.map(p=>'<button>'+p.jahr+'</button>').join('');
    Array.from($('years').children).forEach((el,i)=>el.onclick=()=>wechseln(i));
    $('chart').innerHTML=plan.map(p=>'<button class="chartrow"><span>'+p.jahr+
      '</span><span class="track" aria-hidden="true"><i></i><i></i></span><b class="amount"></b></button>').join('');
    Array.from($('chart').children).forEach((el,i)=>el.onclick=()=>wechseln(i));
    for(const btn of $('mode').children)btn.onclick=()=>{modus=btn.dataset.mode;aktualisieren()};
  }
  function diagramm(werte){
    for(const btn of $('mode').children)btn.setAttribute('aria-pressed',btn.dataset.mode===modus);
    text('scope',label[modus]+' in Euro. Jahr zum Bearbeiten auswählen.');
    const zahlen=plan.map(p=>p[modus]*100).concat(werte.map(r=>r[modus]));
    const links=Math.abs(Math.min(0,...zahlen)), rechts=Math.max(0,...zahlen);
    const breite=links+rechts||1;
    const nullpunkt=links/breite*100;
    $('chart').style.setProperty('--zero',nullpunkt+'%');
    plan.forEach((p,i)=>{
      const b=$('years').children[i], r=werte[i], row=$('chart').children[i];
      b.setAttribute('aria-pressed',i===jahr);
      b.classList.toggle('edited',r.anzahl>0);
      b.classList.toggle('pending',r.offen>0);
      b.setAttribute('aria-label',p.jahr+(r.offen?' mit offener Eingabe':r.anzahl?' geändert':' laut Plan'));
      row.setAttribute('aria-pressed',i===jahr);
      const n=row.lastElementChild;
      n.textContent=euro(r[modus],modus!=='liquide');
      n.className='amount '+farbe(r[modus]);
      row.title=p.jahr+' · Plan '+euro(p[modus]*100,modus!=='liquide')+' · Szenario '+n.textContent;
      row.setAttribute('aria-label',row.title);
      row.querySelectorAll('i').forEach((bar,j)=>{
        const v=j?r[modus]:p[modus]*100;
        bar.style.left=(nullpunkt+Math.min(0,v/breite*100))+'%';
        bar.style.width=(Math.abs(v)/breite*100)+'%';
      });
    });
  }

  function karte(r,i){
    const el=$('position').content.firstElementChild.cloneNode(true);
    const feld=k=>el.querySelector('[data-key="'+k+'"]');
    const nummer='Position '+(i+1);
    el.querySelector('h3').textContent=nummer;
    el.setAttribute('aria-label',nummer);
    const remove=el.querySelector('.remove');
    remove.setAttribute('aria-label',nummer+' entfernen');
    remove.onclick=()=>{
      merken();
      daten[jahr].splice(i,1);
      if(!daten[jahr].length)daten[jahr].push(leer());
      anzeigen();
      const danach=$('controls').children[Math.min(i,daten[jahr].length-1)];
      danach.querySelector('[data-key="name"]').focus({preventScroll:true});
      danach.scrollIntoView({block:'nearest'});
    };
    for(const k of ['name','betrag','zahlung']){
      const input=feld(k);
      input.value=r[k];input.id=k+'-'+i;
      input.oninput=()=>{merken(input);r[k]=input.value;aktualisieren()};
      input.onblur=()=>{
        eingabefeld=null;
        if(k!=='name' && lesen(input.value)!==null){
          input.value=r[k]=number.format(lesen(input.value)/100);
        }
      };
      if(k==='name')continue;
      const box=input.closest('.money');
      box.querySelector('label').htmlFor=input.id;
      box.querySelector('.sign').onclick=()=>{
        merken();
        const s=r[k].trim();
        input.value=r[k]=/^[−-]/.test(s)?s.slice(1):'-'+s.replace(/^\+/,'');
        input.focus();
        input.setSelectionRange(input.value.length,input.value.length);
        aktualisieren();
      };
    }
    const checks=el.querySelectorAll('[data-side]');
    function auswahl(){
      for(const check of checks) check.checked=r[check.dataset.side]===check.value;
      el.querySelector('.split').hidden=!(r.ergebnis&&r.finanz);
      feld('getrennt').checked=r.getrennt;
      el.querySelector('.extra').hidden=!r.getrennt;
      el.querySelector('.first-label').textContent=r.getrennt?'Ergebnisbetrag':'Betrag';
      feld('betrag').value=r.betrag;
      feld('zahlung').value=r.zahlung;
    }
    for(const check of checks)check.onchange=()=>{
      merken();
      r[check.dataset.side]=check.checked?check.value:'';
      if(r.getrennt&&(!r.ergebnis||!r.finanz)){
        if(r.finanz)r.betrag=r.zahlung;
        r.getrennt=false;r.zahlung='';
      }
      auswahl();aktualisieren();
    };
    feld('getrennt').onchange=()=>{
      merken();
      r.getrennt=feld('getrennt').checked;
      r.zahlung=r.getrennt?r.betrag:'';
      auswahl();aktualisieren();
      if(r.getrennt){feld('zahlung').focus();feld('zahlung').select()}
    };
    auswahl();
    const fehler=el.querySelector('.error'),wirkung=el.querySelector('.impact');
    const [e,f]=wirkung.querySelectorAll('b');
    fehler.id='fehler-'+i;
    feld('betrag').setAttribute('aria-describedby',fehler.id);
    feld('zahlung').setAttribute('aria-describedby',fehler.id);
    el.anzeigen=v=>{
      const msg=v.fehler||'';
      if(fehler.textContent!==msg)fehler.textContent=msg;
      el.classList.toggle('offen',!!msg);
      feld('betrag').setAttribute('aria-invalid',v.feld==='betrag');
      feld('zahlung').setAttribute('aria-invalid',v.feld==='zahlung');
      wirkung.hidden=!!(v.leer||v.fehler);
      if(wirkung.hidden)return;
      e.textContent=r.ergebnis?euro(v.e,true):'–';e.className=farbe(v.e);
      f.textContent=r.finanz?euro(v.f,true):'–';f.className=farbe(v.f);
    };
    return el;
  }

  function anzeigen(){
    eingabefeld=null;
    const p=plan[jahr];
    text('controlsTitle','Positionen '+p.jahr);
    text('period',(jahr<2?'Haushaltsplan ':'Finanzplanung ')+p.jahr+' · Änderungen zum Plan');
    text('costTitle','Aufwendungen laut Plan '+p.jahr);
    $('controls').replaceChildren(...daten[jahr].map(karte));
    $('costList').innerHTML=Object.entries(kosten).map(([k,name])=>
      '<div class="cost"><div class="row"><span>'+name+'</span><b>'+euro(p[k]*100)+'</b></div>'+
      '<div><i style="width:'+100*p[k]/p.aufwand+'%"></i></div></div>').join('')+
      zeile('Aufwendungen gesamt',euro(p.aufwand*100),'','total');
    aktualisieren();
  }
  function zusammenfassung(p,r){
    const art=(k)=>zeile(typen[k],euro(r.aenderung[k],true));
    const delta=(k,v)=>zeile(k,euro(v,true),farbe(v),'total');
    text('effectsTitle','Änderungen '+p.jahr);
    $('breakdown').innerHTML='<h3>Ergebnishaushalt</h3>'+art('ertrag')+art('aufwand')+delta('Wirkung aufs Ergebnis',r.e)+
      '<h3>Finanzhaushalt</h3>'+art('einzahlung')+art('auszahlung')+delta('Wirkung auf den Finanzsaldo',r.f)+
      '<h3>Liquidität</h3>'+zeile('Jahresende laut Plan',euro(p.liquide*100))+
      zeile('Änderungen aus Vorjahren',euro(r.vorjahre,true))+
      zeile('Zahlungsänderung '+p.jahr,euro(r.f,true))+
      zeile('Neuer Endbestand',euro(r.liquide),farbe(r.liquide),'total');
    const m=$('hint');
    m.classList.toggle('under',r.abstand<0);
    m.textContent=r.abstand===0?'Der Endbestand entspricht der geplanten Mindestliquidität.':
      'Der Endbestand liegt '+euro(Math.abs(r.abstand))+(r.abstand<0?' unter':' über')+
      ' der geplanten Mindestliquidität von '+euro(p.minimum*100)+'.';
  }
  function aktualisieren(){
    let alle;
    try{alle=rechnen(daten)}catch(err){
      if(!(err instanceof RangeError))throw err;
      $('blocker').hidden=false;text('blocker','Die Summe ist zu groß. Bitte die Beträge verringern.');
      document.body.classList.add('overflow');
      $('print').disabled=$('save').disabled=true;
      return;
    }
    document.body.classList.remove('overflow');
    $('print').disabled=$('save').disabled=false;
    const p=plan[jahr],r=alle[jahr];
    const offen=alle.flatMap((v,i)=>v.offen?[plan[i].jahr]:[]);
    $('blocker').hidden=!offen.length;
    text('blocker',offen.length?'Offene Positionen in '+offen.join(', ')+'. Nur vollständige Positionen sind eingerechnet.':'');
    r.rows.forEach((v,i)=>$('controls').children[i].anzeigen(v));
    for(const [id,v] of Object.entries({total:r.ergebnis,base:p.ergebnis*100,diff:r.e,
      balance:r.saldo,fbase:p.saldo*100,fdiff:r.f,miniE:r.ergebnis,miniF:r.saldo})){
      text(id,euro(v,true));$(id).classList.toggle('long',$(id).textContent.length>13);
    }
    $('reset').disabled=!r.anzahl&&!r.offen&&r.rows.length===1;
    $('undo').disabled=!verlauf.length;
    diagramm(alle);
    zusammenfassung(p,r);
    $('overview').innerHTML=tabelle('Jahresergebnisse und Finanzierung in Euro',
      ['Jahr','Änderung Ergebnis','Ergebnis neu','Änderung Finanzsaldo','Finanzsaldo neu','Liquide Mittel zum Jahresende'],
      alle.map((v,i)=>[plan[i].jahr,euro(v.e,true),'<b>'+euro(v.ergebnis,true)+'</b>',euro(v.f,true),
        '<b>'+euro(v.saldo,true)+'</b>',euro(v.liquide)]));
    $('cash').innerHTML=tabelle('Finanzplan und Liquidität in Euro',
      ['Jahr','Investitionssaldo laut Plan','Neue Kredite laut Plan','Endbestand laut Plan','Endbestand neu','Abstand zum Minimum'],
      plan.map((q,i)=>[q.jahr,euro((q.investEin-q.investAus)*100),euro(q.kredite*100),euro(q.liquide*100),
        euro(alle[i].liquide),euro(alle[i].abstand,true)]));
    mini();
  }
  // Nur die Druckansicht benötigt die ausgeschriebenen Positionen aller Jahre.
  window.addEventListener('beforeprint',()=>{
    if(document.body.classList.contains('overflow'))return;
    const alle=rechnen(daten);
    const art=(k,ct)=>k?typen[k]+'<br>'+euro(ct,true):'–';
    $('printRows').innerHTML=alle.map((a,i)=>{
      const rows=a.rows.map((v,j)=>{
        if(v.leer)return '';
        const r=daten[i][j];
        const titel='<th scope="row">'+(escaped(r.name)||'Position '+(j+1))+'</th>';
        const innen=v.fehler?'<td colspan="4">Offen, nicht eingerechnet. '+v.fehler+'</td>':
          '<td>'+art(r.ergebnis,v.wert)+'</td><td>'+art(r.finanz,v.zahlung)+'</td>'+
          '<td>'+euro(v.e,true)+'</td><td>'+euro(v.f,true)+'</td>';
        return '<tr>'+titel+innen+'</tr>';
      }).join('');
      return !rows?'':'<table><thead><tr><th>Positionen '+plan[i].jahr+'</th><th>Ergebnishaushalt</th>'+
        '<th>Finanzhaushalt</th><th>Wirkung Ergebnis</th><th>Wirkung Finanzsaldo</th></tr></thead>'+
        '<tbody>'+rows+'<tr class="sum"><th scope="row">Änderung</th><td></td><td></td><td>'+
        euro(a.e,true)+'</td><td>'+euro(a.f,true)+'</td></tr></tbody></table>';
    }).join('');
  });
  window.addEventListener('afterprint',()=>{$('printRows').replaceChildren()});
  $('add').onclick=()=>{
    merken();
    const arr=daten[jahr];
    const r=leer();arr.push(r);
    const el=karte(r,arr.length-1);
    $('controls').append(el);
    aktualisieren();
    el.querySelector('input').focus({preventScroll:true});
    el.scrollIntoView({block:'center'});
  };
  $('reset').onclick=()=>{
    merken();daten[jahr]=[leer()];anzeigen();
    hinweis('Positionen für '+plan[jahr].jahr+' entfernt. „Rückgängig“ stellt sie wieder her.');
  };
  $('undo').onclick=()=>{
    const alt=verlauf.pop();
    if(!alt)return;
    jahr=alt.jahr;daten=alt.daten;hinweis();anzeigen();
  };
  $('print').onclick=()=>window.print();
  $('save').onclick=()=>{
    const json=JSON.stringify({format,jahr,daten},null,2);
    const url=URL.createObjectURL(new Blob([json],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;
    a.download='Knittlingen-Szenario-'+new Date().toISOString().slice(0,10)+'.json';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),20000);
    hinweis('Die Datei enthält alle fünf Jahre. Mit „Laden“ öffnest du das Szenario später wieder.');
  };
  $('open').onclick=()=>$('file').click();
  $('file').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    e.target.value='';
    let gelesen;
    try{gelesen=importieren(JSON.parse(await f.text()))}
    catch{
      hinweis('Diese Datei passt nicht zum Rechner. Wähle eine hier gespeicherte JSON-Datei. Deine Eingaben bleiben erhalten.');
      return;
    }
    merken();jahr=gelesen.jahr;daten=gelesen.daten;anzeigen();
    hinweis(gelesen.alt?'Version 1 geladen. Je Jahr wurde der Saldo der Ergebnisänderungen übernommen. Die alte Datei enthält keine Zahlungsänderungen. Die Zuordnung zu Ertrag oder Aufwand kannst du anpassen.':
      'Alle fünf Jahre geladen. Mit „Rückgängig“ erhältst du den vorigen Stand.');
  };
  function mini(){
    $('mini').hidden=document.querySelector('.summary').getBoundingClientRect().bottom>0 ||
      document.querySelector('.edit').getBoundingClientRect().bottom<60;
  }
  jahre();anzeigen();
  window.addEventListener('scroll',mini,{passive:true});
  window.addEventListener('resize',mini);
})();
