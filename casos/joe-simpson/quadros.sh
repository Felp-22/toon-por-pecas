#!/bin/sh
cd /c/Trabalho/producao-ainda-vivo/toon-por-pecas
mkdir -p casos/joe-simpson/saida/q
python -m http.server 47341 --bind 127.0.0.1 >/dev/null 2>&1 &
S=$!; trap 'kill $S' EXIT; sleep 3
PORTA=47341 node -e "
import('./nucleo/navegador.mjs').then(async({abrir})=>{const fs=require('fs');const {b,quadro}=await abrir('casos/joe-simpson/takes/filme.html',360,640,47341);
const fr=JSON.parse(fs.readFileSync('casos/joe-simpson/narracao/tempo.json'));
for(let x=0.8;x<fr.dur;x+=1.5)fs.writeFileSync('casos/joe-simpson/saida/q/q_'+x.toFixed(2)+'.jpg',await quadro(x));await b.close();})"
python casos/pescador-cenote/folha.py casos/joe-simpson/saida/q q casos/joe-simpson/saida/folha.jpg 8 270
