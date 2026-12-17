# Plano (antes de produzir)

## Plano atual: edição em português sobre a filmagem real

Depois da correção do Felipe ("copiar somente o estilo de edição, não refazer 3d"), o plano é este. O plano 3D mais abaixo fica só como histórico.

- **Base:** a filmagem original, faixa do meio (1080x608, y = 558), quadro a quadro, sem nenhum texto em inglês (`ferramentas/limpar.py` e `ferramentas/limpar_ajustes.json`).
- **Por cima, nos mesmos lugares e instantes do original:** faixa do topo e "Comente POCKET" (`estilo.js`); legenda palavra a palavra seguindo a voz pt (`narracao/palavras.json`); textos grandes (neon, ciano, vermelho, preto) no lugar dos ingleses; telas e interfaces traduzidas (`ferramentas/interface_pt.json`), seguindo a caixa original quadro a quadro.
- **O que fica da filmagem:** rosto, mãos, cortes, zooms, telas voando, ícones dos programas (Claude, DaVinci, Ae, Pr), REC e timecode do visor, os números 3, 2 e 1 da contagem.
- **Planos P1 a P42:** um bloco por corte do original em `takes/real.js`, cada um com as legendas e os textos daquele trecho.
- **Som:** voz pt eleven_v4 (a mesma de antes), sem nada do áudio original. Efeitos da ElevenLabs só onde algo acontece na filmagem (corte, palavra grande, balão, ícone), pelo menos 10 dB abaixo da voz, alvo de 16 dB (`sons/eventos.json`, `ferramentas/mixar.py`).

## O mundo

- **Tela vertical 1080x1920 em três andares**, fixos o vídeo inteiro: topo "POV: essa edição inteira foi UM comando" / "até os efeitos sonoros"; meio, faixa 16:9 de 1080x608 (y = 558 a 1166); baixo "Comente **POCKET**" (POCKET em vermelho) / "para ver o passo a passo". Fundo preto.
- **O criador (boneco)**: 3D toon de formas simples, cabelo castanho ondulado, fone grande azul-marinho com aro azul, camiseta cinza, olhos grandes. Fala para a câmera; a boca abre com o volume da voz em português; mãos gesticulam nas palavras fortes e contam 3, 2, 1 no fim.
- **O quarto**: parede cinza-quente, cama com coberta cinza atrás à esquerda, prateleira, luz de janela à direita. Câmera de webcam, um pouco abaixo dos olhos, com o fundo levemente desfocado (como a lente de uma câmera de verdade).
- **Lugares de apoio** (todos 3D toon ou 2D desenhados do zero): cidade vista do alto ao pôr do sol; mesa de trabalho com notebook; sala de agência com fileiras de editores; quarto escuro com um editor iluminado pelo monitor; trilha na floresta e lago ao pôr do sol; mesa de jogo com um homem de terno ("cena de filme" para desmontar).
- **Pessoas**: bonecos do mesmo estilo, com cabelo, pele, barba, óculos e roupa variados, para as colagens de criadores e editores, a agência, o editor no escuro, o homem de terno e o trilheiro.
- **Interfaces** (2D, desenhadas do zero): janelas, grade de miniaturas, programa de edição com linha do tempo, balões de mensagem, changelog, notificação e ícones genéricos de programa com o nome escrito (sem logotipos).

## Roteiro de causa e efeito

1. Ele afirma que todo editor tem medo dele → aparecem os editores (colagem) → ele vira "diabo" sobre a cidade (medo).
2. "Nem é editor" → o texto grande e neon encerra a primeira contradição → ele volta ao quarto e faz a pergunta.
3. A pergunta pede um nome → o nome aparece → "mais temido" → ele é "censurado" e o fundo pisca vermelho → a resposta é uma pasta → a pasta brilha e ganha o nome do produto.
4. O problema (horas de trabalho) → a tela se enche de janelas de edição, cada palavra numa janela → a indústria aparece como uma sala cheia de gente → vermelho.
5. A decisão → o ícone da ferramenta → a biblioteca de vídeos.
6. A dúvida de todos → os rostos de "todo mundo" → quantidade contra qualidade → "nunca os dois" no vermelho.
7. A virada: ele digita, ensina (cada corte, cada estilo, cada observação: as janelas de anotação se empilham) → "lembrou" brilha sobre a biblioteca → ele aperta o gravar (visor de câmera).
8. A prova: o contador sobe até 6.400 → 10.000 → a linha do tempo intocada ("nem uma vez").
9. A reviravolta: chifres de novo nos editores → os balões de mensagem chegam pedindo trabalho.
10. O produto: os três programas → uma cena é desmontada e montada → "ela não tem gosto, ele tem" → departamento criativo → beta.
11. O fecho: um editor no escuro recebe a notificação → os editores → "fim de semana" no vermelho → a trilha e o lago (o fim de semana de volta) → "Beleza, Carl" → 3, 2, 1 → corte seco para preto (o corte é a piada).

