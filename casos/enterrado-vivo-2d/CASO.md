# Caso: enterrado-vivo-2d

Primeiro caso 2D de "vingança com medidor". Desenho por código em Canvas 2D: contorno preto, cor chapada e sombra só de hachura.

- **Alvo de fidelidade:** mesmo formato, ritmo e nível de desenho da referência. Personagem, cachorro, cadeira, relógio, medidor e cenários próprios.
- **Tempo:** manda a narração (62,24 s, uma geração, sem corte). `idiomas/pt.json` traz textos, palavras, bocas e marcos; `idiomas/de.json`, o mesmo em alemão.
- **Quadro:** desenhado em 1080x1920 e escalado; 30 quadros por segundo.

## Arquivos
| Arquivo | O que tem |
|---|---|
| `estilo.js` | cores, fontes e lugar da legenda |
| `traco.js` | traço: contorno, hachura de espessura variável, vinheta gravada, mundo em cinza com cores que ficam |
| `pecas.js` | homem (6 expressões), cachorro, cadeira, pá, coleira, relógio, medidor, lápide, árvore |
| `cenarios.js` | cemitério de dia, monte, sala, cova em corte, terra que sobe, torrões |
| `idiomas/*.json` | todo texto da tela, legenda, tempo das palavras, bocas e marcos de cada idioma |
| `palco.js` | troca de tempo entre idiomas, câmera, mãos, cova, pá |
| `planos_01_20.js`, `planos_21_42.js` | os planos, no tempo da narração em português |
| `roma.js` | templo, sacerdotisa, cartaz, nicho, pergaminho, folha da confissão |
| `mesa.js` | mesa da escolha, colmeia, abelhas, tanque, piranha, selos |
| `comuns.js`, `comuns.html` | rascunho das peças que a colmeia e o tanque dividem, e a prova delas |
| `filme.js` | relógio, medidor, legenda e montagem; expõe `window.frame(t)` |
| `filmar.mjs` | quadros de teste e vídeo, com servidor interno |

## Parâmetros aprovados
Estilo aprovado pelo Felipe em 22/12 (trecho de 0 a 19,5 s).
