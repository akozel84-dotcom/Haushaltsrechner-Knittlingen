'use strict';
(() => {
  const {plan,standard,rechnen,grenzen,kosten}=Haushalt;
  const $=id=>document.getElementById(id);
  const fmt=new Intl.NumberFormat('de-DE',{maximumFractionDigits:2});
  const cents=new Intl.NumberFormat('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2});
  const euro=(v,sign=false)=>v==null?'–':(v>0&&sign?'+':'')+(Number.isInteger(v)?fmt:cents).format(v||0).replace('-','−')+' €';
  const farbe=v=>v<0?'neg':v>0?'pos':'flat';
  const felder=[
    ['Globaler Minderaufwand erreicht','%','Minderaufwand'],
    ['Reinigung günstiger um','%','Reinigung'],
    ['Energie günstiger um','%','Energie'],
    ['Kita-Erstattungen niedriger um','%','Kita-Erstattungen'],
    ['Gewerbesteuer gegenüber Plan','€','Gewerbesteuer'],
    ['Kreisumlagesatz ändern','Pkt.','Kreisumlage'],
    ['Weitere Nettoentlastung','€','Weitere Maßnahmen']
  ];
  let jahr=1;
  let daten=plan.map(()=>standard.slice());
  let davor=null;
  const werte=()=>plan.map((p,i)=>rechnen(p,daten[i]));
  const text=(id,t)=>{$(id).textContent=t};
  function hinweis(m=''){
    text('notice',m);$('notice').hidden=!m;
  }
  function parseZahl(s){
    s=s.trim().replace(/−/g,'-');
    if (/^[+-]?\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) s=s.replaceAll('.','');
    if(!/^[+-]?(?:\d+(?:[,.]\d{1,2})?|[,.]\d{1,2})$/.test(s)) return null;
    return Number(s.replace(',','.'));
  }
  function normal(v,i){return v==null?'':i===4||i===6?fmt.format(v):String(v).replace('.',',')}
  function zeile(name,inhalt,cls='',art=''){
    return '<div class="datum '+art+'"><span>'+name+'</span><b class="'+cls+'">'+inhalt+'</b></div>';
  }
  function tabelle(titel,kopf,rows){
    return '<table aria-label="'+titel+'"><thead><tr>'+kopf.map(h=>'<th scope="col">'+h+'</th>').join('')+
      '</tr></thead><tbody>'+rows.map((reihe,i)=>'<tr class="'+(i===jahr?'active':'')+'">'+
        reihe.map((z,j)=>j===0?'<th scope="row">'+z+'</th>':'<td data-label="'+kopf[j]+'" class="'+
          (j===3?'result':'')+'">'+z+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  }
  function wechsle(i){
    if(jahr===i)return;
    jahr=i;hinweis();aufbauen();
  }
  function jahre(){
    $('years').innerHTML=plan.map(p=>'<button>'+p.jahr+'</button>').join('');
    Array.from($('years').children).forEach((el,i)=>el.onclick=()=>wechsle(i));
    $('chart').innerHTML=plan.map(p=>'<button class="chartrow"><span>'+p.jahr+
      '</span><span class="track" aria-hidden="true"><i></i><i></i></span><b class="amount"></b></button>').join('');
    Array.from($('chart').children).forEach((el,i)=>el.onclick=()=>wechsle(i));
  }
  function diagramm(werte){
    const zahlen=plan.map(p=>p.ergebnis).concat(werte.filter(Boolean).map(r=>r.ergebnis));
    const links=Math.abs(Math.min(0,...zahlen)), rechts=Math.max(0,...zahlen);
    const breite=links+rechts||1;
    const nullpunkt=links/breite*100;
    $('chart').style.setProperty('--zero',nullpunkt+'%');
    plan.forEach((p,i)=>{
      const b=$('years').children[i], r=werte[i], row=$('chart').children[i];
      const anders=daten[i].some((v,j)=>v!==standard[j]);
      b.setAttribute('aria-pressed',i===jahr);
      b.classList.toggle('edited',anders);
      b.setAttribute('aria-label',p.jahr+(r?(anders?' geändert':' laut Plan'):' Eingabe prüfen'));
      row.setAttribute('aria-pressed',i===jahr);
      const n=row.lastElementChild;
      n.textContent=r?euro(r.ergebnis,true):'Eingabe prüfen';
      n.className='amount '+farbe(r?.ergebnis);
      row.title=p.jahr+' · Plan '+euro(p.ergebnis,true)+' · Szenario '+n.textContent;
      row.setAttribute('aria-label',row.title);
      row.querySelectorAll('i').forEach((bar,j)=>{
        const v=j?r?.ergebnis:p.ergebnis;
        bar.style.left=(nullpunkt+Math.min(0,(v||0)/breite*100))+'%';
        bar.style.width=(Math.abs(v||0)/breite*100)+'%';
      });
    });
  }
  function aufbauen(){
    const p=plan[jahr];
    const erklaerung=[
      euro(p.global)+' sind bereits eingeplant.',
      'Planansatz '+euro(p.reinigung),
      'Strom und Brennstoffe '+euro(p.energie),
      'Andere Träger '+euro(p.kita),
      'Planansatz '+euro(p.gewerbe)+' brutto',
      'Plan '+cents.format(p.satz)+' %. Negativ für eine Senkung.',
      'Mehrkosten als negativen Betrag eingeben.'
    ];
    text('controlsTitle','Annahmen für '+p.jahr);
    text('effectsTitle','Wirkung auf das Ergebnis');
    text('costTitle','Aufwendungen laut Plan '+p.jahr);
    text('reset',p.jahr+' zurücksetzen');
    $('controls').innerHTML=felder.map(([label,unit],k)=>
      '<div class="field '+(k>=4?'signed':'')+'" id="f'+k+'"><label for="v'+k+'">'+label+'</label>'+
        '<div class="inputbox">'+(k>=4?'<button class="sign" aria-label="Vorzeichen wechseln für '+label+'" title="Vorzeichen wechseln">±</button>':'')+
        '<input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" maxlength="18" id="v'+k+'" aria-describedby="unit'+k+' h'+k+' e'+k+'">'+
        '<span id="unit'+k+'">'+unit+'</span></div><div class="help" id="h'+k+'">'+erklaerung[k]+'</div>'+
        (k<4?'<input type="range" min="0" max="100" step="0.01" id="s'+k+'" aria-label="'+label+' in Prozent">':'')+
        '<div class="error" id="e'+k+'" role="alert"></div></div>').join('');
    felder.forEach(([label,unit],k)=>{
      const el=$('v'+k),range=$('s'+k);
      const [min,max]=grenzen(p)[k];
      function aendern(){
        const x=parseZahl(el.value);
        const ok=x!==null&&x>=min-1e-8&&x<=max+1e-8;
        daten[jahr][k]=ok?x:null;
        const err=x==null?'Zahl mit höchstens zwei Nachkommastellen eingeben.':
          'Zulässig sind '+fmt.format(min)+' bis '+fmt.format(max)+' '+unit;
        text('e'+k,ok?'':err);
        el.setAttribute('aria-invalid',!ok);
        $('f'+k).classList.toggle('bad',!ok);
        if(ok&&range)range.value=x;
      }
      el.value=normal(daten[jahr][k],k);
      let neu=true;
      el.oninput=()=>{
        if(neu) sichern();
        neu=false;hinweis();aendern();aktualisieren();
      };
      el.onfocus=()=>{neu=true;el.select()};
      el.onblur=()=>{if(daten[jahr][k]!=null)el.value=normal(daten[jahr][k],k)};
      el.onkeydown=e=>{if(e.key==='Enter')el.blur()};
      if(range){
        range.onpointerdown=()=>{neu=true};
        range.onkeydown=()=>{neu=true};
        range.oninput=()=>{el.value=normal(Number(range.value),k);el.oninput()};
      }
      else $('f'+k).querySelector('button').onclick=()=>{
        neu=true;
        const x=parseZahl(el.value);
        if(x==null||x===0){el.value='-';el.focus();el.setSelectionRange(1,1)}
        else el.value=normal(-x,k);
        el.oninput();
      };
      aendern();
    });
    $('costList').innerHTML=Object.entries(kosten).map(([k,label])=>
      '<div class="cost"><div class="row"><span>'+label+'</span><b>'+euro(p[k])+'</b></div>'+
      '<div><i style="width:'+100*p[k]/p.aufwand+'%"></i></div></div>').join('')+
      zeile('Aufwendungen gesamt',euro(p.aufwand),'','total');
    $('cash').innerHTML=tabelle('Finanzplan in Euro',['Jahr','Nach Tilgung','Investitionssaldo','Neue Kredite','Liquide Mittel zum Jahresende','Abstand zum Minimum'],
      plan.map(q=>[q.jahr,euro(q.zahlung-q.tilgung),euro(q.investEin-q.investAus),euro(q.kredite),euro(q.liquide),euro(q.liquide-q.minimum)]))+
      '<p class="fine">Nach Tilgung verbleibt der laufende Zahlungsmittelüberschuss abzüglich der Kredittilgung. Der Investitionssaldo ergibt sich aus Einzahlungen abzüglich Auszahlungen. Der Abstand bezieht sich auf die gerundete Mindestliquidität der Plananlage.</p>';
    aktualisieren();
  }
  function aktualisieren(){
    const alle=werte(),p=plan[jahr],r=alle[jahr];
    const fehler=alle.findIndex(v=>!v);
    text('period',(jahr<2?'Haushaltsplan ':'Finanzplanung ')+p.jahr);
    text('status','Ordentliches Ergebnis '+p.jahr);
    text('total',r?euro(r.ergebnis,true):'Eingabe prüfen');
    $('total').classList.toggle('long',$('total').textContent.length>12);
    text('base',euro(p.ergebnis,true));text('diff',euro(r?.delta,true));
    text('miniLabel','Ergebnis '+p.jahr);text('miniValue',$('total').textContent);
    text('insight',!r?'Korrigiere die markierte Eingabe.':r.luecke>0?
      'Zum Ausgleich fehlen '+euro(r.luecke)+'.':r.ergebnis>0?
      'Die ordentlichen Erträge übersteigen die Aufwendungen.':'Die ordentlichen Erträge und Aufwendungen sind ausgeglichen.');
    diagramm(alle);
    $('breakdown').innerHTML=zeile('Ordentliche Erträge',euro(p.ertrag))+zeile('Ordentliche Aufwendungen',euro(-p.aufwand))+
      zeile('Ergebnis laut Plan',euro(p.ergebnis,true),'','total')+
      felder.map((f,k)=>zeile(f[2],euro(r?.teile[k],true),farbe(r?.teile[k]))).join('')+
      zeile('Änderung insgesamt',euro(r?.delta,true),farbe(r?.delta),'total')+
      zeile('Ergebnis '+p.jahr,euro(r?.ergebnis,true),farbe(r?.ergebnis),'total');
    const satz=p.satz+daten[jahr][5];
    text('hint',!r?'Bei fehlenden oder ungültigen Werten wird das Jahr nicht berechnet.':
      daten[jahr][5]!==0?'Neuer Kreisumlagesatz '+cents.format(satz)+' %. Die Steuerkraftsumme bleibt bei '+euro(p.steuerkraft)+'.':
      daten[jahr].slice(1,4).some(v=>v>0)||daten[jahr][6]>0?'Jede Einsparung nur einmal erfassen. Bereits im Minderaufwand enthaltene Beträge hier nicht erneut ansetzen.':
      'Ohne den eingeplanten Minderaufwand läge das ordentliche Ergebnis bei sonst gleichen Annahmen bei '+euro(rechnen(p,[0,...daten[jahr].slice(1)]).ergebnis,true)+'.');
    $('overview').innerHTML=tabelle('Jahresergebnisse in Euro',['Jahr','Plan','Änderung','Szenario','Fehlbetrag'],
      plan.map((q,i)=>[q.jahr,euro(q.ergebnis,true),euro(alle[i]?.delta,true),alle[i]?euro(alle[i].ergebnis,true):'Eingabe prüfen',euro(alle[i]?.luecke)]));
    for (const id of ['print','save']){
      $(id).disabled=fehler>=0;
      $(id).title=fehler>=0?'Bitte Eingaben für '+plan[fehler].jahr+' prüfen':id==='save'?'Alle fünf Jahre als JSON-Datei sichern':'Drucken / PDF';
    }
    const status=$('blocker');
    status.hidden=fehler<0;
    status.textContent=fehler<0?'':'Bitte die Eingaben für '+plan[fehler].jahr+' prüfen, um alle Jahre speichern und drucken zu können.';
    $('undo').disabled=!davor;
  }
  function sichern(){davor={jahr,daten:daten.map(r=>r.slice())}}
  function setzen(row){
    sichern();daten[jahr]=row.slice();hinweis();aufbauen();
  }
  $('lower').onclick=()=>setzen([100,0,0,0,0,-1,0]);
  $('sample').onclick=()=>setzen([100,5,5,1,0,0,0]);
  $('reset').onclick=()=>setzen(standard);
  $('undo').onclick=()=>{
    if(!davor)return;
    jahr=davor.jahr;daten=davor.daten;davor=null;hinweis();aufbauen();
  };
  $('print').onclick=()=>window.print();
  $('save').onclick=()=>{
    if(werte().some(r=>!r))return;
    const json=JSON.stringify({format:'Knittlingen-2026-2030-v1',jahr,daten},null,2);
    const url=URL.createObjectURL(new Blob([json],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='Knittlingen-Szenario-'+new Date().toISOString().slice(0,10)+'.json';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),20000);
    hinweis('Der Download enthält alle fünf Jahre. Mit „Laden“ öffnest du die JSON-Datei später wieder.');
  };
  $('open').onclick=()=>$('file').click();
  $('file').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    e.target.value='';
    try{
      if(f.size>100000)throw Error();
      const raw=JSON.parse(await f.text());
      if(raw.format!=='Knittlingen-2026-2030-v1'||!Number.isInteger(raw.jahr)||!plan[raw.jahr]||
          !Array.isArray(raw.daten)||raw.daten.length!==5||raw.daten.some((v,i)=>!rechnen(plan[i],v)))throw Error();
      sichern();jahr=raw.jahr;daten=raw.daten;aufbauen();
      hinweis('Szenario für alle fünf Jahre geladen. Mit „Rückgängig“ erhältst du den vorigen Stand.');
    }catch{hinweis('Die Datei passt nicht zu diesem Rechner. Wähle eine hier gespeicherte JSON-Datei. Deine Eingaben bleiben erhalten.')}
  };
  function mini(){
    $('mini').hidden=document.querySelector('.focus').getBoundingClientRect().bottom>0 ||
      document.querySelector('.arena').getBoundingClientRect().bottom<60;
  }
  jahre();aufbauen();mini();
  window.addEventListener('scroll',mini,{passive:true});window.addEventListener('resize',mini);
})();
