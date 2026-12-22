# Caso: monte-besouro

Vídeo de 73,9 s que monta um besouro blindado peça por peça. Tudo aqui vale só para este vídeo.

## Referência
"Build an Ironclad Beetle", de @richyanimals (60 s). Não está no repositório.

## Alvo de fidelidade [I-01]
| Eixo | Alvo |
|---|---|
| Tempo | manda a narração em português; mesma ordem de acontecimentos |
| Câmera | plano corrido com chicotes, na altura do bicho; vista de cima no encaixe e do alto no "te vê de longe" |
| Composição | mesmos elementos, modelados do zero, dentro da área segura |
| Estilo | casca envernizada que vira casca de árvore, asfalto em relevo, mata em camadas, luz macia de dia |

## Arquivos
- `besouro.js`: corpo, casca por fórmula (espessura, abertura, dentes, rachaduras, calombos, encaixe que cede), pernas com pé preso ao chão
- `lagarto.js`: pele contínua, mandíbula, língua, pernas de dois ossos com dedos e garras
- `passaro.js`: gaio-azul coberto de penas, pousado ou voando
- `mundo.js`: estrada, beira de areia, mata dos dois lados, carvalho, carro, ovo, bolota e gosma
- `palco.js`: acúmulo de amostras (desfoque de movimento, foco, sombra macia e bordas lisas)
- `cena.js`: tudo como função do tempo; os marcos vêm de `narracao/palavras.json`; um ato por ideia
- `letras.js`: legenda, selos, interrogação, mira e símbolo de rebobinar
- `render.mjs`: render de um trecho, com codificação na placa de vídeo

## Como ver
`python -m http.server 8841` na raiz e `node casos/monte-besouro/render.mjs 0 73.9 saida.mp4 540 16 30`.
