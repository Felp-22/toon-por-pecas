# Plano do vídeo (antes de modelar)

Vídeo vertical 1080x1920, 30 quadros por segundo, 60,99 s, 36 planos. Tudo modelado do zero em three.js com o método toon-por-pecas (peças em `pecas.js`, cena em `takes/entrevista.js`). Nenhum quadro nem som do original.

## Cenário: uma sala de RH pequena

Medidas em metros. O eixo x vai da esquerda para a direita de quem olha da porta, o y é a altura, e o z aponta para a câmera do plano aberto. A mesa fica no centro (0; 0; -0,1).

```
            parede do fundo (z -1,7): estante de metal, mural de cortiça com mapa, calendário
   +-----------------------------------------------------------------+
   | estante de madeira                                   quadro elétrico
 j |                                                        mural pequeno |
 a |    cadeira giratória        MESA          poltrona     mapa       P
 n |    (recrutador) ->  [monitor][teclado]  <- (candidata)  cadeiras  O
 e |                    [caneca][pasta][cv][celular]        de espera  R
 l |    aquecedor                                                       T
 a |    cortinas                                                        A
   +-----------------------------------------------------------------+
                         câmera A (alto, à direita, atrás dela)
```

| Objeto | Posição (x; y; z) | Para que serve |
|---|---|---|
| Mesa branca, tampo 0,92 x 1,12 | (0; 0,72; -0,1) | separa os dois; recebe o tapa (E5) e o carimbo (E7) |
| Cadeira giratória verde + recrutador (Hachiware) | (-0,66; 0; -0,1), virado para +x | quem faz as perguntas |
| Poltrona de madeira verde + candidata (Usagi) | (0,64; 0; -0,05), virada para -x | quem só responde "dinheiro" |
| Monitor com planilha | (-0,12; tampo; -0,48), de lado | trabalho do recrutador; visto no aberto |
| Teclado | (-0,36; tampo; -0,2) | E6: ele digita no silêncio |
| Caneca | (0,3; tampo; -0,5) | detalhe de mesa, como no original |
| Pasta amarela e papel | lado do recrutador | mesa de RH de verdade |
| Currículo (CV) | (0,06; tampo; 0,22) | E3: ele puxa; E7: recebe o carimbo "APROVADA" |
| Celular da candidata | (0,3; tampo; 0,26) | E1: vibra e acende com "$" |
| Caneta | (-0,3; tampo; 0,3), depois na pata dele | E4: clique |
| Carimbo | (-0,3; tampo; -0,38), depois na pata dele | E7 |
| Janela com persiana, cortinas, aquecedor, estante de madeira | parede esquerda | fundo do close dele |
| Porta, cadeiras de espera, quadro elétrico, mural, mapa emoldurado | parede direita | fundo do close dela |
| Estante de metal, mural com mapa, calendário | parede do fundo | fundo do plano aberto |

Luz: céu suave (hemisférica), um "sol" com sombra vindo da janela (-1,2; 3,4; 1,8) e luz ambiente fraca. Os personagens não recebem sombra no rosto, para o rosto ficar limpo como no original.

## Câmeras

| Tipo | Posição | Olha para | Lente | Uso |
|---|---|---|---|---|
| A aberto | (2,3; 1,6; 0,95) | (-0,3; 0,95; -0,25) | 41° | os dois e a mesa; ela de costas à direita, com as orelhas inteiras; o gato grande o bastante para ler a cara |
| B close dele | (0,5; 1,06; 0,56) | (-0,66; 0,97; -0,12) | 56° | rosto dele, janela e estante atrás |
| C close dela | (-0,5; 1,08; 0,52) | (0,64; 1,04; -0,06) | 58° | rosto dela, mural, mapa e porta atrás |

Todas têm um balanço de câmera na mão de 4 mm, quase invisível. Só dois planos abertos se mexem de verdade: o P27 aproxima devagar durante o silêncio, porque é o momento mais tenso, e o P35 aproxima até a mesa para o carimbo aparecer grande. A lente fecha de 41° para 35°.

