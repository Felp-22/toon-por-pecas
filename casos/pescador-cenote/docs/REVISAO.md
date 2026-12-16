# REVISÃO: trecho 1 (0 a 19,3 s)

Arquivo revisado: `toon-por-pecas/casos/pescador-cenote/saida/trecho_t01.mp4` (1080x1920, 30 fps, com voz, efeitos e trilha).
Método: assisti ao NOSSO vídeo sozinho, como quem nunca viu a história, e extraí um quadro a cada 0,5 s (folhas em `saida/rev/folha_0.jpg` e `folha_1.jpg`). Só depois comparei o nível com o original (`saida/lado_a_lado_t01.mp4`).

## 1. Segundo a segundo, como espectador novo

| Tempo | Fala | O que se vê | Faz sentido? | Correção feita |
|---|---|---|---|---|
| 0,0–0,9 | "Ele perseguiu um peixe" | Pai e Erasto na beira do cenote, o peixe já aparece na água lá embaixo | Sim: mostra quem é "ele" e qual é o peixe | Nenhuma |
| 0,9–1,2 | "até uma caverna" | Erasto pula. Respingo com coroa d'água, som de mergulho em 0,95 s | Sim: o pulo tem causa (seguir o peixe) | O respingo estava invisível na v1. Aumentei as gotas e criei a coroa d'água |
| 1,2–3,3 | "submersa" | A câmera desce junto com ele. O peixe foge na frente. Bolhas do mergulho | Sim | Nenhuma |
| 3,3–4,8 | "e nunca mais voltou" | A câmera chega à boca escura da fenda, que vai ser o destino dele. Pancada grave em 3,85 s | Sim: a imagem promete o fim | A câmera passou a centralizar a fenda em 4,4 s, porque antes ela ficava no canto |
| 4,8–6,7 | (respiro) / "voltou" | Perseguição em mar aberto, bolhas da respiração a cada 1,5 s | Sim | A legenda "voltou" ficava até 6,7 s. Agora ela some 0,8 s depois da última palavra (opção `segura`) |
| 6,7–9,0 | "Erasto Valdez fazia pesca submarina" | Crachá "ERASTO VALDEZ · Pescador submarino · 31" e o arpão apontado para o peixe | Sim: o crachá aparece junto com o nome falado | O crachá cobria o pai. Agora sai em 9,0 s |
| 9,0–10,4 | "com o pai num cenote" | A câmera sobe até o pai na beira. Ele olha para baixo e põe a mão na testa, preocupado | Sim: a fala cita o pai e a câmera mostra o pai | Nenhuma |
| 10,4–11,5 | "no México" | Vista larga do cenote inteiro, com a pílula "UMA HISTÓRIA REAL · MÉXICO" e "MÉXICO" piscando em laranja | Sim | Nenhuma |
| 11,5–13,5 | "O peixe disparou entre as pedras" | O peixe acelera e passa entre os pedregulhos do fundo. Som de nado rápido em 11,8 s | Sim | Nenhuma |
| 13,5–14,9 | "e ele ficou bem atrás dele" | Erasto colado no rabo do peixe | Sim | A distância caiu de 0,55 para 0,75 s e o arpão passou para trás. Antes o arpão atravessava o peixe |
| 14,9–16,3 | "Então o peixe" | Pausa curta na trilha (silêncio de 0,3 s em 15 s) e o peixe vira para a parede | Sim: o silêncio prepara a virada | Nenhuma |
| 16,3–17,8 | "se enfiou numa fenda na rocha" | O peixe some na boca escura. Rótulo "UMA FENDA ESTREITA" com linha-guia até a borda da fenda | Sim | O rótulo apontava para o Erasto e estava pequeno. Agora aponta para a borda do túnel e cresceu de 34 para 48 px |
| 17,8–19,3 | "Ele foi atrás" | Erasto para na boca, liga a lanterna do pulso (clique em 18,1 s) e entra. Vinheta fecha | Sim: ele liga a luz porque a fenda é escura | Nenhuma |

Coisas que procurei e não encontrei: ação sem causa, posição impossível (ninguém atravessa rocha, o peixe entra pela boca da fenda), fala sem reação e plano parado sem motivo.

Pontos que ficaram e não atrapalham a leitura:
- Em 12,2 s o arpão passa por cima do peixe durante 2 a 3 quadros, quando o peixe "dispara" ao lado dele.
- O nadador usa cilindro nas costas. É coerente com a história (o cilindro aparece depois, a 65 m), mas não é dito no trecho.

## 2. Som (medido no arquivo final, `saida/som_t01_medicao.md`)

