#!/bin/sh
cd /c/Trabalho/producao-ainda-vivo/toon-por-pecas
mkdir -p casos/barco-micronesia/saida/q
python -m http.server 47341 --bind 127.0.0.1 >/dev/null 2>&1 &
S=$!; trap 'kill $S' EXIT; sleep 3
PORTA=47341 node -e "
import('./nucleo/navegador.mjs').then(async({abrir})=>{const fs=require('fs');const {b,quadro}=await abrir('casos/barco-micronesia/takes/filme.html',360,640,47341);
const fr=JSON.parse(fs.readFileSync('casos/barco-micronesia/narracao/tempo.json'));
for(let x=0.8;x<fr.dur;x+=2)fs.writeFileSync('casos/barco-micronesia/saida/q/q_'+x.toFixed(2)+'.jpg',await quadro(x));await b.close();})"
python casos/pescador-cenote/folha.py casos/barco-micronesia/saida/q q casos/barco-micronesia/saida/folha.jpg 8 270
