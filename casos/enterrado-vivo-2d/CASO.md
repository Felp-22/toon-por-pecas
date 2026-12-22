# Caso: enterrado-vivo-2d

Primeiro caso 2D de "vingança com medidor". Desenho por código em Canvas 2D: contorno preto, cor chapada e sombra só de hachura.

- **Alvo de fidelidade:** mesmo formato, ritmo e nível de desenho da referência. Personagem, cachorro, cadeira, relógio, medidor e cenários próprios.
- **Tempo:** manda a narração (62,24 s, uma geração, sem corte). `narracao.js` traz o tempo das palavras e a energia da voz, que move a boca.
- **Quadro:** desenhado em 1080x1920 e escalado; 30 quadros por segundo.

## Arquivos
| Arquivo | O que tem |
|---|---|
| `estilo.js` | cores, fontes e lugar da legenda |
| `traco.js` | traço: contorno, hachura de espessura variável, vinheta gravada, mundo em cinza com cores que ficam |
| `pecas.js` | homem (6 expressões), cachorro, cadeira, pá, coleira, relógio, medidor, lápide, árvore |
| `cenarios.js` | cemitério de dia, monte, sala, cova em corte, terra que sobe, torrões |
| `filme.js` | planos, câmera, legenda; expõe `window.frame(t)` |
| `filmar.mjs` | quadros de teste e vídeo, com servidor interno |

## Parâmetros aprovados
Ainda nenhum: aguarda o Felipe.
