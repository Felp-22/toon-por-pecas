#!/bin/sh
cd /c/Trabalho/producao-ainda-vivo/toon-por-pecas
mkdir -p casos/shackleton/saida/q
python -m http.server 47344 --bind 127.0.0.1 >/dev/null 2>&1 &
S=$!; trap 'kill $S' EXIT; sleep 3
PORTA=47344 node -e "
import('./nucleo/navegador.mjs').then(async({abrir})=>{const fs=require('fs');const {b,quadro}=await abrir('casos/shackleton/takes/filme.html',360,640,47344);
const fr=JSON.parse(fs.readFileSync('casos/shackleton/narracao/tempo.json'));
for(let x=0.8;x<fr.dur;x+=1.5)fs.writeFileSync('casos/shackleton/saida/q/q_'+x.toFixed(2)+'.jpg',await quadro(x));await b.close();})"
python casos/pescador-cenote/folha.py casos/shackleton/saida/q q casos/shackleton/saida/folha.jpg 8 270
