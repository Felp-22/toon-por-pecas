# O quebra-cabeça (vídeo 15): o que mudou
- Caso novo `casos/quebra-2d`. Cabeça, homem e cachorro vêm de `foguete-2d`. Lá, as pernas de quem está sentado no chão viraram a função `pernasChao` (o desenho de `encolhido` é o mesmo).
- `foguete-2d/maos.js` ganhou duas poses no fim do arquivo: `pinca` (segura uma peça) e `dedoFura` (dedo que sai por um furo). As outras ficaram iguais.
- `pecas_quebra.js`: `recorte` faz qualquer peça pelo lado e pelos quatro pinos; caixa e tampa usam a mesma `estampa`; `monte` recebe um perfil de altura; `bolso` tem o furo plantado.
- `mapa.js`: 25 x 40 = mil peças de verdade; na hora três faltam 500; o buraco é a peça (19, 12). A casa do esconderijo é desenhada DENTRO do buraco, em escala 1/66, e a câmera entra sem corte.
- `pagina_1767.js`: gravador, caixa redonda, criança; também a montanha-russa e o labirinto da votação.
- O contador some sozinho quando entraria na faixa da legenda (`livre`, em `planos_a.js`).
