#!/bin/sh
# Final da parte 1 e quadros de revisão da parte 2 numa só vaga.
D=/c/Trabalho/producao-ainda-vivo/toon-por-pecas/casos
sh $D/mergulhador-60h/final.sh > $D/mergulhador-60h/saida/final.log 2>&1
sh $D/mergulhador-60h-p2/quadros.sh > $D/mergulhador-60h-p2/saida/quadros.log 2>&1
echo CADEIA_OK