- Voz em -13,9 LUFS. O trecho inteiro tem -15,1 LUFS integrado, medido no mp4 final.
- Todos os efeitos foram gerados na ElevenLabs, um arquivo por efeito, cada um no instante da cena: mergulho, bolhas, ambiente subaquático, pancada grave, nado rápido e clique da lanterna.
- Cada efeito fica de 16 a 22 dB abaixo da voz. No pico momentâneo, o menor recuo é 12,0 dB (pancada grave). A regra de pelo menos 10 dB está OK.
- A trilha é minha (um zumbido grave gerado no código), 21 dB abaixo da voz, com cortes de silêncio em 4,6 s e 15 s.

## 3. Nível de qualidade comparado ao original (`saida/lado_a_lado_t01.mp4`)

| Ponto | Original | Nosso | Avaliação |
|---|---|---|---|
| Leitura do corte do terreno | Corte lateral limpo, com terra e água | Corte lateral com faixas de calcário, mata e céu | No mesmo nível |
| Legendas | Brancas, simples | Grossas, com contorno escuro e palavra-chave em laranja | No mesmo nível ou acima |
| Gráficos (rótulo, crachá) | Rótulo pequeno com linha | Rótulo, crachá e pílula | No mesmo nível |
| Interior da fenda | Iluminado: dá para ver o peixe lá dentro | Escuro: o peixe some na boca | **Abaixo**: vou iluminar o interior quando a lanterna acender |
| Personagem | Silhueta simples | Mais detalhado (máscara, nadadeiras, listra) | No mesmo nível |
| Câmera | Panorâmicas suaves | Panorâmicas suaves e zoom guiado pela fala | No mesmo nível |
| Animação do nado | Fluida | Pernas batendo com ondulação simples | **Pouco abaixo**: o corpo é rígido, sem curvar |
| Som | Mixagem densa e cheia | Mais limpa, com menos camadas | **Pouco abaixo** em presença sonora |

## 4. Prova de que nada do original entrou no render

- Durante o render final, a pasta `referencia` foi renomeada para `referencia__OCULTA_DURANTE_RENDER`, e o render rodou normalmente (579 de 579 quadros, saída 0).
- A busca por `referencia` ou `Dg51` em todo o código do caso e do núcleo não encontrou nada.
- O original só é lido no `lado_a_lado_t01.mp4`, que serve apenas para comparar qualidade.

# REVISÃO: vídeo inteiro (0 a 117 s), versão final

Arquivo: `final.mp4` (1080x1920, 30 fps, 117,0 s, 3510 quadros). Folha de quadros a 1 quadro/s: `folha_quadros.jpg`.

## O que mudou desde o trecho aprovado

| Ponto pedido | O que foi feito |
|---|---|
| Fenda iluminada | A lanterna acende em 18,1 s e o interior do túnel e dos ramos só clareia onde o cone bate. O peixe aparece lá dentro até 20,6 s |
| Nado | Pernas em 3 partes com nadadeiras ondulando; o ritmo do chute segue a velocidade (mais forte no pânico, 26,7 a 29 s) |
| Máscara e rosto | Sem snorkel; máscara grande com olho e boca legíveis mesmo em 540x960 |
| Mais camadas de som | 12 efeitos novos da ElevenLabs, cada um no instante da cena (raspão na ponta afiada 24,35 s, relógio 36,6 s, grilos ao anoitecer, passos, carimbo "BUSCA ENCERRADA" 57,1 s, lanterna falhando 88,6 s, corrente 91,4 s, respiração ao emergir 95,85 s, gota 102,6 s, ambientes da mata e da gruta) |
| Voz | Will (sotaque brasileiro, escolhida pelo Felipe), gerada uma vez; mesmas janelas das frases do original |

Correções da minha revisão quadro a quadro: um retângulo cinza antigo vazava sobre a água e os ramos (removido); o plano de "ele estava morto" ficava vazio (agora mostra o pai); a subida na gruta ficava preta demais (clareei); no close de Gust a lâmpada cobria o rosto (brilho menor, corpo menos inclinado, máscara visível).

## Som (medido no final.mp4, detalhes em `MEDICAO_SOM.md`)

- Final: -15,0 LUFS integrado, pico -3,1 dBFS.
- Todos os 47 usos de efeito ficam 16 dB ou mais abaixo da voz, na média e também no pico momentâneo (regra OK).
- Trilha própria 21 dB abaixo da voz.

## Prova de que nada do original entrou

- Durante o render final a pasta `referencia` ficou renomeada para `referencia__OCULTA_DURANTE_RENDER` (log em `estudo/render_final_log.txt`): 3510 de 3510 quadros, saída 0.
- O código do caso não lê `referencia` nem `Dg51` (a única menção é um comentário dizendo isso).
- O original só entra no `lado_a_lado.mp4`, para comparar qualidade.

## Ainda abaixo do original

- Animação: personagens de peças rígidas (sem deformar o corpo); o original tem movimentos mais orgânicos.
- Cenas de superfície com poucos personagens e expressões simples (pai, mãe, Gust).
- A gruta seca no fim é escura e simples; o original tem mais detalhe de ambiente.