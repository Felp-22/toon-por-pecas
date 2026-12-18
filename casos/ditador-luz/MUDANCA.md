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

## Rodada 4: correções do Felipe (18/12 noite)
- **Transparência**: a causa era a oclusão de ambiente (GTAO), que pintava sombra por cima dos recortes 2D e deixava gente "vazada". Agora ela está desligada por padrão (`luz.js`) e os recortes desfocados ficam opacos (`recortes.js`). Antes: personagens meio transparentes. Depois: nenhum.
- **Retrato do Stálin** (`cena_salao.js`): agora é desenhado no mesmo traço 2D dos personagens, com fundo vermelho, raios e moldura. Antes era um rosto em outro estilo.
- **Cozinha comendo de verdade** (`cena_apartamento.js`, `recortes.js`): tigelas com sopa, batatas e pão. A colher vai do prato à boca, com mastigação. O braço segue a mão (`bracoAte`), com mão de colher vazia ou cheia.
- **Narração = imagem**: o vizinho sussurra com a mão na boca (P24) e você ri na tela (P26, 0,85 s). P28 mostra você dormindo vestido, sem coberta. P1 mostra a cápsula do Stálin vazia ("fugiu"). Os agentes chegam andando à porta no P34. As botas pisam no topo dos degraus (P32), em vez de afundar. Tabela frase→ação: `entrega\ditador_luz\narracao_acao.md`.
- **Partes escuras** (`cena_noite.js`, `cena_patio.js`, `cena_apartamento.js`): mais luz no pátio, no quarto, na escada, nas botas sob a porta (P33), no corredor e nos retratos. O você de costas na cozinha ganhou luz própria leve, para não virar uma mancha preta.
- **Som** (`ferramentas\mixar_filme.py` e `ferramentas\auditar_som.py`, fora do repositório): auditoria plano a plano contra o original. O controle de nível agora vale a cada instante: os efeitos ficam pelo menos 10 dB abaixo da voz em toda janela de 50 ms.
  - P16, P19, P29 e P35 passaram a bater com o original.
  - Entraram o segundo estalo do salão (20,0) e as palmas desde 22,9.
  - A tesoura ficou com um corte só (36,9).
  - As botas viraram um passo por pisada que aparece na tela.
  - O boom final foi para 60,3, junto com a estática.
  - Duas emendas da voz estalavam (16,47 e 27,87). Agora cada trecho tem rampas de 6 ms (`ferramentas\suavizar_juncoes.py`).
  - Relatório: `entrega\ditador_luz\auditoria_som.md`.

### Efeito nos próximos vídeos
- Não ligar a oclusão de ambiente (GTAO) sobre recortes 2D. Se precisar, use `aoForcado`.
- Antes de entregar, rodar `auditar_som.py`: ele aponta plano fora do alvo, instante com efeito a menos de 10 dB da voz e estalo nas emendas.
- Efeito pontual (passo, corte, batida) entra no quadro da ação, não como trilha corrida.

## Antes e depois (local, não sobe)
- Antes: `C:\Trabalho\producao-nullnuclear\entrega\final.mp4` (ditador-palmas reprovado).
- Depois (filme): `C:\Trabalho\producao-nullnuclear\entrega\ditador_luz\final.mp4` e `lado_a_lado.mp4`.
- Teste: `C:\Trabalho\producao-nullnuclear\entrega\teste_luz\lado_a_lado.mp4` (3 planos, nosso x original, primeiro com o nosso som e depois com o som original), mais `patio.mp4`, `cozinha.mp4` e `salao.mp4` em 1080x1920.

## Efeito nos próximos vídeos
- Os próximos vídeos da linha podem usar `luz.js`, `texturas.js` e `recortes.js` como base: basta montar o cenário e desenhar os personagens.
- Render rápido (cerca de 0,1 s por quadro em 1080x1920), sem Blender.
- Achado do som: no original, o ambiente fica 30–35 dB abaixo da voz nos planos falados. O alvo pedido (16 dB) deixa o nosso mais cheio que o original.
