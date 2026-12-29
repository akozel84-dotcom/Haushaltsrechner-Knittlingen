'use strict';
// Bündelt die Webanwendung ohne weitere Pakete zu einer lokalen Einzeldatei.
const fs=require('node:fs');
const path=require('node:path');
const datei=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
let html=datei('index.html').replace('<link rel="stylesheet" href="stil.css?v=3">',
  ()=>'<style>\n'+datei('stil.css')+'</style>');
for(const script of ['modell.js','plandaten.js','planansicht.js','app.js']){
  html=html.replace('<script src="'+script+'?v=3"></script>',()=>'<script>\n'+datei(script)+'</script>');
}
fs.writeFileSync('Haushaltsrechner_Knittlingen.html',html,{flag:'wx'});
