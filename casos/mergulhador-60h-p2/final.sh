#!/bin/sh
# Final 1080x1920 (uso: trava.sh ainda-vivo sh casos/mergulhador-60h-p2/final.sh)
set -e
cd /c/Trabalho/producao-ainda-vivo/toon-por-pecas
python -m http.server 47334 --bind 127.0.0.1 >/dev/null 2>&1 &
S=$!; trap 'kill $S' EXIT; sleep 3
C=casos/mergulhador-60h-p2; D=$(python -c "import json;print(json.load(open('$C/narracao/tempo.json'))['dur'])")
PORTA=47334 node nucleo/render.mjs pagina=$C/takes/filme.html duracao=$D fps=30 w=1080 h=1920 enc=nvenc cq=19 saida=$C/saida/filme_mudo.mp4
ffmpeg -y -v error -i $C/saida/filme_mudo.mp4 -i $C/saida/som_final.wav -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest $C/saida/final.mp4
echo FINAL_OK
