cd /c/Trabalho/producao-ainda-vivo/toon-por-pecas
python -m http.server 47352 --bind 127.0.0.1 >/dev/null 2>&1 &
S=$!; trap 'kill $S' EXIT; sleep 3
PORTA=47352 node casos/trecho.mjs caso=alvarenga de=27.6 ate=32.1
mv casos/alvarenga/saida/final_antes.mp4 casos/alvarenga/saida/final_v1.mp4; cp casos/alvarenga/saida/final.mp4 casos/alvarenga/saida/final_antes.mp4
PORTA=47352 node casos/trecho.mjs caso=alvarenga de=37.7 ate=42.9
