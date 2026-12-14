#!/bin/bash
# Empacota o repositório para mandar ao PC [I-20]. A ponte aceita cerca de 25 MB por arquivo.
# Uso: bash nucleo/pc/empacotar.sh <papel> [prefixo-dos-recortes]
#   Leva sempre: núcleo, código, fichas e tempos das palavras (sem áudio, sem docs e sem revisões). Dos recortes da referência, só os que começam com o prefixo (ex.: t21_).
#   Sem prefixo, não leva recortes.  -> /mnt/user-data/outputs/pc_<papel>.tar.gz
set -e
NOME=${1:-geral}; PRE=${2:-}
cd "$(dirname "$0")/../.."
LISTA=$(mktemp)
find . -path ./node_modules -prune -o -path ./.git -prune -o -path './casos/*/saida' -prune -o -path './casos/*/referencia' -prune -o -path './casos/*/docs' -prune -o -path './casos/*/revisao' -prune -o -type f ! -name '*.wav' ! -name '*.mp3' -print > "$LISTA"
if [ -n "$PRE" ]; then find ./casos/*/referencia/recortes -name "${PRE}*" -type f >> "$LISTA" 2>/dev/null || true; fi
tar -czf /mnt/user-data/outputs/pc_$NOME.tar.gz -T "$LISTA"; rm "$LISTA"
sleep 4; du -h /mnt/user-data/outputs/pc_$NOME.tar.gz; md5sum /mnt/user-data/outputs/pc_$NOME.tar.gz
