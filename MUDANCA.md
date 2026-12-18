# Mudança desta branch (bicho-explicado/caso-cachorro-gira)

## O que mudou

1. **`nucleo/legenda.js`: contorno escuro opcional nas letras.** O estilo de legenda aceita `contorno` (cor) e `contornoLargura` (fração do tamanho da fonte, padrão 0,16). Nova função `desenharContorno(ctx, texto, x, y, fs, e)`, que também serve para legendas desenhadas pelo próprio caso.
2. **Caso novo `casos/cachorro-gira`**: peças, estilo e três trechos que cobrem 47,25 s.
3. **Filme completo.** A versão anterior dava ao cachorro um focinho estreito e comprido. Agora a ponta é arredondada e curta, e o ancestral ficou mais escuro e menor (escala de 1,10 para 0,87). O segundo trecho explica calor e proteção, com seis animais em contato. O terceiro traz o salto, o casal, a barriga para cima e a gravação na plaquinha. O som fica fora do repositório.

## Por quê

A legenda branca sumia em cima de fundo claro ou cheio de detalhe (capim, madeira). A referência usa letras brancas com borda escura, e o pedido exigia legenda com contorno. Sem contorno, o único recurso era a sombra, que borra e não separa a letra do fundo.

## Antes / depois

`casos/cachorro-gira/docs/antes_depois_legenda.mp4` (1,5 MB, 3 s, 540x960 cada lado): à esquerda sem contorno, à direita com contorno, no mesmo quadro do mato.

[Antes e depois do focinho e do lobo](casos/cachorro-gira/docs/antes_depois_focinho.mp4), 4,07 s. Versão 3 à esquerda e versão entregue à direita. O vídeo completo e a comparação com o original ficam fora do repositório.

## Efeito nos próximos vídeos

- Conferir a silhueta da cabeça de cada bicho em marcha e em repouso. Na virada de barriga, alternar as poses no ponto de menor largura evita sobrepor dois focinhos. Os novos desenhos ficam no caso.

- Nada muda sozinho: sem `contorno` no estilo, a legenda sai igual a antes. Os casos antigos não precisam ser renderizados de novo.
- Para ligar: `contorno: '#121014', contornoLargura: 0.17` no objeto de legenda do `estilo.js`.
- `checar_generico.py` continua ok (nada do caso no núcleo).

## Correção da espiral e dos três cortes

A máscara antiga incluía o animal e a linha branca cruzava o corpo. Agora cada cenário é composto atrás da figura. A silhueta continua inteira de 5,60 a 7,60 s, enquanto o pelo muda de cor. Aos 15,00, 23,50 e 29,50 s, a imagem de saída e a de chegada usam a mesma pose, escala e posição. O quarto já entra com o cachorro na cama.

[Ver as quatro trocas antes e depois](casos/cachorro-gira/docs/antes_depois_transicoes.mp4) em 13 s sem som, a meia velocidade, com 390 quadros e 7,60 MB. O lado esquerdo é o filme anterior do caso. O direito é o corrigido. Nenhum dos lados usa imagens externas.

Nos próximos filmes, aplicar I-24 e conferir a cobertura do personagem sem o fundo durante toda a transição. O teste local deste caso está em `casos/cachorro-gira/conferir.mjs`. A aparência dos outros casos não muda.

## Modelo das pr?ximas narra??es

A configura??o de Will em `estilo.js` e os dois geradores locais de voz passam a usar `eleven_v4` por orienta??o de Felipe. O identificador e os par?metros foram mantidos. N?o h? trecho novo de compara??o porque a mudan?a s? vale para a pr?xima grava??o. O filme, a narra??o e os efeitos existentes ficam preservados.

## Área segura do vídeo vertical (regra fixa do Felipe, 18/12)

**O que mudou.** Novo `nucleo/area_segura.js` com um ajuste único do palco (`PALCO = { s: .91, cx: 505, yOrig: 362, yDest: 330 }`):
- a câmera 3D recebe o mapa por `setViewOffset` (`cameraNoPalco`). Ela vê um pouco mais do mundo, então o fundo vai até a borda do quadro, sem faixa preta e sem mudar a perspectiva;
- as camadas 2D em coordenadas de tela recebem o mesmo mapa pelo contexto (`entrarNoPalco`), e a imagem do renderizador é pintada sem transformação (`pintarCamada`);
- a legenda sai do palco: centro em (478, 1440), largura até 745, letra de 84 (limite 88). `luzSuave` passa da borda para cobrir o quadro todo.
- No quarto (trecho 3), a câmera desce um pouco enquanto a cama aparece, para os rostos dos donos ficarem abaixo de y 250.

**Por quê.** No TikTok e no Instagram, a barra do topo, a coluna de botões da direita e o nome do perfil embaixo cobrem a beira do vídeo. Tudo que importa precisa ficar em x 70–1025 de y 250 a 1110 e em x 70–887 de y 1110 a 1500 (`Shared\regras\AREA_SEGURA.md`).

**Antes / depois.** `casos/cachorro-gira/docs/antes_depois_area_segura.jpg`: nove momentos dos três trechos, em cima antes e embaixo depois, com a área segura em verde e a linha dos pés (y 1340) em amarelo.

**Efeito nos próximos vídeos.** Todo take novo chama `cameraNoPalco` logo depois de `criarPalco`, desenha a cena dentro de `entrarNoPalco` e deixa legenda, vinheta e tarja fora. Zoom de câmera até 1,1, com o ponto do zoom na altura do chão. Conferir na folha de quadros com as guias antes de entregar. Os casos antigos não mudam sozinhos.
