# Mudança: ditador-luz (filme inteiro, 37 planos)

## O que mudou e por quê
- O primeiro Stálin (ditador-palmas) foi reprovado por ficar muito diferente do original.
- A análise quadro a quadro (ANALISE.md) mostrou a técnica do original: personagens 2D desenhados e colados como recortes planos num cenário 3D, com luz e sombra reais, texturas sujas, oclusão, bloom, profundidade de campo e névoa.
- Este caso refaz essa técnica em three.js, sem Blender:
  - `luz.js`: renderer físico (sombras macias, ACES) e pós-processo por plano: oclusão GTAO (que ignora os recortes), bloom, vinheta e grão. Legenda com o mesmo estilo de antes.
  - `texturas.js`: texturas sujas feitas em código (cor, aspereza e relevo): pedras, reboco, barra pintada, ladrilho octogonal, xadrez, tacos, veludo, madeira, céu.
  - `recortes.js`: personagens desenhados em Canvas 2D (desenho nosso) e colados em planos que recebem luz e projetam sombra com o contorno certo. A profundidade de campo é feita borrando o próprio recorte.
  - `cena_patio.js`, `cena_salao.js` (e, no teste, a antiga `cena_cozinha.js`, hoje dentro de `cena_apartamento.js`): os 3 planos do teste, com câmera copiada do original (lente, altura, primeiro plano e movimento lento).
  - `bonecos.html`: folha de prova dos desenhos (não entra no vídeo).
- Som em camadas feito na ElevenLabs (vento, cidade, poste, eco, gente, lâmpadas, tensão), somado cerca de 16 dB abaixo da voz. Os scripts ficam fora deste repositório: `ferramentas\gerar_camadas.py` e `ferramentas\mixar_camadas.py`.
- Nada do original entra no render: o código não lê a pasta `referencia`. A referência só aparece no lado a lado.

## Rodada 2: câmera e som medidos no original
- O Felipe achou a câmera lenta demais. Medi o original com rastreamento de pontos (`ferramentas\medir_camera.py`): a câmera já entra andando, em velocidade quase constante, e o teste anterior andava de 2 a 5 vezes menos. Os 3 planos agora batem com o original (tabela em MEDIDAS_CAMERA.md).
- Som: o ambiente ficou no nível do original, de 32 a 33 dB abaixo da voz, e o golpe do corte do pátio ficou 16 dB abaixo. Corrigi um erro do mixador: um fade de 0 s virava 1 s e apagava o golpe.

## Rodada 3: o vídeo inteiro (aprovado o teste)
- Mesmo método nos 37 planos: cenário 3D com luz e sombra reais e personagens 2D. `filme.html` + `filme.js` montam o filme inteiro, um plano por vez.
  - `cena_capsulas.js`: galeria de cápsulas (P1) e título (P2).
  - `cena_apartamento.js`: corredor (P4, P34), cozinha comunal (P5, P8, P9, P23, P24, P26, P27) e retratos (P6, P7, P25, P37).
  - `cena_noite.js`: carro no pátio à noite (P21), foto recortada (P22), quarto (P28–P31, P33, P35, P36) e escada (P32).
  - `cena_salao.js`: salão da fábrica (P10–P20).
- Câmera: cada plano usa o zoom, o pan e o perfil por terço medidos no original (`medidas.js`). Depois rendi uma prévia, medi o nosso com a mesma ferramenta e calibrei (`filme.js`, CAL1/CAL2) até ficar dentro da tolerância. Tabela final: `entrega\ditador_luz\CAMERA_37_PLANOS.md` (fora do repositório).
- Correções pedidas: closes de rosto não ocupam mais a tela inteira (a cabeça fica entre 30% e 45% da largura); ninguém é careca nem pálido; os oficiais têm rosto, cabelo, bigode e quepe diferentes.
- Som do filme inteiro (`ferramentas\mixar_filme.py`, fora do repositório): em cada plano, o som que não é voz fica à mesma distância da voz que no original (medida com a voz separada), com efeitos só onde o original tem. Relatório: `analise_tecnica\som_nosso_luz.txt`.

## Antes e depois (local, não sobe)
- Antes: `C:\Trabalho\producao-nullnuclear\entrega\final.mp4` (ditador-palmas reprovado).
- Depois (filme): `C:\Trabalho\producao-nullnuclear\entrega\ditador_luz\final.mp4` e `lado_a_lado.mp4`.
- Teste: `C:\Trabalho\producao-nullnuclear\entrega\teste_luz\lado_a_lado.mp4` (3 planos, nosso x original, primeiro com o nosso som e depois com o som original), mais `patio.mp4`, `cozinha.mp4` e `salao.mp4` em 1080x1920.

## Efeito nos próximos vídeos
- Os próximos vídeos da linha podem usar `luz.js`, `texturas.js` e `recortes.js` como base: basta montar o cenário e desenhar os personagens.
- Render rápido (cerca de 0,1 s por quadro em 1080x1920), sem Blender.
- Achado do som: no original, o ambiente fica 30–35 dB abaixo da voz nos planos falados. O alvo pedido (16 dB) deixa o nosso mais cheio que o original.
