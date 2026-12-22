#!/bin/sh
# Quadros de revisão: cada plano no meio e perto do fim (uso: trava.sh ainda-vivo sh casos/mergulhador-60h/quadros.sh)
cd /c/Trabalho/producao-ainda-vivo/toon-por-pecas
python -m http.server 47331 --bind 127.0.0.1 >/dev/null 2>&1 &
S=$!; trap 'kill $S' EXIT; sleep 3
PORTA=47331 node -e "
import('./nucleo/navegador.mjs').then(async({abrir})=>{const fs=require('fs');const {b,quadro}=await abrir('casos/mergulhador-60h/takes/filme.html',360,640,47331);
const fr=await (await fetch('http://localhost:47331/casos/mergulhador-60h/narracao/tempo.json')).json();
const t=[];for(let x=0.6;x<fr.dur;x+=1.6)t.push(x);
for(const x of t)fs.writeFileSync('casos/mergulhador-60h/saida/q/q_'+x.toFixed(2)+'.jpg',await quadro(x));await b.close();})"
python casos/pescador-cenote/folha.py casos/mergulhador-60h/saida/q q casos/mergulhador-60h/saida/folha.jpg 8 270
