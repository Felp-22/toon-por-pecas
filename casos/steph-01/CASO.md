# Caso steph-01: "Me avisa quando chegar em casa"
Vídeo vertical 1080x1920, 30 fps, 99,6 s, 44 planos, um por ideia da fala. Referência só para estudo (não está no repositório).
- `pecas.js`: personagem (cabeça grande, pálpebra que fecha, boca com lábios, cabelo em mechas, mãos e pés por cinemática inversa) e mão com celular.
- `cenarios.js`: boteco, quarto, pia, banheira, parede dividida, cama, criado-mudo. `telas.js`: conversa, chamada, mapa, bloqueio.
- `planos.js`: os planos, presos às palavras de `narracao/tempos.json`. `video.js`: luz macia, câmera e legenda.
- Prova: `python -m http.server 18961 --bind 127.0.0.1` na raiz e `node casos/steph-01/folha.mjs saida=x.jpg t=1,2,3`. Render: `node casos/steph-01/render.mjs pasta=x de=0 ate=2988 passo=180 n=12`.