Nada fica parado sem motivo: entre as frases o boneco respira, pisca e continua o gesto; os silêncios são as pausas da própria fala.

## Plano de filmagem

Tempos da narração em português já colocada (`narracao/palavras.json`). Câmera: "webcam" = plano médio frontal do boneco no quarto; "recorte" = o boneco sem o quarto, sobre outro fundo. Som: nome do efeito (gerado na ElevenLabs, ver `sons/LISTA.md`).

| Plano | Tempo (s) | Câmera | Quem | Ação | Fala | Texto na tela | Som |
|---|---|---|---|---|---|---|---|
| P01 | 0,00–1,36 | webcam; painel branco desliza para a esquerda e revela o quarto | criador | abre a mão esquerda para a câmera, acenando | Esse é o criador de quem | legenda pequena palavra por palavra | deslize (0,00) |
| P02 | 1,36–2,60 | webcam | criador + 6 rostos em janelinhas | janelinhas de criadores e editores aparecem uma a cada 0,2 s em volta do rosto | todo editor de vídeo da internet | legenda | estalo em cada janela (1,36 a 2,36) |
| P03 | 2,60–4,15 | recorte sobre cidade aérea ao pôr do sol, câmera da cidade desliza | criador | chifres vermelhos nascem (2,96), olhos acendem em vermelho (3,25) | tem medo. | "medo" grande à direita (3,25) | deslize (2,58) + grunhido (2,96) + golpe (3,25) |
| P04 | 4,15–6,24 | webcam toda desfocada e escurecida | criador desfocado | continua falando atrás do texto | E ele nem é editor. | "NEM É" (4,54) / "EDITOR." (5,01) amarelo neon | deslize leve (4,15), neon (4,54), golpe (5,01) |
| P05 | 6,24–8,55 | webcam, um pouco mais perto | criador | mãos abertas, explicando | Então a pergunta de verdade é essa. | legenda | subida curta (6,24) |
| P06 | 8,55–10,72 | webcam, aproxima devagar | criador | mão aberta virada para cima, perguntando | Quem edita os vídeos dele? | legenda | deslize leve (8,55) |
| P07 | 10,72–11,39 | fundo branco, moldura de celular com o criador, crescendo | criador | a moldura cresce | O nome | (a fala é curta; o texto vem no plano seguinte) | deslize (10,72) |
| P08 | 11,39–12,66 | webcam em close, criador à direita | criador | olha para a câmera | dele é Johannes Forseth. | "O nome dele é" (11,39) / "Johannes" (11,51) / "Forseth." (12,06) empilhado à esquerda | estalo por linha |
| P09 | 12,66–13,89 | fundo branco, janela com o criador no centro | criador | fala dentro da janela | E o que fez dele | legenda dentro da janela | deslize (12,66) |
| P10 | 13,89–15,04 | recorte sobre branco, janelinhas subindo devagar | criador | barra preta cobre os olhos (13,93) | o criador mais temido do mundo | "o criador mais" pequeno / "temido" grande à direita (14,24) | clique (13,93) + golpe (14,24) |
| P11 | 15,04–15,42 | o mesmo, fundo vira vermelho e as janelas escurecem | criador | — | é uma | "temido" fica | golpe (15,04) |
| P12 | 15,41–17,52 | tela azul-escura com brilho no centro, pasta ciano cresce e pulsa | pasta | o nome do produto aparece embaixo da pasta (15,93) | pasta no computador dele. | legenda; etiqueta "Pocket Creative Director" | deslize (15,42) + brilho (15,45) + notificação (15,93) |
| P13 | 17,52–18,25 | segunda câmera, lateral | criador | vira para a câmera | Ela se chama | legenda | deslize |
| P14 | 18,25–20,41 | webcam desfocada | criador | — | Pocket Creative Director. | "Pocket Creative" / "Director." grande embaixo à esquerda | estalo |
| P15 | 20,41–22,80 | mesa de trabalho, lado, luz fria | criador sentado no notebook | olha a tela | Um ano atrás, ele olhou pra edição de vídeo. | "Um ano atrás" grande; legenda | deslize |
| P16 | 22,80–26,82 | grade de janelas de edição escuras | criador numa janelinha | cada palavra acende uma janela | Horas de corte, cor, gráficos, som e legenda pra cada vídeo, | rótulos nas janelas; "pra cada vídeo" grande | cliques |
| P17 | 26,82–28,70 | janela da sala de agência sobre branco, rostos flutuando em volta | editores | os rostos entram um a um | e uma indústria inteira de agências | "indústria" grande | estalos |
| P18 | 28,70–31,00 | o mesmo, fundo vermelho com rostos escuros | editores | — | e editores em volta disso. | "de agências e editores" pequeno | golpe |
| P19 | 31,00–32,50 | fundo branco, ícone genérico laranja; aproxima | ícone | ícone pula e cresce, nome ao lado | E ele decidiu que o Claude Code | "Claude Code" | estalo + deslize |
| P20 | 32,50–33,77 | biblioteca de miniaturas | — | rola devagar | ia fazer tudo isso. | legenda | deslize leve |
| P21 | 33,77–35,54 | webcam desfocada, rostos aparecem em volta | criador + 6 rostos | um rosto por palavra | Todo mundo disse a mesma coisa pra ele. | legenda | estalos |
| P22 | 35,54–37,63 | fundo preto, grade de miniaturas à esquerda, painel azul à direita | — | "quantidade" e depois "qualidade" | Ou você tem quantidade, ou qualidade. | "quantidade," / "qualidade." | golpe duplo |
| P23 | 37,63–38,47 | recorte sobre preto, depois vermelho (38,0) | criador | — | Nunca os dois. | "nunca" pequeno; "os dois." ciano | golpe |
| P24 | 38,47–39,84 | mãos no teclado, de cima | mãos do criador | digitam | Então ele ensinou a ferramenta. | legenda | digitação |
| P25 | 39,84–43,87 | interface escura; janelinha do criador com moldura ciano; janela branca; balões de anotação | criador | janelas de anotação surgem uma a uma | Cada corte. Cada estilo. Cada observação que ele daria a um editor. | "cada corte," "cada estilo," "cada observação" embaixo | estalos em série |
| P26 | 43,87–45,77 | grade de miniaturas cinza | — | — | E ela lembrou de tudo. | "lembrou" grande brilhante | brilho |
| P27 | 45,77–47,62 | webcam com visor de câmera (cantos e REC) | criador | aproxima o rosto da câmera | Aí, ele apertou o gravar. | legenda; REC vermelho | bip de gravação |
| P28 | 47,62–50,70 | recorte sobre branco, miniaturas flutuando | criador | contador sobe 0 → 6.400 | Um vídeo trouxe seis mil e quatrocentos seguidores. | contador grande "6.400" + "seguidores" | tique de contador |
| P29 | 50,70–52,91 | quarto escuro desfocado; vermelho em 52,2 | — | — | Em menos de um mês, ele tinha dez mil. | "Em menos de um mês," / "10.000" | golpe |
| P30 | 52,91–55,27 | fundo branco, janela do programa com linha do tempo | — | o cursor não toca | E ele não tocou na linha do tempo nem uma vez. | legenda embaixo; "nem uma vez." grande | clique + golpe |
| P31 | 55,27–57,41 | recorte sobre escritório escuro de editores | criador + editores | chifres voltam, olhos vermelhos | E os editores que deviam ter medo dele? | "medo" grande | deslize + grunhido |
| P32 | 57,41–60,58 | webcam desfocada | criador | balões azuis chegam um a um | Começaram a mandar mensagem pra ele. Pedindo pra trabalhar com ele. | 6 balões de mensagem; legenda | som de mensagem |
| P33 | 60,58–65,36 | interface desfocada | — | três ícones genéricos entram com o nome | Porque agora, ela edita direto dentro do DaVinci Resolve, do After Effects e do Premiere. | legenda no alto; nomes | estalo por ícone |
| P34 | 65,36–70,66 | painel com a cena da mesa de jogo; ela se desmonta (inverte, silhueta vermelha, quadros brancos) e monta; volta ao criador numa janela (69,3) | homem de terno; criador | — | Mostra qualquer edição que você ama, e ela desmonta, quadro a quadro, e monta de novo. | legenda; "quadro a quadro"; "de novo." | cliques e deslizes |
| P35 | 70,66–72,78 | webcam | criador | aponta para si em "Ele tem." | Ela não tem bom gosto. Ele tem. | legenda | — |
| P36 | 72,78–77,22 | fundo branco com papéis; janela do criador | criador | — | É um departamento criativo inteiro, que só é tão criativo quanto quem comanda. | "departamento criativo" grande; legenda | digitação |
| P37 | 77,22–78,90 | changelog cinza | — | — | E agora mesmo, ela tá em beta. | "tá em beta." grande | estalo |
| P38 | 78,90–82,36 | quarto escuro, editor de costas no monitor | editor | notificação chega no monitor (81,3) | Em algum lugar, um editor descobriu agora que o cliente instalou. | legenda; notificação | notificação |
| P39 | 82,36–85,61 | colagem de editores; vermelho em 84,5 | editores | — | Ele não faz ideia do que vai acontecer com o fim de semana dele. | "fim de semana." grande | golpe |
| P40 | 85,61–87,22 | trilha na floresta, depois lago ao pôr do sol | trilheiro | caminha | Ele vai ter de volta. | legenda | deslize suave |
| P41 | 87,22–88,02 | webcam, olha para baixo | criador | — | Beleza, Carl. | legenda | — |
| P42 | 88,02–91,40 | webcam mais perto | criador | mão conta 3, 2, 1 | Vamos cortar o vídeo em três, dois, um. | "3", "2", "1" grandes | estalo por número |
| P43 | 91,40–92,00 | preto na faixa (as faixas fixas continuam) | — | corte seco | — | — | corte seco |

