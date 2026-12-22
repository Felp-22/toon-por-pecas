# Mudança: branch maquina-absurda/caso-bomba

## Versão 3 (21 e 22/12): modo macio

**O que mudou**

1. **`nucleo/macio.js` (novo)**: modo opcional com luz real, sombra suave, escurecimento nos cantos, desfoque de lente, brilho e curva de filme. Traz também céu com nuvens de volume calculado uma vez no começo, ambiente interno para reflexos, `ajustarPalco` (área segura) e `varredura` (mechas, folhas, fitas).
2. **`nucleo/core.js`**: chave `MODO.macio`, desligada por padrão. Com ela ligada, `T()` cria material com luz real e o contorno não é desenhado.
3. **`nucleo/legenda.js`**: três opções novas e desligadas por padrão: centro, largura máxima e destaque da palavra falada.
4. **Caso refeito**: `personagens.js`, `cenarios.js` e `maquina.js` no lugar de `pecas.js`, e `takes/filme.js` reescrito. Mesma voz, mesmo roteiro, mesmos 14 cortes.
5. **ARMADILHAS.md**: 8 linhas novas.

**Por quê**: a versão 2 tinha céu preto no parque, aberturas pretas nos joelhos e nas mangas, "27 t" cortado e a legenda sobre o celular. O acabamento ficava longe da referência, e remendar o visual de tons chapados não fechava essa distância.

**Casos antigos não mudam**: três instantes da catapulta foram comparados ponto a ponto com o núcleo de antes e saíram idênticos.

**Como afeta os próximos**: caso novo pode ligar `MODO.macio` antes de criar as peças. O caso da frigideira (branch `maquina-absurda/caso-frigideira`) já usa.

## Versões 1 e 2 (16/12)

O texto abaixo é o registro da época. As peças citadas estão no histórico do git.

## O que mudou

1. **Caso novo `casos/bomba-saudade/`**: vídeo de 26,5 s (14 planos) no formato "conselho + máquina absurda" (bomba nuclear de 27 t lançada de um bombardeiro). Inclui CASO.md, estilo.js, vocabulario.txt, fichas/cortes.json, peças próprias (Caio, Bia, casa, parque, arsenal, bomba em corte, trena, painel de potência, bombardeiro, terreno, cogumelo), o filme inteiro numa página (`takes/filme.html`) e os scripts da narração.
2. **Fumaça nova**: a fumaça deixou de ser bolhas (esferas lisas) e virou tufos macios desenhados em textura (`texTufo`/`tufo`/`nuvemTufos`), usados no cogumelo, nas nuvens e no rastro do avião.
3. **Personagens com mais detalhe**: tecido com trama (malha, brim, moletom), tênis com sola, biqueira, cadarço e listra, capuz com cordão e bolso canguru, mãos com quatro dedos e polegar que fecham, olhos com íris, pupila, dois brilhos e pálpebra, cílios, bochecha, brinco, cabelo em mechas e lágrimas.
4. **Narração**: tradução mais longa que o original encaixada com atraso de até 0,27 s e aceleração de no máximo 5% (frases 4 a 9). Dois efeitos (ElevenLabs), 16 dB abaixo da voz, só onde a cena pede: brilho dos corações (2,60 s) e explosão (21,58 s).
5. **ARMADILHAS.md**: 5 linhas novas e genéricas (fumaça em bolhas, personagem simples, tradução mais longa, campo de visão em quadro vertical, tela dividida com viewport/scissor) e mais 1 (peça filha de objeto que muda de escala).
6. **Nada no `nucleo/`**: as peças novas ficam no caso, candidatas a promoção depois de um segundo uso.

## Por quê

- O Orquestrador apontou dois pontos abaixo do nível na catapulta: **fumaça em bolhas** e **personagens simples**. Os dois foram refeitos já neste vídeo.
- A revisão pela prévia em 360p antes do render final corrigiu: celular que não aparecia na orelha nem virado para a câmera, painel que tapava a placa "8 m", plano da explosão que cortava o Caio, e língua da boca aberta que aparecia solta na barriga (posição na escala errada).

## Antes e depois

`casos/bomba-saudade/docs/antes_depois.mp4` (0,3 MB, 4,5 s, sem som): à esquerda a catapulta (antes), à direita a bomba (depois). Quadros em `docs/antes_depois.jpg`.

- Personagem: catapulta 0,8 a 3,4 s contra bomba 4,0 a 6,6 s (olhos, tecido, capuz, mãos).
- Fumaça: chaminés da catapulta (15,4 s, bolhas) contra o cogumelo da bomba (21,6 s, tufos).

O vídeo inteiro fica fora do git: `C:\Trabalho\producao-maquina-absurda\v02-bomba\final.mp4`.

## Como afeta os próximos vídeos

- Os próximos da fila (empilhadeira Kalmar, namoro, judô até a órbita, Teide) reaproveitam o Caio, a Bia, o parque, a casa, os tufos de fumaça e a montagem da narração; mudam a máquina e os números.
- Toda fumaça, nuvem ou poeira usa tufos em textura, nunca esferas lisas.
- Peças filhas de um objeto que muda de escala (ex.: boca que abre) precisam de posição nas unidades do pai, não em fração do tamanho.
