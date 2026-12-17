# Caso: panela de pressão

"Por que a panela de pressão não explode" é o vídeo nº 2 próprio da linha @vilaoxheroi. É um vídeo vertical de 86,3 s, com tema e roteiro escritos do zero, sem vídeo de referência. Os fatos e as fontes estão em `roteiro-fontes.md` (fonte principal: manual Tramontina).

## Alvo de fidelidade

| Eixo | Alvo |
|---|---|
| Fatos | quase o dobro da pressão do ar (80 kPa a mais, cerca de 1,8 vez); água a ~117 °C em vez de 100 °C; o peso apoiado no furinho levanta e deixa o vapor sair; a espuma ou a panela cheia demais entopem o furinho; o pino de segurança sobe e solta o vapor; se os dois entopem, a borracha é empurrada para fora pela janela da tampa; a trava (válvula interna) não deixa girar a tampa com pressão; nunca forçar: apagar o fogo e esperar o vapor sair |
| Tempo | o da narração (`narracao/tempos.json`). Cada efeito em `takes/eventos.js` cai numa ação no mesmo instante |
| Câmera | uma curva contínua, sem corte seco, sempre em movimento |
| Estilo | panela de alumínio em corte com hachura; peças com contorno preto (peso cinza, pino vermelho, borracha laranja, trava amarela); manômetro no canto; legenda de uma palavra |

## Decisões do caso

- **Unidade: metro.** Medidas próximas de uma panela de 4,5 L: raio interno de 11 cm e altura de 15,8 cm.
- **Peça redonda = três partes.** Uma face de corte (placa de 1,5 mm com hachura em z = 0), a meia-volta de trás (lathe aresta por aresta, juntado em uma geometria) e a meia-volta da frente. A frente sai pelo corte no começo (lista `FRENTE`).
- **Sem z-fighting:** a lateral da placa usa o mesmo material do lathe, e as superfícies que se cobrem ficam a 0,2–0,5 mm uma da outra.
- **Tampa que abre sem atravessar a alça:** primeiro gira −0,38 rad em y (a metade de trás sai da alça do corpo), depois sobe 7,5 cm. Os ganchos do baioneta são peças separadas que somem ao girar.
- **Pressão em uma curva só** (`PRESSAO` em `atuacao.js`). Ela move o peso, o pino, a borracha, os jatos de vapor e o manômetro.
- **Resumo final peça por peça:** a câmera passa no peso, no pino, na borracha e na trava, uma de cada vez, para os nomes não se encostarem.
- **Servidor da checagem:** a porta 8766 pode estar em uso por outro agente; use `PORTA=8777` com um servidor próprio.

## Ferramentas

- `ferramentas/gerar_audio.mjs`, `gerar_narracao.mjs`, `gerar_mix.mjs`: voz (eleven_v4), tempos e mixagem.
- `ferramentas/render.mjs`: vídeo inteiro na placa (h264_nvenc) e junção do áudio. Rodar pela trava (`nucleo/pc/com_trava.ps1`).
- Checagem: `node nucleo/checar.mjs pagina=casos/panela/takes/video.html global=1 de=0 ate=86.3 curva=casos/panela/takes/cameras.js limite=25`.

## Revisão

- Prévia: o fogo saía do quadro em 75,4–75,8 s, então a câmera passou a mirar mais baixo. No resumo, os rótulos peso, pino e borracha se encostavam; agora a câmera visita uma peça por vez.
- Orquestrador: o ✓ cobria o R de "OUTRO CAMINHO" (49–53 s). O ✓ agora aparece antes do letreiro e ao lado do pino.
- Final: 86,27 s, 0 cortes secos, maior trecho parado de 0,5 s, checador sem problemas.
