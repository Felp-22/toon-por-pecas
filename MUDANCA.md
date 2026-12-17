# Mudança do branch pecaporpeca/caso-panela

Este branch saiu de `pecaporpeca/caso-sifao` (commit 6a76332). O main não foi tocado.

## O que mudou e por quê

- **Caso novo `casos/panela`.** É o vídeo nº 2 próprio da linha, "Por que a panela de pressão não explode", com 86,3 s. Segue o modelo do sifão: os fatos com fonte (`roteiro-fontes.md`) e a narração (`narracao/tempos.json`) servem de alvo, porque não há referência.
- **Peças redondas em corte.** No sifão, tudo era cano (`caminhos.js`). Aqui as peças são de revolução: corpo, tampa, borracha, peso e pinos. Cada uma tem três partes (`takes/pecas.js`, função `peca`):
  - uma face de corte com hachura;
  - a meia-volta de trás;
  - a meia-volta da frente, que sai pelo corte.
- **Perfis em `takes/geo.js`, sem three.js**, para o checador e o Node lerem também.
- **Uma curva de pressão só** (`takes/atuacao.js`). Ela move o peso, o pino, a borracha, o vapor e o manômetro. Assim a história, "sobe a pressão → uma peça solta → a pressão cai", fica coerente em todas as peças.
- **Tampa que abre sem atravessar nada:** primeiro gira, depois sobe. Os ganchos do baioneta somem ao girar.
- **Ferramentas copiadas do sifão** e apontadas para `casos/panela` (render com duração de 86,3 s).

## Antes / depois (arquivos locais, fora do git)

- Antes: não havia vídeo deste tema na linha. O caso anterior é o sifão: `E:\Trabalho\video-09-sifao-toon\final.mp4`.
- Depois: um trecho de 8 s (1,5 MB) com a tampa abrindo e o resumo peça por peça, em `E:\Trabalho\video-10-panela-toon\depois_76-84s.mp4`.
- Outros arquivos na mesma pasta:
  - `final.mp4`, o vídeo final;
  - `folha.jpg`, com 1 quadro por segundo.

## Como isso afeta os próximos vídeos

- **Geladeira, fechadura e descarga:** podem reusar `peca()` / `meiaVolta()` para qualquer peça redonda em corte. Exemplos: o cilindro da fechadura, a boia e a válvula da descarga, o compressor.
- **Uma grandeza física que governa a cena:** a "pressão" daqui pode virar a temperatura na geladeira ou o nível na descarga. Uma curva só e todas as peças lendo dela.
- **Resumo final:** passar a câmera numa peça por vez evita rótulos encostados quando as peças ficam perto.
- **Na prática:**
  - a prévia de 540x960 levou 57 s, e o final de 1080x1920, cerca de 130 s;
  - a porta 8766 pode estar ocupada por outro agente, então use `PORTA=<outra>`.
