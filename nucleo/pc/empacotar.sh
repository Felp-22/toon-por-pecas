#!/bin/bash
# Empacota o repositório (sem node_modules, vídeo de referência, saídas e .git) para mandar ao PC [I-20].
# Uso: bash nucleo/pc/empacotar.sh <nome-do-papel>  -> /mnt/user-data/outputs/pc_<nome>.tar.gz
set -e
NOME=${1:-geral}
cd "$(dirname "$0")/../.."
tar --exclude=node_modules --exclude='casos/*/referencia/*.mp4' --exclude='casos/*/referencia/grades' --exclude='casos/*/saida' --exclude=.git -czf /mnt/user-data/outputs/pc_$NOME.tar.gz .
sleep 4; md5sum /mnt/user-data/outputs/pc_$NOME.tar.gz
