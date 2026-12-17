# MUDANÇA: do trecho aprovado ao vídeo inteiro

Branch: `edicao-um-prompt/caso-edicao-um-prompt`. Nada foi mudado no `main`.

## O que mudou e por quê

| O quê | Onde | Por quê |
|---|---|---|
| Planos P13 a P43 (17,5 a 92 s): 31 planos novos | `takes/video.js` | o Orquestrador aprovou o trecho e pediu o vídeo inteiro |
| 14 poses de mão e inclinação de corpo e cabeça, trocando por frase | `takes/video.js` (`GESTO_E`, `GESTO_D`, `CORPO`, `NEGA`, `DIGITA`) | correção 2 do Orquestrador: "mais gestos nas frases de ênfase" |
| Coreografia de telas voando (P16, P20, P25, P33, P36) | `takes/video.js`, `graficos.js` (`voar`) | correção 3 do Orquestrador: "telas voando quando o roteiro falar delas" |
| Peças novas: mesa, agência, quarto escuro, trilheiro, trilha, lago, mesa de jogo | `pecas.js` | lugares do roteiro de 17,5 s em diante |
| Gráficos novos: programa de edição, balão, ícone, changelog, notificação, relógio, cursor, visor de câmera, papel | `graficos.js` | interfaces do roteiro, todas desenhadas do zero |
| Proteção do raio negativo em `retangulo` e tamanho mínimo em `pasta` | `graficos.js` | o render parava em 60,6 s com "radius negative" quando a pasta nascia com escala de mola perto de zero |
| 135 efeitos nos instantes da referência (de 17,5 s em diante: cliques, estalos, bip de gravação, digitação, notificações, golpe final) | `sons/eventos.json` | regra do pedido: todos os efeitos, no mesmo instante |
| Corte seco da trilha (fade de 20 ms) em 91,4 s | `ferramentas/mixar.py` (`"sai"`) | o fim do vídeo é um corte seco: a trilha não pode sumir devagar |
| Uma palavra só aparece uma vez na tela (P15, P31) | `takes/video.js` | achado na revisão: texto grande e legenda repetiam a mesma palavra |
| Legenda branca no P28 | `takes/video.js` | legenda escura sobre a camiseta cinza não se lia |
| Insight I-23 (gesto por frase, lista vira coreografia, palavra única na tela, raio negativo) | `INSIGHTS.md`, `ARMADILHAS.md`, `papeis/05-atuacao.md` | ritual do método |

**Correção 1 não feita, de propósito:** em 00:03 a voz diz "tem medo" (tradução 1 para 1 da fala original). Trocar o texto por "temido" deixaria a tela diferente da voz. O "temido" já aparece em 14,2 s, onde a voz diz "temido". O Orquestrador foi avisado e pode pedir a troca.

## Antes e depois

`docs/antes_depois.mp4` (0,5 MB, 17,5 s): à esquerda, o trecho aprovado; à direita, os mesmos 17,5 s no vídeo final. No trecho, a diferença é pequena de propósito, porque ele já estava aprovado. As mudanças grandes estão de 17,5 s em diante, que antes não existiam.

## Efeito nos próximos vídeos

- **Fala para a câmera:** os gestos passam a ser escritos por frase. A lista de poses (`REP`, `ABERTA`, `APONTA`, `CONTA(n)`, `PUNHO`, `CORTA`, `NAO`, `PALMA`, `SI`...) e o `CORPO` com inclinação servem de ponto de partida.
- **Listas na fala:** viram objetos que voam e pousam na palavra (`G.voar`), cada um com o seu som.
- **Revisão:** folha de contato a 1 quadro por segundo do vídeo inteiro, procurando pose repetida, lista sem movimento e palavra repetida na tela (I-23).
- **Tempo:** o render do vídeo inteiro em 1080x1920 levou cerca de 1 min, então dá para renderizar o final sem esperar a madrugada.
