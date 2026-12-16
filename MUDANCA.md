# Mudança: caso cartucho feito só com o método, e o que ele ensinou [I-24]

Ramo: `pecaporpeca/caso-cartucho`, que parte de `pecaporpeca/armadilhas-patos` e precisa dele. O main não foi tocado; o Felipe decide o que entra.

## O que mudou e por quê

- **Caso novo `casos/cartucho/`**: o tema #6 ("Isto não é uma bala, é um cartucho") refeito do zero com o núcleo, os mesmos fatos e na mesma ordem do original, sem nenhum pixel ou som dele. Usa a voz e os efeitos da versão antiga, sem nada gerado de novo. É uma página só, com um relógio só (108,4 s), e passou na checagem de 540 quadros sem achar nada. A câmera fica parada 22% do tempo, igual à referência. O Orquestrador aprovou.
- **Núcleo**: a curva `back` em `nucleo/core.js` não dá mais um valor negativo minúsculo em u = 0. Esse valor derrubava o render no meio do vídeo.
- **ARMADILHAS.md**: quatro armadilhas novas [I-24]:
  - o render caía num quadro que a checagem não viu;
  - a curva da câmera não abria no Node;
  - plano de parede vazia nas passagens entre cenas (apontado pelo Orquestrador);
  - fumaça que vira bolha (apontada pelo Orquestrador).
- **README.md**: linha do caso cartucho na tabela de casos.

## Antes e depois (com som, 540x960)

O mesmo trecho, o ferrolho chutando o estojo (88 a 96 s):

- Antes, pelo método antigo: [`mudanca/cartucho_antes.mp4`](mudanca/cartucho_antes.mp4), 1,7 MB
- Depois, pelo método do repositório: [`mudanca/cartucho_depois.mp4`](mudanca/cartucho_depois.mp4), 1,4 MB

O vídeo inteiro fica só no PC: `E:\Trabalho\video-06-cartucho-toon\final.mp4` (154 MB).

## Como afeta os próximos vídeos

- Um caso inteiro cabe numa página só, com `render.mjs` de quadro por índice. Serve de modelo para os próximos (`casos/cartucho/ferramentas/render.mjs`).
- Posições usadas pela câmera ficam num arquivo sem three.js, senão a checagem da curva não roda.
- As janelas de `ASSUNTOS` precisam emendar umas nas outras. Nas passagens entre cenas, a câmera leva uma peça junto e nunca mostra só a parede.
- Fumaça é feita de várias bolinhas com contorno, nunca de uma esfera só.
