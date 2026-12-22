# Caso: monte-besouro

Vídeo de 73,9 s que monta um besouro blindado peça por peça. Tudo aqui vale só para este vídeo.

## Referência
"Build an Ironclad Beetle", de @richyanimals (60 s). Não está no repositório.

## Alvo de fidelidade [I-01]
| Eixo | Alvo |
|---|---|
| Tempo | manda a narração em português; mesma ordem de acontecimentos |
| Câmera | um plano só, sem corte: gira em volta do bicho, que anda o tempo todo; posição, tamanho e ângulo medidos na referência |
| Composição | mesmos elementos, modelados do zero, dentro da área segura |
| Estilo | casca envernizada que vira casca de árvore, asfalto em relevo, mata em camadas, luz macia de dia |

## Arquivos
- `besouro.js`: corpo, casca por fórmula (espessura, abertura, dentes, rachaduras, calombos, encaixe que cede), pernas com pé preso ao chão
- `lagarto.js`: pele contínua, mandíbula, língua, pernas de dois ossos com dedos e garras
- `passaro.js`: gaio-azul coberto de penas, pousado ou voando
- `mundo.js`: estrada, beira de areia, mata dos dois lados, carvalho que se escala, carro e gosma
- `palco.js`: acúmulo de amostras (desfoque de movimento, foco, sombra macia e bordas lisas)
- `camera.json`: a cada 0,1 s, onde o bicho fica na tela (x, y, largura, altura), giro e inclinação da câmera
- `cena.js`: tudo como função do tempo; os marcos vêm de `narracao/palavras.json`; o caminho do bicho é contínuo e a câmera é calculada para cumprir `camera.json`
- `letras.js`: legenda, selos, interrogação e símbolo de rebobinar
- `render.mjs`: render de um trecho, com codificação na placa de vídeo

## Como ver
`python -m http.server 8841` na raiz e `node casos/monte-besouro/render.mjs 0 73.9 saida.mp4 540 16 30`.
