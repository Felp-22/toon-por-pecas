#!/bin/sh
# Render pela trava (um por vez no PC). No máximo 2 esperas de 8 min; se continuar ocupada, sai com código 3.
# Uso (na raiz do repositório): sh casos/entrevista-sincera/ferramentas/render_com_trava.sh saida=... w=540 h=960 cq=26
TRAVA=/c/Trabalho/render-trava.txt
pegar() { (set -C; echo "entrevista-fofa $$" > "$TRAVA") 2>/dev/null; }
for espera in 1 2; do
  fim=$(($(date +%s) + 480))
  while [ $(date +%s) -lt $fim ]; do
    if pegar; then
      trap 'rm -f "$TRAVA"' EXIT INT TERM
      echo "trava obtida $(date +%T)"
      PORTA=18937 node casos/entrevista-sincera/ferramentas/render.mjs "$@"; r=$?
      echo "fim do render $(date +%T)"; exit $r
    fi
    sleep 5
  done
  echo "espera $espera esgotada $(date +%T): $(cat $TRAVA)"
done
exit 3
