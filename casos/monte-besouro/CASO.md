# Caso: monte-besouro

Trecho de 19,9 s que monta um besouro blindado peça por peça. Tudo aqui vale só para este vídeo.

## Referência
"Build an Ironclad Beetle", de @richyanimals (0 a 18,4 s). Não está no repositório.

## Alvo de fidelidade [I-01]
| Eixo | Alvo |
|---|---|
| Tempo | manda a narração em português; mesma ordem de acontecimentos |
| Câmera | plano contínuo com chicotes, na altura do bicho, e vista de cima no encaixe |
| Composição | mesmos elementos, modelados do zero, dentro da área segura |
| Estilo | casca envernizada, asfalto em relevo, mata em camadas, luz macia de dia |

## Arquivos
- `besouro.js`: corpo, casca paramétrica (espessura, abertura, dentes de quebra-cabeça), pernas com pé preso ao chão
- `passaro.js`: gaio-azul de corpo contínuo
- `mundo.js`: estrada, mata, carro e gosma
- `palco.js`: acúmulo de amostras (desfoque de movimento, foco, sombra macia e bordas lisas)
- `cena.js`: tudo como função do tempo; os marcos vêm de `narracao/palavras.json`
- `letras.js`: legenda, selos e símbolo de rebobinar
- `render.mjs`: render de um trecho, com codificação na placa de vídeo

## Como ver
`python -m http.server 8841` na raiz e `node casos/monte-besouro/render.mjs 0 19.9 saida.mp4 540 20 30`.
