#!/bin/bash
# Empacota o repositório (sem node_modules, referência e saídas) para mandar ao PC [I-20].
# Uso: bash nucleo/pc/empacotar.sh   -> /mnt/user-data/outputs/pc_sync.tar.gz
set -e
cd "$(dirname "$0")/../.."
tar --exclude=node_modules --exclude='casos/*/referencia/*.mp4' --exclude='casos/*/saida' --exclude=.git -czf /mnt/user-data/outputs/pc_sync.tar.gz .
sleep 4; md5sum /mnt/user-data/outputs/pc_sync.tar.gz
