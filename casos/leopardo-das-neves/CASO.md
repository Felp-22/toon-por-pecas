# Caso: leopardo-das-neves

Vídeo vertical de 60 s, narrado, no formato "monte um bicho": um gato cai no Everest e, problema por problema, ganha as partes que o transformam num leopardo-das-neves. Escada de frases "Então... / Agora... / Mas...". O vídeo de referência não está no repositório: fica em `referencia/` (fora do git) e o render nunca lê essa pasta.

## Alvo de fidelidade [I-01]

| Eixo | Alvo |
|---|---|
| Tempo | cada frase em português na mesma janela da frase original (narração encaixada frase a frase) |
| Câmera | mesma gramática da referência: planos contínuos, chicotes entre planos, um corte seco no estouro do gelo |
| Composição | mesmos personagens e acontecimentos, modelados do zero |
| Estilo | 3D macio com pelo (não toon de contorno): luz de céu nublado, névoa azulada, nevasca em riscos |

## Decisões do caso

- **Pelo em cascas** (`pecas.js`, `pelo()`): cada parte do corpo é um InstancedMesh de ~30 cascas. Comprimento, cor (preto → cinza-fumaça), manchas/rosetas e gelo são uniformes animados; o bichano é o mesmo modelo do começo ao fim. Cabeça e pernas crescem menos (`k`) para não cobrir os olhos.
- **Sem contorno preto** neste caso: a referência é 3D macio. O núcleo continua com contorno para outros casos.
- **Uma página para o filme todo** (`takes/filme.html`): as tomadas são uma tabela de câmeras por tempo (PLANO.md §3) e a atuação é uma tabela de trilhas por tempo. Chicotes entre tomadas misturam as duas câmeras e borram o quadro na horizontal.
- **Textos de tela em português** e unidades do Brasil (cm, m, °C). Selos em y≈290 (área segura), legenda palavra a palavra em y≈1190.
- **Servidor local em porta própria** (127.0.0.1:18734), porque a 8766 é usada por outro trabalho na mesma máquina. Rodar com `PORTA=18734`.

## Narração e som

- Voz ElevenLabs "Will" (pt-BR), eleven_v4, gerada uma vez; encaixada por frase (`narracao/palavras.json` tem o tempo final de cada palavra).
- Efeitos ElevenLabs sound-generation, um arquivo por efeito, a 16 dB do RMS da voz (mínimo 10). Ficam fora do git (`../audio/sfx`).

## Tomadas

| Faixa | Tomadas | Situação |
|---|---|---|
| 0 a 15 s | T01 a T09 | aprovado pelo Orquestrador |
| 15 a 60 s | T10 a T30 (lista em `PLANO.md`, seção 7) | feito; vídeo final de 60 s entregue |

## Lições do vídeo inteiro

- **Rabo em cadeia:** a base gira na ordem 'YXZ'. Assim o giro lateral age depois de deitar o rabo; na ordem XYZ, o giro lateral não fazia nada. Para achar a pose do cachecol, simulei a cadeia em Python (`trabalho/rabo_sim.py`, fora do git), em vez de testar no olho.
- **Rosetas em cascas:** anel fino (miolo a 66% do raio) e poucos cortes leem melhor. Anel grosso e muito quebrado borra e vira mancha.
- **Legenda:** largura máxima de 640 px centrada em 540, para não passar de x=887 abaixo de y=1110.
