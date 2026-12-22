# Mudança: branch maquina-absurda/caso-frigideira

## O que mudou

1. **Filme do caso `casos/frigideira-risadinha/`**: 17 planos, 27,05 s, numa página só, com voz única em `eleven_v4`.
2. **Tempos num lugar só** (`estilo.js`): cortes e ações presos às palavras da voz.
3. **Mão que segue o cabo**: `noCabo` calcula pulso, palma e dedos a partir do objeto, em qualquer posição. Antes a mão era posta à mão, plano por plano.
4. **Conferência por número**: `window.conferir(t)` mede mão no cabo, frigideira e cabeças no filme inteiro. Achou a mão a 20 cm do cabo num plano e dentro da cabeça em outros dois, erros que passaram nas fotos.
5. **Cozinha**: chama com degradê (antes bolinhas), piso sem vazar luz nas juntas, parede limpa, porta com vão de verdade, janela, cadeira afastada do tampo.
6. **ARMADILHAS.md**: cinco linhas novas. Nada mudou no `nucleo/`.

## Antes e depois

| | Antes (preparação) | Depois |
|---|---|---|
| Enquadramento | bonecos encostavam nas bordas | tudo que importa dentro da área segura |
| Pega | mão e cabo separados | 3 a 7 cm entre o centro da palma e o eixo do cabo, em todos os planos |
| Ferro quente | vermelho chapado | base laranja e borda escura |
| Golpe | não existia | desce ao lado do personagem e acerta só o celular (56 cm até o centro da cabeça) |

---

# Mudança: branch maquina-absurda/caso-bomba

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
