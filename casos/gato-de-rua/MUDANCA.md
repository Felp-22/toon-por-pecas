# MUDANÇA v2: "Seu Zé da padaria" (só a pasta do caso; núcleo e main intocados)

## O que mudou
- `pecas2.js`: gato de rua novo (corpo em tubos curvos com textura estável, pelo rajado pintado, orelha rasgada, pálpebras na cor do pelo, mandíbula, respiração, rabo e orelhas com pose), Seu Zé (avental, gorro, bigode, vassoura, braços com IK de 2 ossos), fatia de mortadela e a calçada da padaria (porta de aço, prateleiras, lixeira, poste, casas).
- `takes/padaria.html/.js`: 12 planos das falas 1 a 8; os instantes dos eventos saem das palavras da voz (`window.EVENTOS`).
- `takes/galeria2.*`: galeria de poses para conferir a modelagem.
- `narracao/v2/`: tempos das falas, palavras e envelope da boca (60 qps).
- `estilo.js`: `TOON2` (rampa de 4 tons).
- Fora do repositório: `audio/v2/montar_trecho.py` (corte nos silêncios medidos) e `audio/v2/mixar_v2.py` (efeitos da biblioteca, -16 LUFS).

## Por quê
- O Felipe recusou a v1 (modelagem fraca, sem graça, não era gato de rua). A v1 continua no repositório, sem uso.
- Tubo com referencial estável (u=0,25 = costas): sem isso, as listras giravam ao dobrar o corpo.
- Boca pelo volume da voz, e não por fonema: é simples, bate com a voz e não precisa de outro serviço.

## Efeito nos próximos vídeos
- **Eventos a partir das palavras:** a fatia cai e a porta sobe no instante da palavra, medida na voz. Se a voz mudar, as ações acompanham.
- **`alimiter` do ffmpeg sobe o volume sozinho** (`level` ligado por padrão): use `level=disabled` depois do `loudnorm`, senão o pico vai a 0 dBFS.
- **`quadro.mjs` junta o tempo ao nome de saída** (`x.jpg` vira `x.jpg_4.90.jpg`): passe só o prefixo.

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
