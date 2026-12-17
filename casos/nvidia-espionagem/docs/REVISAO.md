# Revisão como espectador

Assisti ao NOSSO vídeo sozinho, sem a referência do lado, quadro a quadro (4 quadros por segundo) e com o som. A pergunta em cada ponto: alguém que nunca viu o original entende o que está acontecendo?

## Rodada 1: trecho piloto (0 a 15 s)

Arquivo: `saida/piloto_540_som.mp4` (540x960, 30 qps, prévia em resolução baixa).

### O que estava errado e foi corrigido

| Onde | Problema visto | Correção |
|---|---|---|
| 0 a 2,4 s | Tela preta só com "VOCÊ DEVE": faltava o retrato do Jensen | Retrato frontal recortado da audiência no Senado, em P&B, com borda que some no escuro (operação nova `esfuma`) |
| 0 a 2,4 s | Recorte com degraus e o braço de outra pessoa | Áreas apagadas (`apaga`) e borda esfumada em vez de contorno branco |
| 1,0 s | "Jensen ■ Huang" saía pela direita da tela | Tamanho 150 → 124 |
| 7,9 s | "MAIOR." cortado na borda | Etiqueta mais à esquerda e menor (200 → 170) |
| 9,0 s | Nome gótico escondido atrás da cabeça | Nome sobe (y 330 → 250) e o recorte desce e diminui |
| 9,0 s | Recorte do juramento com o braço e a cabeça de quem estava atrás | Corte mais justo e duas áreas apagadas |
| 12,6 s | Retrato da Alice com o rosto de outra pessoa no cabelo | Área apagada à direita |
| mira | Mira fora do centro do rosto | Posição do rosto ajustada no recorte |

### O que conferi e está certo

- **Voz:** transcrevi a voz em português com o Whisper. Bate palavra por palavra com o `ROTEIRO_PT.md` (nenhuma frase cortada, trocada ou inventada).
- **Sincronia:** cada palavra na tela entra no tempo real em que é falada (tempos de `narracao/palavras_pt.json`).
- **Som:** os efeitos dos 15 s (s01 a s10) caem nos cortes e nos impactos. A margem voz/efeitos nunca fica abaixo de 13,1 dB (mediana 17,2 dB), acima do mínimo de 10 dB.
- **História:** em 15 s dá para entender quem é o Jensen (nome, cargo, ficha), que há uma mulher na história (brinde e abraço), que o caso foi parar no Senado e que ela é acusada de espionagem.

### Pontos de atenção (não deu para resolver no piloto)

- **"EUA" na voz:** o Whisper escreveu "Zedua" / "Eduard", o que mostra que a sigla sai rápida e colada. A voz é gerada uma vez só (regra), então não regenerei. Nas cenas com "EUA" o texto na tela mostra "EUA" para o espectador não ter dúvida.
- **Logo da Nvidia:** uso o nome "NVIDIA" escrito com a nossa fonte e brilho verde, não o logotipo oficial (marca registrada). Fica claro e evita copiar a arte da marca.
- **Foto do abraço (5,3 a 6,9 s):** a foto original tem luz azul forte do palco; deixei menos saturada, mas o tom frio continua.
- **Prévia em 540x960:** os textos pequenos da ficha (fonte mono) ficam miúdos nesta prévia; no render final 1080x1920 ficam legíveis.
