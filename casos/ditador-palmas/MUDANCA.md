# MUDANÇA: caso novo "ditador-palmas" (branch monstro-fugiu/ditador-palmas)

## O que mudou e por quê

- **Pasta nova `casos/ditador-palmas/`.** Não muda nada em `nucleo/`, nem em outro caso, nem no `main`.
  - `pecas.js`: um boneco parametrizado novo (roupa, colete, saia, lenço, quepe, bigode, penteados), 5 figurinos e uma cápsula de vidro com placa e porta.
    - Texturas feitas em código: tijolo, paralelepípedo, piso octogonal, xadrez, tábua e parede suja.
    - Outras funções: retrato gerado do próprio boneco (`texturaRetrato`), moldura dourada e um ciclo de passo (`passo`).
  - `montagem.js`: junta vários takes numa página só (`iniciarFilme`), com tarja no topo, legenda palavra por palavra e a matriz de área segura.
  - `takes/t01_t03.js` e `takes/t04_t08.js`: os 15 primeiros segundos (roleta, Stálin, pátio, corredor, cozinha e retratos).
- **Por quê:** era preciso um vídeo novo no formato da referência, feito do zero. As peças são do caso, para não mexer no método sem aprovação.

## Antes e depois (revisão da cozinha)

- Antes: `revisao/antes_cozinha.jpg`. Um pano escuro do varal tampa a mesa, e você não aparece.
- Depois: `revisao/depois_cozinha.jpg`. A mesa, o vizinho, a idosa e a vizinha aparecem, e você entra pela direita.
- Visão geral do trecho: `revisao/folha_trecho_15s.jpg`, com 2 quadros por segundo.
- O vídeo do trecho com som fica fora do git: `C:\Trabalho\producao-nullnuclear\entrega\trecho_15s_previa.mp4`.

## Efeito nos próximos vídeos

- **`montagem.js` serve como modelo para qualquer vídeo narrado de vários takes.** Os tempos das palavras ficam em `narracao.js`, e a legenda e a tarja saem sozinhas.
  - Candidato a subir para `nucleo/` depois de aprovado.
- **A matriz de área segura na projeção** resolve de uma vez a regra de 1080x1920 para todo plano 3D. Assim não é preciso reenquadrar plano a plano.
- **O retrato renderizado do próprio boneco** serve para qualquer vídeo com cartaz, foto ou quadro de um personagem.
- **O boneco** cobre o elenco "pessoa comum" dos próximos temas do perfil (vizinhos, idosos, agentes).