## Causa e efeito de cada ação

| Quando | Causa | Efeito |
|---|---|---|
| Toda fala | o personagem fala | boca abre pelo volume da própria voz, cabeça balança, uma pata acompanha |
| Toda fala | o outro escuta | quem ouve reage: sobrancelha preocupada cada vez mais forte no recrutador, olhos tranquilos nela |
| F07, 8,50 s | chega uma notificação | E1: o celular dela vibra, a tela acende com "$", ela olha para ele e volta |
| F12, 15,94 s | ele quer ler o currículo de novo | E3: o currículo desliza para o lado dele, a pata dele estica |
| F13, 16,62 s | ele está nervoso | E4: clica a caneta que agora está na pata dele |
| F27, 34,19 s | ele falou em "tirar o dinheiro da mesa" | E5: ela bate a pata na mesa, o corpo vai para a frente |
| depois de F33, 43,88 s | ele não tem resposta | E6: digita rápido, as teclas afundam |
| F44, 59,58 s | ele se rende | E7: levanta o carimbo e carimba; aparece "APROVADA" no currículo |
| F45 | ela foi aprovada | ela sorri feliz: "Dinheiro." |

## Plano por plano

Tempos já com o ritmo final (veja "Ritmo" em `ROTEIRO_PT.md`). A legenda é a frase inteira, branca com contorno escuro, a 80% da altura. Tabela gerada por `ferramentas/tabela_planos.py`.

