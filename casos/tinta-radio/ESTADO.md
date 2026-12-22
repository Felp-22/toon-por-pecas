# Estado | tinta com rádio, vídeo inteiro (22/12/2026)

> **22/12, pedido do Orquestrador:** textos da tela em `textos.json` (pt e de), roteiro em `ROTEIRO_DE.md`, sem voz gravada. O português saiu idêntico em 27 quadros comparados.

> **Parado em 22/12 às 12:12 por ordem do Felipe: a direção mudou.** O vídeo passa a ser contado pela música, no estilo do original, com narração. Esperar o brief da conversa principal. Esta versão narrada fica guardada, com o render em 1080 interrompido.

- Pedido atual: prévia inteira de 67 s com voz e legenda, 540x960, 30 fps, até 12:20 de 22/12 (recado das 10:20). Render final em 1080x1920 só com o ok do Orquestrador.
- Montagem: `filme.mjs` (30 planos nos tempos de `audio/palavras_completa.json`). Planos novos em `planos.mjs` e `planos2.mjs`; elenco em `elenco.mjs`; cenários em `cenarios2.mjs`; corpo que curva e passada em `vivo.mjs`; boca e pincel de perto em `perto.mjs`.
- Voz: segunda gravação, inteira, sem corte e sem acelerar. Nada foi gravado nem gerado nesta etapa.
- Render: `filme_render.py 540|1080 [planos]` dentro de uma vaga. Trabalha numa cópia congelada do código. `filme_som.py` faz a mistura, `filme_fecha.py` junta e confere.
- Memória: até as 10:53 cada processo de desenho passava de 10 GB. Agora devolve as telas a cada quadro e fica em 0,15 GB.

## Escolhas minhas
- "Pra afinar a ponta" mostra o pincel aberto borrando um 4 fora da linha: é o motivo do gesto.
- "Ela morreu aos 24": cadeira vazia, avental e a flor do cabelo dela.
- "Era a tinta": o pincel risca o carimbo de sífilis e, no escuro, só o risco brilha.
- Tribunal: o juiz ergue a mão do juramento e a dela só chega ao peito.
- Fim: a luz apaga em "mil" e as costelas dela acendem. É encenação, como a caveira do começo.
- "ATESTADO DE ÓBITO | REGISTRO CIVIL, 1922": o documento é desenho nosso. Não pus o estado porque não conferi onde foi emitido.
- Placa "Proibido pôr o pincel na boca": resume a mudança de prática; o texto da placa é nosso.
