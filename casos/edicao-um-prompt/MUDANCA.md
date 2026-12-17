# MUDANÇA: do vídeo 3D à edição sobre a filmagem real

Branch: `edicao-um-prompt/caso-edicao-um-prompt`. Nada foi mudado no `main`.

## Correção do Felipe (17/12, noite): edição sobre filmagem real, não recriar a pessoa

> "Não era pra fazer 3d, era pra copiar somente o estilo de edição. Não refazer 3d."

**Lição:** quando o pedido é "copiar o estilo de edição", a base é a filmagem real da pessoa falando. O trabalho é só a camada de edição (faixas, legenda palavra a palavra, textos grandes, neon, telas, sons, chamada "Comente X"). Não se recria a pessoa nem o cenário em 3D. Na dúvida sobre a base (filmar de novo, usar a original, recriar), perguntar ao Orquestrador antes de produzir.

| O quê | Onde | Por quê |
|---|---|---|
| Base = filmagem original do Forseth (faixa do meio), sem o texto em inglês | `ferramentas/limpar.py` | escolha do Felipe: refazer só a edição por cima da filmagem dele |
| Tirar o texto em inglês: um detector de texto acha as letras, só os traços viram máscara (não o retângulo, para não borrar o rosto), a máscara soma 3 quadros antes e depois (texto em fade) e o buraco é preenchido pelos vizinhos | `ferramentas/limpar.py` | não existe versão limpa da filmagem. Decisão minha, anotada: onde o texto grande cobria o rosto (neon "NOT EVEN"), o preenchimento fica borrado, mas o texto em português no mesmo lugar cobre |
| Página nova só 2D: quadro limpo por baixo, português por cima nos mesmos lugares e instantes do inglês | `takes/real.html`, `takes/real.js` | a edição em pt segue as posições medidas em `saida/limpo/caixas.json` e os cortes da filmagem |
| Frases longas em duas metades: a segunda metade começa junto com a metade da fala original (F06 "é uma pasta..." em 15,62 s; F09 "e uma indústria..." em 27,54 s) | `ferramentas/colocar_voz.py` (`METADES`) | a imagem agora é a dele e corta nesses instantes; a voz pt (eleven_v4, a mesma) precisa cair junto |
| Efeitos do trecho movidos para os cortes da filmagem (neon 5,04; golpe 5,36 e 15,34; deslize 15,92; brilho da pasta 16,66; notificação 17,0; deslize 17,76) | `sons/eventos.json` | os instantes vinham dos planos 3D; agora seguem os cortes do original |
| Áudio: só a nossa mixagem (voz pt + efeitos e trilha da ElevenLabs). Nenhum som do original, então não foi preciso separar voz e música | `ferramentas/mixar.py` (sem mudança) | a voz em inglês sai inteira junto com o áudio original |

O vídeo 3D (`takes/video.js`) fica no branch como histórico, mas não é mais a entrega.

## Vídeo inteiro sobre a filmagem real (17/12, noite)

| O quê | Onde | Por quê |
|---|---|---|
| Limpeza de 17,5 a 92 s, em pedaços e em prioridade baixa | `ferramentas/limpar.py` | pedido do Orquestrador: o vídeo inteiro sobre a filmagem original |
| Ajustes por trecho: `proteger` (rosto em 49 s, ícone do Claude, Ae, Pr, REC, timecode, data, números 3, 2 e 1), `apagar` (restos de "Johannes's", "all of", "their client installed it"), `placa` (neon) e `painel` | `ferramentas/limpar_ajustes.json` | o detector de texto apagava partes da imagem e deixava restos; só o lado a lado mostrou |
| 83 telas e interfaces em português, no lugar e na cor do inglês (abas, notas, balões, cartão do After Effects, registro de mudanças, notificação) | `ferramentas/interface.py`, `ferramentas/interface_pt.json`, `takes/interface.json` | regra do pedido: refazer em português as telas e interfaces |
| Planos P13 a P42: legenda palavra a palavra, textos grandes, contadores 6.400 e 10.000 | `takes/real.js` | mesmos lugares e instantes do original |
| Efeitos revistos: 17 saíram (relógio, coração, calendário, digitação e outros que eram do 3D), os demais foram para o corte ou a palavra da filmagem; trilha sai no corte para preto (90,88 s) | `sons/eventos.json` | cada som nasce de algo que acontece na filmagem. Margem mínima de 10,8 dB abaixo da voz |

