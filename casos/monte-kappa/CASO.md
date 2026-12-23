# Caso: monte-kappa

Vídeo de 75,1 s que transforma uma tartaruga em kappa, criatura das lendas do Japão. Tudo aqui vale só para este vídeo.

## Referência
"Build a Kappa", de @richyanimals (60 s). Não está no repositório.

## Alvo de fidelidade [I-01]
| Eixo | Alvo |
|---|---|
| Tempo | manda a narração em português; mesma ordem de acontecimentos |
| Câmera | um plano só; três lugares ligados por fusões curtas; posição, tamanho e ângulo medidos na referência |
| Composição | mesmos elementos, modelados do zero |
| Estilo | formas lisas, cor chapada, água azul-petróleo, fundo borrado, noite azul e fim de tarde |

## Arquivos
- `util.js`: malha lisa a partir de fórmula de distância (`forma`), esqueleto solto (`Boneco`) e joelho (`dobra`)
- `kappa.js`: o bicho inteiro, com estágios prontos de tigela, bico, dedos e mão fechada; `posar(e)` recebe a pose do instante
- `cao.js`: cachorro de guarda
- `mundo.js`: vila, beira do rio, roça, fundo do rio, cestos, peixes, sushi, gotas e fio de água
- `cena.js`: tudo como função do tempo; os marcos vêm de `narracao/palavras.json`; `MAPA` liga o tempo da referência ao nosso e `CAM` guarda o enquadramento medido
- `letras.js`: legenda, selos, placa, rótulo com linha e régua
- `palco.js`, `render.mjs`, `abrir.mjs`: acúmulo de amostras e render de um trecho
- `teste.html`: visor com 16 poses do personagem

## Como ver
`python -m http.server 8851` na raiz e `node casos/monte-kappa/render.mjs 0 75.1 saida.mp4 540 16 30`.
