#!/bin/sh
cd /c/Trabalho/producao-ainda-vivo/toon-por-pecas
mkdir -p casos/mineiros-chile/saida/q
python -m http.server 47341 --bind 127.0.0.1 >/dev/null 2>&1 &
S=$!; trap 'kill $S' EXIT; sleep 3
PORTA=47341 node -e "
import('./nucleo/navegador.mjs').then(async({abrir})=>{const fs=require('fs');const {b,quadro}=await abrir('casos/mineiros-chile/takes/filme.html',360,640,47341);
const fr=JSON.parse(fs.readFileSync('casos/mineiros-chile/narracao/tempo.json'));
for(let x=0.8;x<fr.dur;x+=1.5)fs.writeFileSync('casos/mineiros-chile/saida/q/q_'+x.toFixed(2)+'.jpg',await quadro(x));await b.close();})"
python casos/pescador-cenote/folha.py casos/mineiros-chile/saida/q q casos/mineiros-chile/saida/folha.jpg 8 270
