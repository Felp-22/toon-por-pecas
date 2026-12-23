#!/bin/sh
cd /c/Trabalho/producao-ainda-vivo/toon-por-pecas
mkdir -p casos/caverna-tailandia/saida/q
python -m http.server 47343 --bind 127.0.0.1 >/dev/null 2>&1 &
S=$!; trap 'kill $S' EXIT; sleep 3
PORTA=47343 node -e "
import('./nucleo/navegador.mjs').then(async({abrir})=>{const fs=require('fs');const {b,quadro}=await abrir('casos/caverna-tailandia/takes/filme.html',360,640,47343);
const fr=JSON.parse(fs.readFileSync('casos/caverna-tailandia/narracao/tempo.json'));
for(let x=0.8;x<fr.dur;x+=1.5)fs.writeFileSync('casos/caverna-tailandia/saida/q/q_'+x.toFixed(2)+'.jpg',await quadro(x));await b.close();})"
python casos/pescador-cenote/folha.py casos/caverna-tailandia/saida/q q casos/caverna-tailandia/saida/folha.jpg 8 270
