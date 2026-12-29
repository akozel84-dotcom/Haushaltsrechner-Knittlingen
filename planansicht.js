'use strict';
// Die Planansichten lesen ausschließlich den Kernhaushalt. Änderungen bleiben im Rechner.
function planansicht(wechseln,mini){
  const $=id=>document.getElementById(id);
  const {plan,kosten}=Haushalt;
  const {ertraege,sonder,stellen,abgleich,investitionen}=Plandaten;
  const zahlen=new Intl.NumberFormat('de-DE');
  const euro=n=>zahlen.format(n).replace('-','−')+' €';
  const saldotext=n=>(n>0?'+':'')+euro(n);
  const farbe=n=>n<0?'neg':n>0?'pos':'flat';
  const saldo=n=>`<b class="${farbe(n)}">${saldotext(n)}</b>`;
  const prozent=(v,max)=>v>0&&v<max*.0005?'unter 0,1 %':(100*v/(max||1)).toFixed(1).replace('.',',')+' %';
  const summe=reihe=>reihe.reduce((s,n)=>s+n,0);
  const gesamt=(liste,key)=>summe(liste.map(w=>w[key]));
  const farben=['#007b72','#335e93','#da943c','#845c9c','#4e9eac','#ae513d','#717b42','#678394'];
  const pdf='https://www.knittlingen.de/fileadmin/Dateien/Cross7/Startseite/Verwaltung_%26_Service/Haushalt_und_Rechnungsabschluss/Haushaltssatzung_2026_und_2027_mit_Finanzplanung_2025_bis_2030.pdf';
  const quelle=s=>`<a href="${pdf}#page=${s}" target="_blank" rel="noopener noreferrer">PDF ab S. ${s}</a>`;
  const meter=(v,max)=>`<span class="meter" aria-hidden="true"><i style="width:${100*v/(max||1)}%"></i></span>`;
  const kpi=(titel,wert)=>`<div><span>${titel}</span>${wert}</div>`;
  const wert=(label,n)=>`<div class="datum"><span>${label}</span><b>${euro(n)}</b></div>`;
  const bereiche={11:'Innere Verwaltung',12:'Sicherheit und Ordnung',21:'Schulen',25:'Museen und Archiv',26:'Musik',27:'Bibliotheken',
    28:'Kulturförderung',29:'Kirchen',31:'Soziale Hilfen',36:'Kinder, Jugend und Familie',42:'Sport und Bäder',51:'Räumliche Planung',
    52:'Bauen und Wohnen',53:'Ver- und Entsorgung',54:'Verkehr und ÖPNV',55:'Natur, Friedhöfe und Forst',57:'Wirtschaft und Tourismus',61:'Allgemeine Finanzwirtschaft'};
  for(const [nr,name] of Object.entries(bereiche))$('bereich').add(new Option(nr+' · '+name,nr));
  let jahr=1,trend='ergebnis';
  const tabs=[...$('bereiche').querySelectorAll('a')];
  const ansicht=()=>tabs.find(a=>a.hash===location.hash)?.hash.slice(1)||'rechner';
  function paar(el,namen,werte){
    const max=Math.max(...werte);
    $(el).innerHTML=werte.map((n,i)=>`<div><span>${namen[i]}</span>${meter(n,max)}<b>${euro(n)}</b></div>`).join('');
  }
  function verteilung(titel,daten,total,link=''){
    daten.sort((a,b)=>b[1]-a[1]);
    let grad=0;
    const ring=daten.map(([,wert],i)=>{
      const start=grad;
      grad+=wert/total*100;
      return `${farben[i]} ${start}% ${grad}%`;
    }).join(',');
    return `<section class="panel donutPanel">
      <div class="donutHead"><div><h2>${titel}</h2><strong>${euro(total)}</strong></div>
        <div class="ring" aria-hidden="true" style="background:conic-gradient(${ring})"></div></div>
      ${daten.map(([name,n],i)=>`<div class="segment" style="--segment:${farben[i]}">
        <span>${name}</span><span>${prozent(n,total)}</span><b>${euro(n)}</b>${meter(n,total)}</div>`).join('')}${link}
    </section>`;
  }
  const reihen={ergebnis:'Ordentliches Ergebnis',saldo:'Finanzsaldo',investAus:'Investitionsauszahlungen',liquide:'Liquide Mittel zum Jahresende'};
  function jahresgrafik(){
    const werte=plan.map(p=>p[trend]);
    const lo=Math.min(0,...werte), hi=Math.max(0,...werte), breite=hi-lo||1;
    const pos=v=>(v-lo)/breite*100;
    const istSaldo=['ergebnis','saldo'].includes(trend);
    $('trendPlot').innerHTML=plan.map((p,i)=>{
      const n=werte[i];
      return `<button aria-pressed="${i===jahr}" data-jahr="${i}"><span>${p.jahr}</span>
        <span class="hplot" style="--zero:${pos(0)}%" aria-hidden="true"><i class="${farbe(n)}" style="left:${pos(Math.min(n,0))}%;width:${Math.abs(n)*100/breite}%"></i></span>
        ${istSaldo?saldo(n):`<b>${euro(n)}</b>`}</button>`;
    }).join('');
    $('trendPrint').textContent=reihen[trend];
  }
  function plaene(p){
    $('planView').innerHTML=`
      <div class="kpis hero">
        ${kpi('Ordentliches Ergebnis',saldo(p.ergebnis))}
        ${kpi('Sonderergebnis',saldo(sonder[jahr]))}
        ${kpi('Gesamtergebnis',saldo(p.ergebnis+sonder[jahr]))}
      </div>
      <div class="pgrid">
        ${verteilung('Ordentliche Erträge',ertraege.map(([name,werte])=>[name,werte[jahr]]),p.ertrag)}
        ${verteilung('Ordentliche Aufwendungen',Object.entries(kosten).map(([k,name])=>[name,p[k]]),p.aufwand,'<p class="fine costJump">Welche Aufgaben stehen hinter den Ausgaben?</p><a class="detailLink" href="#kostenstellen">Zu den Kostenstellen →</a>')}
      </div>
      <div class="pgrid">
        <section class="panel fin">
          <h2>Finanzhaushalt ${p.jahr}</h2>
          <div class="cashGrid head"><span>Bereich</span><span>Einzahlungen</span><span>Auszahlungen</span><span>Saldo</span></div>
          ${[['Laufend',p.laufAus+p.zahlung,p.laufAus],['Investitionen',p.investEin,p.investAus],['Finanzierung',p.kredite,p.tilgung],
             ['Gesamt',p.einzahlung,p.auszahlung]].map(([label,plus,minus])=>`<div class="cashGrid">
             <span>${label}</span><span>${euro(plus)}</span><span>${euro(minus)}</span>${saldo(plus-minus)}</div>`).join('')}
          <p class="fine">Die Finanzierung umfasst Kreditaufnahmen und Tilgungen. Der Finanzsaldo entspricht der Veränderung des Finanzierungsmittelbestands.</p>
          <a class="detailLink" href="#investitionen">Investitionen im Detail →</a>
        </section>
        <section class="panel">
          <div class="row"><h2>Fünfjahresvergleich</h2><select id="trendWahl" aria-label="Kennzahl im Fünfjahresvergleich">${Object.entries(reihen).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select><span id="trendPrint"></span></div>
          <div id="trendPlot"></div>
          <p class="fine">2026 und 2027 sind Haushaltsansätze. Ab 2028 gilt die Finanzplanung. Ab 2027 ist die Abwasserbeseitigung als Eigenbetrieb geplant.</p>
        </section>
      </div>
      <p class="fine quellen">Ergebnishaushalt · ${quelle(43)} &nbsp; Finanzhaushalt · ${quelle(56)} &nbsp; Liquidität · ${quelle(637)}</p>`;
    $('trendWahl').value=trend;
    $('trendWahl').onchange=e=>{trend=e.target.value;jahresgrafik()};
    $('trendPlot').onclick=e=>{
      const btn=e.target.closest('button');
      if(btn){wechseln(Number(btn.dataset.jahr));$('years').children[jahr].focus({preventScroll:true})}
    };
    jahresgrafik();
  }

  // Haushaltswerte in Euro. Die internen Verrechnungen sind nur bei den Kostenstellen vorhanden.
  function posten(zeile,i){
    const [nr,name,seite,ein,aus,ie,ia]=zeile;
    const betrag=werte=>!werte?0:i===-1?summe(werte):werte[i];
    const internEin=Array.isArray(ie)?betrag(ie):0,internAus=betrag(ia);
    const plus=betrag(ein)+internEin,minus=betrag(aus)+internAus;
    const diff=plus-minus;
    const status=diff<0?'minus':diff>0?'plus':minus?'null':'leer';
    return {zeile,nr,name,seite,plus,minus,diff,status,internEin,internAus};
  }
  const norm=s=>s.toLowerCase().replaceAll('ß','ss').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
  function suche(el){
    const teile=norm($(el).value).split(' ');
    return w=>{
      const gruppe=w.nr.length===8?w.nr.slice(0,2):w.nr.slice(1,3);
      let feld=w.nr+' '+w.name+' '+bereiche[gruppe];
      if(/kiga|kita|kindergarten/i.test(feld))feld+=' Kita Kindergarten Kindertagesstätte';
      if(/DJF|Johannes-Faust/.test(feld))feld+=' DJF Johannes Faust Schule';
      if(/Schulhaus|Alte Schule/.test(feld))feld+=' Alte Schule Altes Schulhaus';
      if(w.nr==='11250000')feld+=' Technischer Dienst';
      const text=norm(feld);
      return teile.every(t=>text.includes(t));
    };
  }
  function investDetails(w){
    const arten={1:'Investitionszuwendungen',3:'Verkauf von Sachvermögen',4:'Verkauf von Finanzvermögen',
      7:'Grundstücke und Gebäude',8:'Baumaßnahmen',9:'Bewegliches Sachvermögen',10:'Erwerb von Finanzvermögen',11:'Investitionsförderung'};
    const alle=$('iauswahl').value==='zeit';
    const zeilen=Object.entries(w.zeile[5]).map(([nr,v])=>[nr,alle?summe(v):v[jahr]]).filter(([,n])=>n);
    return '<h3>Zusammensetzung '+(alle?'2026–2030':plan[jahr].jahr)+'</h3>'+
      zeilen.map(([nr,n])=>wert(arten[nr],nr<6?n:-n)).join('');
  }
  function verlauf(w,istStelle){
    const kopf=istStelle?['Erträge gesamt','Gesamtvolumen']:['Einzahlungen','Auszahlungen'];
    const extra=istStelle?`<div class="pgrid detailsGrid">
       <div>${wert('Ordentliche Erträge',w.plus-w.internEin)}${wert('Interne Erträge',w.internEin)}</div>
       <div>${wert('Ordentliche Aufwendungen',w.minus-w.internAus)}${wert('Interne Aufwendungen',w.internAus)}</div>
      </div>`:investDetails(w);
    const zeilen=plan.map((p,i)=>{
      const x=posten(w.zeile,i);
      return `<tr class="${i===jahr?'active':''}"><th scope="row">${p.jahr}</th>
      <td data-label="${kopf[0]}">${euro(x.plus)}</td><td data-label="${kopf[1]}">${euro(x.minus)}</td><td data-label="Saldo">${saldo(x.diff)}</td></tr>`;
    });
    if(!istStelle){
      const x=posten(w.zeile,-1);
      zeilen.push(`<tr class="sum"><th scope="row">2026–2030</th><td data-label="Einzahlungen">${euro(x.plus)}</td><td data-label="Auszahlungen">${euro(x.minus)}</td><td data-label="Saldo">${saldo(x.diff)}</td></tr>`);
    }
    const hinweis=istStelle?(['12700000','61200000'].includes(w.nr)?'Wert der Produktgruppe mit einer einzigen Kostenstelle. ':'Saldo gemäß Zeile 25 einschließlich interner Verrechnung. '):'Investitionsübersicht, Zeilen 6 und 13. ';
    return `<div class="unterplan">${extra}<table aria-label="Planverlauf ${w.nr}">
       <thead><tr><th>Jahr</th><th>${kopf[0]}</th><th>${kopf[1]}</th><th>Saldo</th></tr></thead>
       <tbody>${zeilen.join('')}</tbody></table><p class="fine">${hinweis}${quelle(w.seite)}</p></div>`;
  }
  function liste(id,werte,istStelle){
    const alt=new Set([...$(id).querySelectorAll('details[open]')].map(d=>d.dataset.nr));
    const max=Math.max(0,...werte.map(w=>w.minus));
    const status={minus:'Defizit',plus:'Überschuss',null:'Ausgeglichen',leer:'Ohne Ansatz'};
    $(id).innerHTML=werte.map((w,i)=>`<details class="posten" data-nr="${w.nr}" ${alt.has(w.nr)?'open':''}>
      <summary><span class="bezeichnung"><small>${w.nr} · ${bereiche[w.nr.slice(istStelle?0:1,istStelle?2:3)]}</small>${w.name}</span>
        <span class="vol"><small>${istStelle?'Gesamtvolumen':'Auszahlungen'}</small>${euro(w.minus)}${meter(w.minus,max)}</span>
        <span class="ein"><small>${istStelle?'Erträge gesamt':'Einzahlungen'}</small>${euro(w.plus)}</span>
        <span class="net"><small>${istStelle?status[w.status]:'Saldo'}</small>${saldo(w.diff)}</span>
      </summary>${alt.has(w.nr)?verlauf(w,istStelle):''}</details>`).join('')||
      '<p class="hint">Keine Treffer. Ändere die Suche oder setze die Filter zurück.</p>';
    for(const [i,d] of Array.from($(id).querySelectorAll('details')).entries()){
      d.ontoggle=()=>{
        if(d.open&&!d.querySelector('.unterplan'))d.insertAdjacentHTML('beforeend',verlauf(werte[i],istStelle));
      };
    }
  }
  function kostenstellen(){
    const filter=$('status').value,bereich=$('bereich').value;
    const sort={
      minus:(a,b)=>a.diff-b.diff,plus:(a,b)=>b.diff-a.diff,volumen:(a,b)=>b.minus-a.minus,
      nummer:(a,b)=>a.nr.localeCompare(b.nr),name:(a,b)=>a.name.localeCompare(b.name,'de')
    }[$('reihenfolge').value];
    const werte=stellen.map(r=>posten(r,jahr)).filter(suche('ksuche')).filter(w=>w.nr.startsWith(bereich)&&
      (filter==='alle'||(filter==='aktiv'?w.status!=='leer':w.status===filter))).sort(sort);
    $('stellenTitel').textContent='Kostenstellen '+plan[jahr].jahr;
    $('ktotal').innerHTML=`<div class="kpis">${kpi('Kostenstellen',`<b>${werte.length} von ${stellen.length}</b>`)}
      ${kpi('Volumen der Auswahl','<b>'+euro(gesamt(werte,'minus'))+'</b>')}${kpi('Saldo der Auswahl',saldo(gesamt(werte,'diff')))}</div>`;
    const rest=abgleich.map(r=>posten(r,jahr)).filter(w=>w.diff);
    const voll=werte.length===stellen.length;
    $('abgleich').innerHTML='Interne Leistungen gleichen sich im Gesamtsaldo aus.'+
      (voll&&rest.length?' Zusätzlich stehen '+rest.map(w=>`${euro(w.plus||w.minus)} ${w.plus?'Erträge':'Aufwendungen'} in Gruppe ${w.nr} (${quelle(w.seite)})`).join(' und ')+
       ` ohne Zuordnung zu einer Kostenstelle. Ordentliches Ergebnis der Stadt ${saldo(plan[jahr].ergebnis)}.`:'');
    liste('kliste',werte,true);
  }
  function investKopf(p){
    const werte=investitionen.map(r=>posten(r,jahr)).sort((a,b)=>b.minus-a.minus);
    const top=werte.slice(0,5);
    const rest=p.investAus-gesamt(top,'minus');
    $('investKopf').innerHTML=`<div class="kpis hero">
      ${kpi('Auszahlungen '+p.jahr,'<b>'+euro(p.investAus)+'</b>')}${kpi('Einzahlungen '+p.jahr,'<b>'+euro(p.investEin)+'</b>')}${kpi('Investitionssaldo',saldo(p.investEin-p.investAus))}
      </div>
      <section class="panel ranking"><div class="row"><h2>Die fünf größten Investitionen ${p.jahr}</h2><span class="fine">${prozent(p.investAus-rest,p.investAus)} der Auszahlungen</span></div>
        <div class="stapel" aria-hidden="true">${[...top.map(w=>w.minus),rest].map((n,i)=>`<i style="width:${100*n/p.investAus}%;background:${i===5?'#cddbdc':farben[i]}"></i>`).join('')}</div>
        ${top.map((w,i)=>`<button type="button" data-nr="${w.nr}" class="rank" style="--segment:${farben[i]}"><span>${w.name}</span><span>${prozent(w.minus,p.investAus)}</span><b>${euro(w.minus)}</b></button>`).join('')}
        <div class="rank" style="--segment:#cddbdc"><span>Weitere Auszahlungen</span><span>${prozent(rest,p.investAus)}</span><b>${euro(rest)}</b></div></section>`;
    for(const link of $('investKopf').querySelectorAll('[data-nr]'))link.onclick=e=>{
      e.preventDefault();
      $('ireset').click();
      const d=$('iliste').querySelector('[data-nr="'+link.dataset.nr+'"]');
      d.open=true;d.querySelector('summary').focus({preventScroll:true});d.scrollIntoView({block:'start'});
    };
  }
  function investListe(){
    const filter=$('iauswahl').value;
    const reihe=filter==='zeit'?-1:jahr;
    const werte=investitionen.map(r=>posten(r,reihe)).filter(suche('isuche')).filter(w=>
      filter==='gross'?w.minus>=100000:filter==='ein'?w.plus>0:w.minus||w.plus).sort((a,b)=>b.minus-a.minus||b.plus-a.plus);
    $('investTitel').textContent='Maßnahmen '+(reihe===-1?'2026–2030':plan[jahr].jahr);
    $('itotal').textContent=werte.length+' Treffer · '+euro(gesamt(werte,'minus'))+' Auszahlungen · '+euro(gesamt(werte,'plus'))+' Einzahlungen';
    liste('iliste',werte,false);
  }
  $('ksuche').oninput=kostenstellen;
  for(const id of ['bereich','status','reihenfolge'])$(id).onchange=kostenstellen;
  $('kreset').onclick=()=>{
    $('ksuche').value='';
    for(const id of ['bereich','status','reihenfolge'])$(id).selectedIndex=0;
    kostenstellen();
  };
  $('isuche').oninput=investListe;
  $('iauswahl').onchange=investListe;
  $('ireset').onclick=()=>{$('isuche').value='';$('iauswahl').selectedIndex=0;investListe()};
  function render(i){
    jahr=i;
    const p=plan[jahr],seite=ansicht(),aktiv=seite==='rechner';
    $('period').textContent=(jahr<2?'Haushaltsplan ':'Finanzplanung ')+p.jahr+(aktiv?' · Änderungen zum Plan':' · Planwerte ohne eigene Änderungen');
    $('kalkulation').hidden=!aktiv;
    $('plandetail').hidden=aktiv;
    $('open').hidden=$('save').hidden=!aktiv;
    $('notice').hidden=!aktiv||!$('notice').textContent;
    for(const link of tabs){
      const name=link.hash.slice(1);
      if(name===seite)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
      if(name!=='rechner')$(name+'View').hidden=seite!==name;
    }
    if(aktiv){
      paar('miniErgebnis',['Planerträge','Planaufwand'],[p.ertrag,p.aufwand]);
      paar('miniFinanz',['Einzahlungen im Plan','Auszahlungen im Plan'],[p.einzahlung,p.auszahlung]);
    }else if(seite==='plan')plaene(p);
    else if(seite==='kostenstellen')kostenstellen();
    else {investKopf(p);investListe()}
    mini();oben();
  }
  function oben(){
    $('nachOben').hidden=$('plandetail').hidden||window.scrollY<650;
  }
  window.addEventListener('scroll',oben,{passive:true});
  $('nachOben').onclick=()=>{
    window.scrollTo(0,0);
    $('years').children[jahr].focus({preventScroll:true});
  };
  window.addEventListener('hashchange',()=>{render(jahr);window.scrollTo(0,0)});
  return render;
}
