# MUDANÇA: caso novo `gato-de-rua` (só a pasta do caso; núcleo e main intocados)

## O que mudou
- Caso novo em `casos/gato-de-rua/`: `estilo.js`, `pecas.js` (gato, Mainha, roda, caixa, tigela e a rua inteira, de peças low-poly sem contorno), `takes/montagem.html/.js` (19 planos numa página só), `narracao/palavras.txt`, `CASO.md`, `vocabulario.txt`, `revisao/medir.mjs`.
- Nada mudou em `nucleo/`.

## Por quê
- A referência é sem contorno e com faces planas; as primitivas do núcleo põem contorno. Por isso o caso tem as próprias primitivas.
- Uma página por vídeo (e não um take por arquivo) porque o vídeo é um cenário só com 19 cortes curtos. A continuidade sai de graça e o render de 17 s leva cerca de 10 s em 720p.

## Antes e depois (trecho 0–17,2 s)
- `revisao/antes_depois.jpg` (110 KB). Em cima, a primeira prévia: câmera dentro do gato (P3, P7), orelhas cortadas (P5), braço caído. Embaixo, depois da revisão.
- `revisao/trecho_360.mp4` (0,4 MB): trecho revisado, com voz e trinco.

## Efeito nos próximos vídeos
- **Medir antes de enquadrar** (`medir.mjs`): o erro mais caro do trecho foi enquadrar "no olho" sem saber o tamanho real das peças. Vale para qualquer caso.
- **Mirar braço depois de posicionar o boneco:** `apontar()` agora atualiza a matriz dos pais (`updateWorldMatrix(true,false)`). Sem isso, a mira usa a posição do quadro anterior.
- **Aspas na legenda** quebram a divisão em blocos do núcleo (`fi."` não termina em ponto). O caso tira as aspas antes. Candidato a correção no núcleo, sem mexer agora.
