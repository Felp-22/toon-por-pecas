#!/bin/sh
# Espera a janela do PC (depois da 01:00) e roda som e render por uma vaga.
cd "$(dirname "$0")";exec >saida/janela.log 2>&1;date
while h=$(date +%H%M);[ "$h" -ge 1300 ]||[ "$h" -lt 0100 ];do sleep 30;done
date;sh /c/Users/felip/OpenBot/Shared/render/trava.sh historia-bizarra sh -c "python -I som.py && sh render.sh";date;echo FIM
