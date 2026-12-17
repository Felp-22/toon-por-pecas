# Plano de tomadas (vertical 1080x1920, 30 quadros/s, 80,17 s)

Regras do plano:
- Cada imagem está ligada ao que a voz diz naquele instante (tempos das palavras em `narracao/palavras_pt.json`).
- Os cortes ficam nos mesmos instantes dos cortes da referência (lista em `ANALISE.md`), porque a fala em português foi encaixada nas mesmas janelas.
- Palavras na tela entram no instante em que são faladas (pop de 4 quadros com leve escala).
- Câmera: sempre em movimento por teclas (zoom/deslize/giro suave). "Prof." = profundidade da camada (parallax).
- Sons: ids de `sons/eventos.json`, tocados no mesmo instante do evento da referência.

| # | Tempo (s) | O que aparece (composição vertical) | Texto na tela | Fala | Som |
|---|---|---|---|---|---|
| T01 | 0,00 a 2,38 | Preto. Recorte do Jensen (P&B, contorno branco) sobe do terço inferior com glitch de pixels; mira vermelha trava no rosto. Embaixo, título. | "Você deve achar" (palavra a palavra, topo) → "Jensen ■Huang" (quadrado verde) + "Presidente e CEO da NVIDIA" (mono) | F1: Você deve achar que o Jensen Huang caiu num golpe de sedução comum, | s01 glitch 0,00; s02 bipe da mira 1,15; trilha (sino) |
| T02 | 2,38 a 3,88 | Foto do brinde Jensen + Alice (P&B) ocupando a metade de cima, deslizando; metade de baixo preta. | "sedução" enorme em serifa itálica, cruzando a foto | (fim F1) + F2: mas é muito mais profundo | s03 estática 2,38; entra a batida |
| T03 | 3,88 a 5,25 | Glitch para o preto. Frase surge no centro, palavra a palavra; termina num flash branco. | "mas é muito mais profundo que isso." | F2: …que isso. | s04 glitch 3,88; s05 flash 4,90 |
| T04 | 5,25 a 6,85 | Foto do evento (Jensen e Alice juntos, Computex), em cor dessaturada, zoom lento no rosto dele. | "Ele não foi" / "só enganado," | F3: Ele não foi só enganado, | — |
| T05 | 6,85 a 8,77 | Foto do Jensen no Senado (de pé). Etiquetas brancas espalhadas, entrando uma a uma. | "ele" "jogava" "um jogo" "MAIOR." | F4: ele jogava um jogo maior. | s06 pops 6,85 |
| T06 | 8,77 a 10,08 | Fundo preto. "Jensen Huang" em gótica vermelha no topo; recorte em meio-tom do Jensen com a mão erguida (juramento); ficha em mono embaixo (nascimento, empresa, cargo). | "Jensen Huang" + ficha | (sem fala) | s07 impacto grave + zumbido 8,77; batida pausa |
| T07 | 10,08 a 11,00 | Logo da Nvidia verde com brilho, no centro, aproximando. | — | (sem fala) | (zumbido de s07 continua) |
| T08 | 11,00 a 12,50 | Preto com caixa de glitch; frase em etiquetas. | "Todo mundo focou" / "no caso" | F5: Todo mundo focou no caso… | batida volta 10,95; s08 rasgo 11,85 |
| T09 | 12,50 a 14,87 | Mural de provas (de cima para baixo): foto emoldurada Jensen+Alice, retrato da Alice em duotone vermelho, bandeira da China, bloco de texto. A câmera desce pelo mural. | "Alice Huang" / "acusações de espionagem" | F5: …com a Alice Huang e nas acusações de espionagem. | s09 fotos caindo 12,55 |
| T10 | 14,87 a 17,29 | Manchete recriada em PT (papel creme) com marca-texto laranja; depois card: Alice + Jensen + mira vermelha. | Manchete: "Quem é Alice Huang, executiva chinesa acusada de espionar o CEO da Nvidia?" → "Manchete fácil," "vilã perfeita." | F6 + F7 | s10 manchete 14,85; s11 mira 16,00 |
| T11 | 17,29 a 18,62 | Notas de dólar desfocadas (desenhadas), deslizando. | "Só que, quando você segue o" + "*dinheiro*" (serifa itálica verde) | F8 | s12 dinheiro 17,25 |
| T12 | 18,62 a 20,45 | Glitch invertido; Jensen + Alice (foto do restaurante) em P&B. | "drama romântico" | F9 | s13 glitch 18,62 |
| T13 | 20,45 a 23,00 | Diagrama em papel quadriculado: chip → Nvidia → rosto do Jensen; rosto da Alice; logo da Megaspeed; setas desenhadas. Câmera desce. | "cadeia de suprimentos" / "OCULTA" | F10 | s14 pop 20,45; s15 setas 21,85 |
| T14 | 23,00 a 26,45 | Capitólio P&B no topo; "Regras de exportação dos EUA" grande; caixas "travaram"; card de manchete "Trump proíbe os chips de IA mais potentes da Nvidia para a China" com papel curvado. | idem | F11 | s16 whoosh 22,95; s17 trava 24,29 |
| T15 | 26,45 a 28,00 | Mapa escuro (dados abertos), China em vermelho com estrelas. | "Mas, de repente," | F12 | s18 zoom 26,40 |
| T16 | 28,00 a 31,40 | O mapa desce até Singapura (ponto vermelho pulsando); card da Megaspeed; "US$ 6 mi em caixa". | "empresinha" / "Singapura" / "US$ 6 milhões" | F13 | s19 ping 28,70; s20 moedas 29,63 |
| T17 | 31,40 a 36,45 | Dinheiro pixelado verde; placa de vídeo girando em 3D falsa (camadas); corrente: placa → Megaspeed → foto da Alice. | "comprou BILHÕES" / "chips da Nvidia" / "a chefe: Alice Huang" | F14 + F15 | s21 glitch 31,40; s22 giro 32,60; s23 corrente 35,50 |
| T18 | 36,45 a 37,90 | Preto, frase em serifa desfocando para nítido. | "Aí o impacto veio como um" | F16 | s24 glitch 36,55; batida pausa |
| T19 | 37,90 a 38,70 | Tela treme; "TERREMOTO" gigante; clarão laranja borrado. | "TERREMOTO" | F16 (fim) | s25 terremoto 37,90; batida volta |
| T20 | 38,70 a 41,00 | Fachada da Nvidia + recorte do Jensen; círculo verde-amarelo; texto em tarja preta. | "Jensen deixou o cargo de CEO" | F17 | — |
| T21 | 41,00 a 42,67 | Gráfico de ação vermelho despencando, preenchendo a tela de cima a baixo. | "↓30%" / "despencou" | F18 | s26 queda 41,00 |
| T22 | 42,67 a 45,00 | Fundo azul-petróleo; rostos de líderes de IA (Musk, Altman, Amodei) num bloco laranja, entrando um a um. | "todo o mercado de IA" / "PÂNICO" | F19 | s27 dings 42,60 |
| T23 | 45,00 a 47,00 | Trump em duotone vermelho; tarjas de censura. | "o próprio" / "homem laranja" | F20 | s28 tarjas 45,40 |
| T24 | 47,00 a 50,00 | Trump em coletiva na Casa Branca (foto pública). | "apoiando o Jensen em público" / "pressionando o conselho da Nvidia" | F21 | s29 whoosh 47,00; s30 engrenagens 48,90 |
| T25 | 50,00 a 52,30 | "nos bastidores" + foto pública do JD Vance em moldura de meme (círculo, recorte). | "nos bastidores" / "JD Vance" | F21 (fim) | s31 batidas 50,27; s32 glitch 51,30 |
| T26 | 52,30 a 56,45 | Plenário lotado (foto pública); "a cúpula dos EUA garantiu"; "NÃO" gigante; "NÃO É AMEAÇA À SEGURANÇA NACIONAL". | idem | F22 | s33 ping 54,85 |
| T27 | 56,45 a 60,00 | Fundo verde; "11 dias depois de sair" gigante; recorte do Jensen acenando; círculo de meme. | "11 DIAS" / "depois de sair" / "reintegrado" | F23 + F24 | s34 transição 56,45; s35 pop 58,10; entra a trilha harmônica |
| T28 | 60,00 a 63,20 | Manchete recriada em PT: "Ação da Nvidia dispara 30% com a volta de Jensen Huang ao cargo de CEO", marca-texto verde. | idem + "+30%" | F25 | s36 manchete 59,90 |
| T29 | 63,20 a 68,20 | Audiência no Senado (fotos públicas): fotógrafos, Jensen à mesa. Câmera desce. | "11 HORAS" / "INTERROGATÓRIO FECHADO" / "AUDIÊNCIA PÚBLICA NO SENADO" | F26 | s37 cliques 63,20 |
| T30 | 68,20 a 73,90 | Máquina de escrever sobre fotos P&B do Jensen com linhas vermelhas de gráfico e tinta verde; uma linha por frase. | "ELE QUEBROU AS REGRAS." / "DERRUBOU O MERCADO." / "SAIU PELA PORTA." / "E AINDA RECEBEU AS CHAVES DE VOLTA." | F27 a F30 | s38 máquina 68,20 |
| T31 | 73,90 a 79,50 | Escuro, desfocado; parágrafo pequeno com brilho, palavra a palavra. | "Porque, quando você imprime tanto dinheiro, o governo dos EUA não te prende. Ele te resgata." | F31 a F33 | s39 whoosh 74,00 |
| T32 | 79,50 a 80,17 | Preto limpo (sem marca de ninguém). | — | — | trilha some |

## Trecho piloto de 15 s

Tomadas T01 a T09 (0 a 15 s), com som final. É o trecho mais denso (gancho, logo, mural) e testa todas as peças do motor: recorte com contorno, palavras no tempo da fala, etiquetas, manchete, glitch, flash e câmera em teclas.
