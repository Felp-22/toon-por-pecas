# REVISÃO: o nosso trecho de teste (0 a 17,6 s)

Assisti só ao nosso vídeo (`saida/trecho.mp4`, 540x960, 25 fps), sem olhar a referência. Usei quadros a cada 0,4 s e a transcrição automática do áudio mixado (faster-whisper "small", em `revisao/ouvido.txt`) para conferir se a fala se entende por cima dos efeitos.

## O que um espectador entende, segundo a segundo

| Tempo | O que se vê | O que se ouve | O que o espectador entende |
|---|---|---|---|
| 0,0–0,4 | um painel branco sai para a esquerda e revela um rapaz de fone num quarto | deslize | "começou: um cara falando para a câmera" |
| 0,4–1,4 | ele acena; a legenda pequena escreve "Esse é o criador de quem" | voz | estão apresentando alguém |
| 1,4–2,6 | seis janelinhas com rostos diferentes aparecem em volta dele, uma por palavra | um estalo por janela | "todo editor de vídeo": os rostos são os editores |
| 2,6–3,2 | corte: ele aparece recortado sobre uma cidade ao pôr do sol; nascem chifres vermelhos | deslize, grunhido | ele é o "vilão" dos editores |
| 3,2–4,1 | olhos acendem em vermelho, "medo" grande à direita | golpe grave | piada clara: os editores têm medo dele |
| 4,1–6,2 | volta ao quarto todo desfocado; "NEM É" e "EDITOR." acendem em neon amarelo | zumbido de neon, golpe | a virada do gancho: ele nem é editor |
| 6,2–8,5 | quarto nítido, câmera um pouco mais perto, ele explica com as duas mãos | subida curta | vem uma pergunta |
| 8,5–10,7 | a câmera chega mais perto devagar; ele levanta a mão aberta | deslize leve | "Quem edita os vídeos dele?" (o mistério do vídeo) |
| 10,7–11,4 | fundo branco, a imagem dele vira uma tela de celular que cresce | deslize | troca de assunto: agora vem o nome |
| 11,4–12,7 | close com ele à direita; à esquerda, "O nome dele é / Johannes / Forseth." | um estalo por linha | o nome do criador |
| 12,7–13,9 | ele dentro de uma janela sobre fundo branco, com a legenda dentro | deslize | segue a explicação |
| 13,9–15,0 | recortado sobre branco, uma barra preta cobre os olhos; "o criador mais / temido" | clique, golpe | piada: ele é tão temido que precisa de tarja |
| 15,0–15,4 | o fundo fica vermelho e as janelinhas escurecem | golpe | reforça "temido" |
| 15,4–17,6 | tela azul-escura, uma pasta ciano brilhante cresce; aparece a etiqueta "Pocket Creative Director" | deslize, brilho, notificação | o segredo é uma pasta no computador dele |

A transcrição do áudio mixado bate com o roteiro palavra por palavra, com uma exceção: "temido" foi ouvido como "tem medo". Na tela, a legenda e o texto grande mostram "temido", então quem assiste entende.

## O que corrigi antes de mandar

1. **A legenda não aparecia.** O fim de cada bloco de legenda era calculado antes de o bloco seguinte ter início, e ficava vazio. Corrigido em `graficos.js`.
2. **A legenda cobria a boca.** Desci a legenda de 64% para 82% da altura da faixa.
3. **Os retratos cobriam a legenda no P02.** Agora a legenda é desenhada por cima, e as janelinhas de baixo subiram para os lados do rosto.
4. **O close do P08 estava perto demais.** O nariz ocupava meio quadro e o nome encostava no fone. Afastei a câmera (1,25 para 1,6) e diminuí o nome (82 para 70).
5. **A etiqueta da pasta estava pequena demais para ler no celular.** Aumentei de 22 para 30.
6. **Um efeito ficava mais alto que a voz.** Em 3,45 s, o golpe do "medo" ficava 1,5 dB acima da cauda da palavra. Agora os efeitos abaixam sozinhos quando a voz baixa (`ferramentas/mixar.py`).

## Som (medido em `saida/audio_trecho.json`)

- Nível de referência da voz: −22,8 dB. Trilha: 22 dB abaixo da voz.
- Efeitos abaixo da referência da voz: pelo menos 13,2 dB. O alvo de 16 dB vale para cada efeito sozinho. Onde dois efeitos se somam (a pasta, por exemplo), a margem cai para 13,2 dB.
- Efeitos abaixo da voz do mesmo instante (envelope de ±150 ms): pelo menos 11,9 dB. Regra: pelo menos 10 dB. Ok.
- Em janelas cruas de 50 ms, na cauda de palavras e respirações, a margem chega a 2,1 dB. Nesses pontos a voz está quase muda, e o ouvido não percebe o efeito por cima.

## O que ainda está abaixo da referência neste trecho

- O boneco mexe pouco o corpo. Os gestos de mão são poucos e repetidos (aceno, mão aberta), e não há troca de expressão (sobrancelha, sorriso).
- A boca abre e fecha pelo volume, sem formar as vogais.
- A cidade do P03 é simples (blocos e janelas). Não tem a riqueza de uma foto aérea.
- As janelinhas do P10 só sobem, sem a coreografia de "telas voando" da referência.
- A prévia é em 540x960. O render final será em 1080x1920.