| Plano | Tempo (s) | Câmera | Quem aparece | O que fazem | Fala (voz) | Legenda | Som |
|---|---|---|---|---|---|---|---|
| P01 A | 0,00 a 2,64 | aberto, alto, 3/4 por trás da candidata | os dois e a mesa | R pergunta olhando para C; C, de costas em primeiro plano, responde sem pensar | F01 Recrutador<br>F02 Candidata | Por que você quer trabalhar aqui?<br>Mais dinheiro. | vozes; E8 som da sala |
| P02 B | 2,64 a 4,01 | close do recrutador, altura dos olhos | recrutador (e a mesa) | R pergunta; ainda com a sobrancelha meio torta pela resposta anterior | F03 Recrutador | Por que saiu do último emprego? | vozes; E8 som da sala |
| P03 C | 4,01 a 5,27 | close da candidata, altura dos olhos | candidata (e a mesa) | C responde tranquila, de olhos meio fechados | F04 Candidata | Menos dinheiro. | vozes; E8 som da sala |
| P04 A | 5,27 a 6,47 | aberto, alto, 3/4 por trás da candidata | os dois e a mesa | R pergunta; C parada, ouvindo | F05 Recrutador | Mais alguma coisa? | vozes; E8 som da sala |
| P05 C | 6,47 a 9,94 | close da candidata, altura dos olhos | candidata (e a mesa) | C diz "Sim" e faz o pedido franzindo a testa; o celular dela vibra na mesa (E1) e acende com "$"; ela olha para ele e volta | F06 Candidata<br>F07 Candidata | Sim.<br>Por favor, não perca meu tempo oferecendo o mesmo dinheiro. | E1 celular vibra na mesa; E2 vinheta suave do trecho plano/paixão; vozes; E8 som da sala |
| P06 B | 9,94 a 11,34 | close do recrutador, altura dos olhos | recrutador (e a mesa) | R pergunta do plano de cinco anos; a vinheta suave (E2) toca por baixo, é trilha, como no original | F08 Recrutador | Seu plano pra cinco anos? | E2 vinheta suave do trecho plano/paixão; vozes; E8 som da sala |
| P07 C | 11,34 a 13,18 | close da candidata, altura dos olhos | candidata (e a mesa) | C responde e pisca um olho | F09 Candidata | O mesmo eu, mais dinheiro. | E2 vinheta suave do trecho plano/paixão; vozes; E8 som da sala |
| P08 A | 13,18 a 14,17 | aberto, alto, 3/4 por trás da candidata | os dois e a mesa | R pergunta da paixão; C imóvel | F10 Recrutador | Qual é a sua paixão? | E2 vinheta suave do trecho plano/paixão; vozes; E8 som da sala |
| P09 C | 14,17 a 16,52 | close da candidata, altura dos olhos | candidata (e a mesa) | C diz "Dinheiro" feliz e explica preocupada; no fim do plano o currículo desliza para o lado de R (E3): é R puxando | F11 Candidata<br>F12 Candidata | Dinheiro.<br>Meu senhorio me viciou nisso. | E2 vinheta suave do trecho plano/paixão; E3 pata puxa o currículo; vozes; E8 som da sala |
| P10 B | 16,52 a 17,88 | close do recrutador, altura dos olhos | recrutador (e a mesa) | R, já com a caneta na pata, clica (E4) e pergunta | F13 Recrutador | Seu maior defeito? | E3 pata puxa o currículo; E4 clique da caneta; vozes; E8 som da sala |
| P11 C | 17,88 a 18,74 | close da candidata, altura dos olhos | candidata (e a mesa) | C responde de olhos meio fechados | F14 Candidata | Pouco dinheiro. | vozes; E8 som da sala |
| P12 B | 18,74 a 20,02 | close do recrutador, altura dos olhos | recrutador (e a mesa) | R contesta, preocupado | F15 Recrutador | Isso não é um defeito. | vozes; E8 som da sala |
| P13 C | 20,02 a 21,64 | close da candidata, altura dos olhos | candidata (e a mesa) | C retruca, preocupada | F16 Candidata | Tenta pagar aluguel sem dinheiro. | vozes; E8 som da sala |
| P14 A | 21,64 a 22,70 | aberto, alto, 3/4 por trás da candidata | os dois e a mesa | R pergunta; C imóvel | F17 Recrutador | O que você pode trazer? | vozes; E8 som da sala |
| P15 C | 22,70 a 23,50 | close da candidata, altura dos olhos | candidata (e a mesa) | C responde | F18 Candidata | Dinheiro. | vozes; E8 som da sala |
| P16 B | 23,50 a 25,00 | close do recrutador, altura dos olhos | recrutador (e a mesa) | R pergunta | F19 Recrutador | E o que você espera? | vozes; E8 som da sala |
| P17 C | 25,00 a 26,41 | close da candidata, altura dos olhos | candidata (e a mesa) | C responde | F20 Candidata | Um pouco desse dinheiro. | vozes; E8 som da sala |
| P18 B | 26,41 a 27,74 | close do recrutador, altura dos olhos | recrutador (e a mesa) | R, preocupado, pede alguém com fome | F21 Recrutador | Queremos alguém com fome. | vozes; E8 som da sala |
| P19 C | 27,74 a 29,90 | close da candidata, altura dos olhos | candidata (e a mesa) | C concorda e completa | F22 Candidata<br>F23 Candidata | Eu tô com fome.<br>Comida custa dinheiro. | vozes; E8 som da sala |
| P20 A | 29,90 a 31,27 | aberto, alto, 3/4 por trás da candidata | os dois e a mesa | R diz "Hora extra" de olhos semicerrados; C começa a responder | F24 Recrutador<br>F25 Candidata | Hora extra.<br>Hora extra? Dinheiro extra. | vozes; E8 som da sala |
| P21 C | 31,27 a 32,57 | close da candidata, altura dos olhos | candidata (e a mesa) | C termina a resposta animada | — | — | E8 som da sala |
| P22 B | 32,57 a 34,00 | close do recrutador, altura dos olhos | recrutador (e a mesa) | R, preocupado, propõe tirar o dinheiro da mesa | F26 Recrutador | Vamos tirar o dinheiro da mesa. | vozes; E8 som da sala |
| P23 A | 34,00 a 36,51 | aberto, alto, 3/4 por trás da candidata | os dois e a mesa | C bate a pata na mesa (E5) e manda pôr de volta; R responde sorrindo "família" | F27 Candidata<br>F28 Recrutador | Põe o dinheiro de volta.<br>Somos como uma família aqui. | E5 pata bate na mesa; vozes; E8 som da sala |
| P24 C | 36,51 a 39,02 | close da candidata, altura dos olhos | candidata (e a mesa) | C, feliz, responde | F29 Candidata<br>F30 Candidata | Perfeito.<br>Família ajuda família com dinheiro. | vozes; E8 som da sala |
| P25 B | 39,02 a 41,83 | close do recrutador, altura dos olhos | recrutador (e a mesa) | R fala da missão, sorrindo no fim | F31 Recrutador<br>F32 Recrutador | E a nossa missão?<br>Nossa missão é fazer a empresa crescer. | vozes; E8 som da sala |
| P26 C | 41,83 a 43,76 | close da candidata, altura dos olhos | candidata (e a mesa) | C conclui; R fica sem resposta | F33 Candidata | Ou seja, ganhar mais dinheiro. | vozes; E8 som da sala |
| P27 A | 43,76 a 47,26 | aberto, alto, 3/4 por trás da candidata + aproximação lenta | os dois e a mesa | Silêncio constrangido: R digita rápido (E6), a câmera se aproxima devagar; R diz "Isso é diferente" e C responde | F34 Recrutador<br>F35 Candidata | Isso é diferente.<br>Porque o dinheiro fica com você? | E6 recrutador digita; vozes; E8 som da sala |
| P28 B | 47,26 a 48,48 | close do recrutador, altura dos olhos | recrutador (e a mesa) | R, muito preocupado, pergunta | F36 Recrutador | Você só liga pra dinheiro? | vozes; E8 som da sala |
| P29 C | 48,48 a 50,17 | close da candidata, altura dos olhos | candidata (e a mesa) | C vira o jogo com duas perguntas | F37 Candidata<br>F38 Candidata | Você abriu uma empresa.<br>Foi pelo dinheiro? | vozes; E8 som da sala |
| P30 B | 50,17 a 51,01 | close do recrutador, altura dos olhos | recrutador (e a mesa) | R admite, sem graça, olhos semicerrados | F39 Recrutador | Bom, foi. | vozes; E8 som da sala |
| P31 C | 51,01 a 53,36 | close da candidata, altura dos olhos | candidata (e a mesa) | C, preocupada, acusa | F40 Candidata | Então você é ambicioso, mas eu sou ganancioso? | vozes; E8 som da sala |
| P32 A | 53,36 a 54,66 | aberto, alto, 3/4 por trás da candidata | os dois e a mesa | C, feliz, fecha o argumento; R derrotado | F41 Candidata | Nós dois queremos dinheiro! | vozes; E8 som da sala |
| P33 B | 54,66 a 56,04 | close do recrutador, altura dos olhos | recrutador (e a mesa) | R, triste, insiste | F42 Recrutador | Precisamos de compromisso. | vozes; E8 som da sala |
| P34 C | 56,04 a 57,61 | close da candidata, altura dos olhos | candidata (e a mesa) | C responde | F43 Candidata | Meu compromisso é ganhar dinheiro. | vozes; E8 som da sala |
| P35 A | 57,61 a 59,90 | aberto, alto, 3/4 por trás da candidata + aproximação lenta | os dois e a mesa | R, vencido, levanta o carimbo e carimba o currículo (E7): aparece "APROVADA" | F44 Recrutador | Mesmos valores, mesmo objetivo. | E7 carimbo na ficha; vozes; E8 som da sala |
| P36 C | 59,90 a 60,99 | close da candidata, altura dos olhos | candidata (e a mesa) | C, feliz: "Dinheiro." | F45 Candidata | Dinheiro. | E7 carimbo na ficha; vozes; E8 som da sala |