**Defeitos do trecho corrigidos:**
- Resto de "es" no rosto (11,2 a 11,5 s): ajuste `painel` no lugar do texto.
- Borrão sob o neon (5,0 a 6,3 s): ajuste `placa`, que mistura a máscara do neon com um quadro sem texto.
- Preenchimento na camiseta (14,8 s): não é defeito da limpeza. Os cartões claros sobre a camiseta já estão no original nesse instante (são as janelas que voam). Nada foi mudado ali.

**Ainda visível, de propósito:** manchas leves de preenchimento em 29,6 e 44,6 s, onde o texto em português fica por cima.

## (Antes da correção) O que mudou e por quê

| O quê | Onde | Por quê |
|---|---|---|
| Planos P13 a P43 (17,5 a 92 s): 31 planos novos | `takes/video.js` | o Orquestrador aprovou o trecho e pediu o vídeo inteiro |
| 14 poses de mão e inclinação de corpo e cabeça, trocando por frase | `takes/video.js` (`GESTO_E`, `GESTO_D`, `CORPO`, `NEGA`, `DIGITA`) | correção 2 do Orquestrador: "mais gestos nas frases de ênfase" |
| Coreografia de telas voando (P16, P20, P25, P33, P36) | `takes/video.js`, `graficos.js` (`voar`) | correção 3 do Orquestrador: "telas voando quando o roteiro falar delas" |
| Peças novas: mesa, agência, quarto escuro, trilheiro, trilha, lago, mesa de jogo | `pecas.js` | lugares do roteiro de 17,5 s em diante |
| Gráficos novos: programa de edição, balão, ícone, changelog, notificação, relógio, cursor, visor de câmera, papel | `graficos.js` | interfaces do roteiro, todas desenhadas do zero |
| Proteção do raio negativo em `retangulo` e tamanho mínimo em `pasta` | `graficos.js` | o render parava em 60,6 s com "radius negative" quando a pasta nascia com escala de mola perto de zero |
| 135 efeitos nos instantes da referência (de 17,5 s em diante: cliques, estalos, bip de gravação, digitação, notificações, golpe final) | `sons/eventos.json` | regra do pedido: todos os efeitos, no mesmo instante |
| Corte seco da trilha (fade de 20 ms) em 91,4 s | `ferramentas/mixar.py` (`"sai"`) | o fim do vídeo é um corte seco: a trilha não pode sumir devagar |
| Uma palavra só aparece uma vez na tela (P15, P31) | `takes/video.js` | achado na revisão: texto grande e legenda repetiam a mesma palavra |
| Legenda branca no P28 | `takes/video.js` | legenda escura sobre a camiseta cinza não se lia |
| Insight I-23 (gesto por frase, lista vira coreografia, palavra única na tela, raio negativo) | `INSIGHTS.md`, `ARMADILHAS.md`, `papeis/05-atuacao.md` | ritual do método |

**Correção 1 não feita, de propósito:** em 00:03 a voz diz "tem medo" (tradução 1 para 1 da fala original). Trocar o texto por "temido" deixaria a tela diferente da voz. O "temido" já aparece em 14,2 s, onde a voz diz "temido". O Orquestrador foi avisado e pode pedir a troca.

## Antes e depois

`docs/antes_depois.mp4` (0,7 MB, 20 s): à esquerda, o original em inglês; à direita, a nossa edição em português sobre a mesma filmagem, com a voz pt e os efeitos.

## Efeito nos próximos vídeos

- **Fala para a câmera:** os gestos passam a ser escritos por frase. A lista de poses (`REP`, `ABERTA`, `APONTA`, `CONTA(n)`, `PUNHO`, `CORTA`, `NAO`, `PALMA`, `SI`...) e o `CORPO` com inclinação servem de ponto de partida.
- **Listas na fala:** viram objetos que voam e pousam na palavra (`G.voar`), cada um com o seu som.
- **Revisão:** folha de contato a 1 quadro por segundo do vídeo inteiro, procurando pose repetida, lista sem movimento e palavra repetida na tela (I-23).
- **Tempo:** o render do vídeo inteiro sobre a filmagem real em 1080x1920 levou cerca de 7 min (170 ms por quadro). A limpeza do texto, cerca de 1 h, é a parte mais longa.
- **Base:** quando o pedido é copiar o estilo de edição, editar sobre a filmagem real (I-24).
