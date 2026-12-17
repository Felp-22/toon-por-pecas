# Conceito: "Siga o dinheiro" (dossiê vertical)

## A ideia

Mesma história e mesma fala da referência, frase por frase, em português. Na tela, um **dossiê vivo em pé**: cada frase abre uma "prova" (foto recortada, manchete, mapa, gráfico) que a câmera percorre de cima para baixo, enquanto as palavras-chave são carimbadas no ritmo da voz.

A referência é deitada (16:9). A entrega pedida é **vertical 1080x1920**. Por isso não copio enquadramentos: refaço cada plano para a tela em pé, empilhando foto e texto, e uso a altura como eixo de movimento (a câmera desce pelo dossiê, como um dedo rolando o celular).

## Linguagem visual (vale para o vídeo inteiro)

| Elemento | Regra |
|---|---|
| Fundo | preto quase puro (#0B0B0B) com grão leve; papel creme (#EFEDE8) só em manchetes e no diagrama |
| Destaque | verde Nvidia #76B900 (dinheiro, Nvidia, "a verdade"); vermelho #E23B2E (China, perigo, queda); laranja #F28C28 (Trump) |
| Pessoas | sempre recortadas, preto e branco ou meio-tom, com contorno branco de 10 px e sombra dura |
| Texto grande | grotesca condensada, apertada, caixa alta nas palavras de impacto |
| Texto de dado | monoespaçada tipo máquina de escrever |
| Destaques de estilo | gótica vermelha para o nome do Jensen; serifa itálica para "sedução" e "dinheiro" |
| Etiquetas | caixinhas brancas com texto preto que surgem palavra por palavra, no instante da fala |
| Movimento | a câmera nunca para: aproximação lenta, deslize vertical, profundidade entre camadas (parallax) |
| Transições | glitch, flash branco, inversão, tremor; sempre no instante do efeito sonoro correspondente |

## Técnica (do repositório, adaptada)

- O método do `toon-por-pecas` monta cada plano como uma página que entrega o quadro do tempo t (`window.frame(t)`), e o `nucleo/render.mjs` grava quadro a quadro com o ffmpeg. Uso o mesmo pipeline.
- No lugar do Blender e do Three.js, cada plano é uma pilha de camadas 2D (canvas). A câmera é a mesma ideia do `nucleo/camera.js`: **teclas de câmera** (posição, zoom, giro) interpoladas suavemente, só que num plano 2,5D, onde cada camada tem uma profundidade e se move menos ou mais (parallax).
- Fotos: fontes públicas (ver `FONTES.md`), recortadas com rembg e tratadas aqui (preto e branco, meio-tom, duotone).
- Som: voz ElevenLabs eleven_v4 gerada uma vez, encaixada frase por frase nas janelas da referência; efeitos ElevenLabs nos mesmos instantes; trilha própria; fundo pelo menos 10 dB abaixo da voz (medido).

## O que NÃO entra

Nenhum quadro, recorte ou som do reel original. O nome/@ do autor da referência não aparece no vídeo; o cartão final é nosso, sem marca.
