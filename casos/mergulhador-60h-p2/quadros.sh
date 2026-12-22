#!/bin/sh
# Quadros de revisão: cada plano no meio e perto do fim (uso: trava.sh ainda-vivo sh casos/mergulhador-60h-p2/quadros.sh)
cd /c/Trabalho/producao-ainda-vivo/toon-por-pecas
python -m http.server 47333 --bind 127.0.0.1 >/dev/null 2>&1 &
S=$!; trap 'kill $S' EXIT; sleep 3
PORTA=47333 node -e "
import('./nucleo/navegador.mjs').then(async({abrir})=>{const fs=require('fs');const {b,quadro}=await abrir('casos/mergulhador-60h-p2/takes/filme.html',360,640,47333);
const fr=await (await fetch('http://localhost:47333/casos/mergulhador-60h-p2/narracao/tempo.json')).json();
const t=[];for(let x=0.6;x<fr.dur;x+=1.6)t.push(x);
for(const x of t)fs.writeFileSync('casos/mergulhador-60h-p2/saida/q/q_'+x.toFixed(2)+'.jpg',await quadro(x));await b.close();})"
python casos/pescador-cenote/folha.py casos/mergulhador-60h-p2/saida/q q casos/mergulhador-60h-p2/saida/folha.jpg 8 270
