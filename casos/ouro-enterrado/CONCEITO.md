# Conceito: "O ouro enterrado" (versão em português)

Tudo modelado do zero em three.js, por peças (método toon-por-pecas). Nenhum quadro nem som da referência entra no vídeo: a referência só dá tempo, movimento, composição e lista de personagens.

## O mundo (um mundo só, fixo; a câmera é que muda)
Medidas em metros. Origem no meio do quintal; x para a direita, z para a câmera.

- **Quintal do homem:** chão de terra batida de x -7 a 7, z -7 a 1,2. Termina num **corte** (como uma maquete cortada) em z = 1,2: a face da frente mostra o chão por dentro (camadas de terra, pedras, raízes) até y = -2,6. É por esse corte que a câmera "vê o que ele não vê".
- **Casa do homem:** muro de barro com tijolo aparente no fundo (z -6), duas portas em arco azul-petróleo, janelas pequenas, vasos de barro na base.
- **Poço:** pedra, x -3,6 z -2,4, com trave de madeira, corda e balde.
- **Figueira:** x 2,9 z -0,2. O **pote de ouro** fica enterrado ao pé dela, em x 2,2, a 0,75 m de fundo, encostado no corte (por isso aparece em seção).
- **Toca da toupeira:** no corte, à direita e abaixo do pote; a toupeira mora lá e espia.
- **Bode:** solto no quintal, perto de x -1, z -1.
- **Muro do vizinho:** muro baixo (1,25 m) do lado direito, em x 6,2, com a casa do vizinho atrás (porta vermelha). O vizinho se debruça nesse muro.
- **Rua:** atrás do muro do fundo, casas com cúpulas verde-azuladas, minarete, palmeiras; a casa do Imã fica numa rua da cidade, com porta em arco azul e sala amarela de livros.

## Regras de causa e efeito
1. **Buraco é estado do mundo.** Cada buraco existe a partir do instante em que é cavado e não some (só o do ouro é tapado no começo). Contagem: 19 buracos ao meio-dia, o 20º a um palmo do pote.
2. **Toda pazada move terra:** a pá entra no chão, sai com terra, a terra voa para o monte ao lado e o buraco fica mais fundo. Monte de terra cresce ao lado de cada buraco.
3. **O pote nunca se mexe** depois de enterrado, até a pazada final na figueira.
4. **Luz conta a hora:** manhã quente (planos 1 a 8), meio-dia mais branco (9 a 15), pôr do sol laranja (16 a 18), interior amarelo do Imã, anoitecer azul (23), noite com lua e lanterna (25 a 44), amanhecer rosado (45 a 47).
5. **Objeto segurado é filho da mão** (pá, pote, tapete, petiscos).
6. **Toda imagem ilustra a fala do instante:** cada plano começa na frase (ou meia frase) que ele mostra.
7. **Corte = chicote:** a câmera dá um tranco para o lado do próximo plano e o quadro borra por 0,2 s, como na referência.
8. **O Imã** é sempre silhueta escura, rosto nunca mostrado (como na referência). **O diabo** é só uma sombra no muro.

## Personagens (do zero, a partir da silhueta da referência)
- **Homem / Toupeira:** cabeça grande, olhos grandes, turbante branco com topo vermelho, barba castanha cheia, camisa branca, colete azul, faixa vermelha, saia laranja, calça branca, sapato vermelho. Depois do apelido: broto verde e terra no turbante.
- **Vizinho:** fez vermelho, bigodão preto, colete listrado verde e amarelo, manga branca, calça roxa.
- **Imã Abu Hanifa:** túnica e turbante pretos, de pé, gestos calmos.
- **Bode:** branco, manchas marrons, orelhas marrons, chifres, focinho rosa, olho amarelo.
- **Toupeira (bicho):** roxa-acinzentada, focinho e mãos rosados.
- **Vizinhos da rua, diabo (sombra), homem de hoje (camisa azul).**

## Estilo
3D cartum macio: sombreamento toon de muitos tons (passa por macio), sem contorno preto, sombra projetada suave, cores de barro e areia com azul-petróleo, ouro saturado com brilho em estrela. Legenda branca em duas linhas, palavra-chave amarela, na área segura do Felipe (centro em y 1440).

## Som
Narração em português (ElevenLabs, uma geração), música de fundo de cordas dedilhadas, todos os efeitos da referência recriados na ElevenLabs (um arquivo por efeito), no mesmo instante.