Trilha de fundo contínua (acordes suaves), do início até 91,4 s, 16 dB ou mais abaixo da voz.

## Mudanças feitas na produção (depois do trecho aprovado)

Os tempos da tabela acima são os reais, lidos de `window.PLANOS` no vídeo final. O que mudou em relação ao plano e por quê:

- **Gestos** (pedido do Orquestrador): o boneco ganhou 14 poses de mão (apontar, contar, punho, corte no ar, "não", palma, apontar para si) e inclinação de corpo e de cabeça nas frases de ênfase. Nas falas de "não" (P23, P35) ele balança a cabeça; no P24 e no P25 as mãos vão ao teclado.
- **Telas voando** (pedido do Orquestrador): no P16, cada palavra ("corte", "cor", "gráficos", "som", "legenda") é uma janela que voa em arco e pousa em volta dele; no P20 as miniaturas voam e formam a grade; no P25 as anotações voam para dentro da janela da ferramenta; no P33 os ícones voam e se ligam à pasta; no P36 os ofícios voam e se ligam a ele.
- **P15**: "Um ano atrás" foi para o canto de baixo, porque no alto cobria a cabeça dele; a legenda só entra depois, para o texto não aparecer duas vezes.
- **P27**: o REC acende em 47,1 s, no mesmo instante do bip de gravação.
- **P31**: a legenda some quando "medo" aparece grande, para a palavra não aparecer duas vezes.
- **P34**: em vez de inverter a imagem, a cena da mesa de jogo se desmonta em três camadas (fundo, homem em silhueta vermelha, grade de quadros), vira uma tira de quadros e se monta de novo. Mostra melhor o que "desmontar quadro a quadro" quer dizer.
- **P36**: "departamento criativo" é digitado letra a letra (72,85 a 74,0), com o som de digitação no mesmo instante.
- **P39**: três notificações "o cliente instalou" chegam em 83,0, 83,5 e 84,0 s, antes do vermelho em "fim de semana".
- **Fim**: a trilha é cortada seco em 91,4 s (fade de 20 ms), junto do golpe; a tela fica preta até 92 s.

## Trecho de teste

P01 a P12 (0 a 17,55 s): cobre o gancho, a apresentação e os principais tipos de efeito (legenda, fundo trocado, chifres, texto neon, moldura, janelas, barra nos olhos, flash vermelho, pasta brilhante).
