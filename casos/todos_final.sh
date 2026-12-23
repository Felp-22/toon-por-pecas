D=/c/Trabalho/producao-ainda-vivo/toon-por-pecas/casos
for c in juliane-p1-v2 juliane-p2-v2 joe-simpson caverna-tailandia; do sh $D/$c/final.sh > $D/$c/saida/final.log 2>&1; done
echo CADEIA_OK
