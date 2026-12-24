# MUDANÇA: caso lidando-01
**O que mudou:** caso novo em `casos/lidando-01`. O núcleo não foi alterado.

**Por quê:** a referência pede 3D macio, sem contorno e sem degraus de sombra. O material do núcleo é de desenho com traço.

**O que é novo no método (candidato, ainda dentro do caso):**
1. Sombra macia por média de várias posições do sol no mesmo quadro (`video.js`).
2. Braços e pernas por alvo: diz-se onde a mão fica e o cotovelo se resolve (`pecas.js`).
3. Um vídeo por página: o corte segue o tempo da palavra, então trocar a voz refaz os cortes sozinho.
4. `abrir.mjs`: usa 127.0.0.1 e mostra erro da página na hora, em vez de esperar 60 s.

5. `render.mjs` em trechos de 8 s com retomada: a placa de vídeo reiniciou no meio e o render antigo seguia gravando quadros vazios sem avisar. Agora ele para, reabre o navegador e refaz só o trecho.

**Antes e depois:** antes, a referência; depois, o nosso: `C:\Trabalho\producao-jules\lado_a_lado.mp4` (arquivo local, fora do git).

**Efeito nos próximos vídeos:** personagens, cenários e celular já servem para os próximos roteiros deste nicho.
