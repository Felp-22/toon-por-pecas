# Caso steph-02: "tô chegando" (Duda, ep. 2)
Vídeo vertical 1080x1920, 30 fps, 85,1 s, 38 planos, um por ideia da fala. Continua o elenco do steph-01.
- `estilo.js`: elenco (Duda, Bia, Carol, Carol de toalha, garçom). `pecas.js`: personagem, com as opções `toalha`, `turbante` e `homem`; `U.vento(k, t)` sopra o cabelo; `sec` e `copo` na pose.
- `cenarios.js`: boteco, `mesa()`, `cadeira()`, `predio()` com cortina, quarto, pia, parede dividida. `telas.js`: conversa (grupo ou só com uma: `so`), chamada, bloqueio.
- `planos.js`: até "PLANOS DO EPISÓDIO" é base reaproveitável (`naMesa`, `sentada`, `garcomEm`, `andar`, `carolSeca`, `frente`); abaixo, os planos presos às palavras de `narracao/tempos.json`.
- Prova: `python -m http.server 18971 --bind 127.0.0.1` na raiz e `PORTA=18971 node casos/steph-02/folha.mjs saida=x.jpg t=1,2,3`. Render: `node casos/steph-02/render.mjs pasta=x de=0 ate=2553 passo=180 n=12`.
