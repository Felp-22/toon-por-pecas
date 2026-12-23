# MUDANÇA: branch `ainda-vivo/casos-sobrevivencia`

Sai do `ainda-vivo/caso-mergulhador-60h`.

## O que mudou

- **Casos novos:** `juliane-p1`, `juliane-p2` e as versões `-v2`, `barco-micronesia`, `alvarenga`, `mineiros-chile`, `joe-simpson`, `caverna-tailandia`, `shackleton` (cenas, tempos da narração, som e scripts).
- **Peças comuns:** `casos/cena2d.js` (tela cheia), `mundo.js` (câmera, rocha, luz), `mar.js`, `selva2.js`.
- **Roteiros:** `casos/ROTEIROS_26-29.md`, `ROTEIROS_30-02.md` e `aron-ralston/ROTEIRO.md` (descartado, sem vídeo).
- **Scripts:** revisão por quadros (`rev.sh`, `um_por_seg.sh`, `trechos.sh`) e render final.
- O núcleo não mudou.

## Por quê

Guardar o código dos vídeos aprovados até 02/01 e o padrão novo (mundo contínuo com câmera e luz).

## Fora do git

Vídeos, narração, efeitos e imagens ficam só no PC; sem eles, o render não roda em outra máquina.

---

# MUDANÇA: branch `ainda-vivo/caso-mergulhador-60h`

## O que mudou

- **Caso novo `casos/mergulhador-60h`** (parte 1) e **`casos/mergulhador-60h-p2`** (parte 2): Harrison Okene, 60 horas no fundo do mar. Roteiro com fontes (`ROTEIRO.md`), cenas em canvas 2D (`takes/filme.js`), tempos da narração, efeitos (`som.py`) e scripts de voz, quadros e final.
- O núcleo não mudou. Os casos reaproveitam `casos/pescador-cenote/graficos.js`, `estilo.js` e `folha.py`.

## Por quê

Próximo caso real do perfil de referência, para 24 e 25/12 às 08:48.

## Trechos de vídeo (só no PC, fora do git)

- `C:\Trabalho\producao-ainda-vivo\toon-por-pecas\casos\mergulhador-60h\saida\final.mp4` (94 s)
- `C:\Trabalho\producao-ainda-vivo\toon-por-pecas\casos\mergulhador-60h-p2\saida\final.mp4` (76 s)

Não há antes e depois: são cenas novas, sem mudança em cenas antigas.

## Efeito nos próximos vídeos

- História no mar já tem peças prontas em `filme.js`: barco, destroço, mergulhador, sino, câmara de descompressão, monitor de câmera e pessoas.
- Sons de onda, casco e respiração no capacete podem ser reaproveitados sem gasto novo (os mp3 ficam no PC).

---

# MUDANÇA: branch `ainda-vivo/caso-pescador-cenote`

## O que mudou

1. **Caso novo `casos/pescador-cenote`**: primeiro vídeo 2D chapado do método (veja `casos/pescador-cenote/CASO.md`).
2. **`nucleo/palco.js`**: `criarPalco({ orto: altura })` cria uma câmera ortográfica, sem perspectiva, para corte lateral 2D. Novas funções `enquadrar(camera, x, y, altura)` (zoom pela altura visível) e `paraTela(camera, x, y, W, H)` (posição na tela de um ponto do mundo, para ancorar rótulos). Sem `orto`, nada muda.
3. **`nucleo/plano2d.js`** (novo): peças 2D genéricas. `forma` (polígono com degradê, furos e contorno), `traco` (linha com espessura fixa na tela), `circulo`, `retangulo` arredondado, `suavizar`, `recortarY` e `caminho` (trajetória suave por tempo, que dá posição e velocidade).
4. **`nucleo/legenda.js`**: três opções novas no estilo, todas desligadas por padrão:
   - `contorno {cor, largura}`: contorno escuro em cada palavra, legível em qualquer fundo.
   - `destaques {palavra: cor}`: pinta as palavras-chave.
   - `segura` (s): tempo máximo que um bloco fica na tela depois da última palavra. Antes, ele ficava até a próxima fala, mesmo depois de 3 s de silêncio.

## Por quê

- O formato de história real em corte lateral é 2D. Com câmera em perspectiva, as camadas se deslocam e os contornos mudam de espessura com a distância.
- A legenda sem contorno some em fundos claros (céu, calcário) e ficava parada na tela nos silêncios ("voltou" ficava de 3,9 s a 6,7 s).

## Antes e depois

`casos/pescador-cenote/docs/antes_depois_legenda.mp4` (5 s, menos de 1 MB). Do lado esquerdo, a legenda como o núcleo fazia (sem contorno, sem destaque e parada no silêncio). Do lado direito, com `contorno`, `destaques` e `segura`.
Vídeos maiores ficam só no PC, fora do git: `casos/pescador-cenote/saida/trecho_t01.mp4` (10 MB) e `saida/lado_a_lado_t01.mp4`.

## Como afeta os próximos vídeos

- Um vídeo 2D chapado agora é só `criarPalco({ orto })` mais as peças de `plano2d.js`, sem Blender e sem modelagem 3D.
- Qualquer caso ganha legenda com contorno e palavras-chave coloridas ligando três opções no `estilo.js`. Os casos antigos não mudam, porque as opções vêm desligadas.
- `paraTela` permite pôr rótulos com linha-guia presos a um ponto do cenário, mesmo com a câmera andando.
- `python nucleo/checar_generico.py` passa: nenhum termo do caso entrou no núcleo.

## Vídeo inteiro (dentro do caso, sem mexer no núcleo)

- `montar_voz.py`: quando uma frase não cabe na janela original, primeiro encurta as pausas longas dentro da frase (reticências) para 0,22 s, depois acelera no máximo 1,2 e, se ainda faltar, empurra a frase seguinte até 0,5 s. Motivo: a voz nova (Will) fala mais devagar e acelerar demais deixa a voz robótica. Resultado: aceleração máxima 1,22 (antes 1,31).
- `mixar.py`: cada efeito fica 16 dB abaixo da voz também no pico momentâneo (antes só a média), e a medição falha se algum passar.
- `folha.py`: monta a folha de quadros com o tempo de cada quadro para revisão.
- Antes e depois: o vídeo final fica só no PC (`C:\Trabalho\producao-ainda-vivo\final.mp4`, 66 MB). Comparação de qualidade em `lado_a_lado.mp4`, também fora do git.
- Próximos vídeos: as três regras acima valem para qualquer caso com voz da ElevenLabs encaixada nos tempos do original.
## 22/12: a narração manda no tempo (voz Nassif)

- **O quê:** narração inteira regravada numa geração só (Nassif, `eleven_v4_turbo`, velocidade 1.0, sem cortar, acelerar nem pôr pausa), com a chamada final "Segue o perfil pra não perder o próximo.". O vídeo passou de 117 s para 138,3 s.
- **Tempo das cenas:** antes, `montar_voz.py` encurtava e acelerava a voz para caber nas cenas. Agora ele usa o áudio como saiu e gera `narracao/tempo.json`; `takes/filme.js` calcula o tempo da cena a partir do tempo da voz (cada começo e fim de frase puxa o mesmo ponto da cena) e `tempo_som.py` leva os efeitos junto.
- **Área segura:** antes, palco centrado em (540, 960) e legenda em y 0,70; depois, palco com escala 0,91 centrado em x 505, legenda centrada em (478, 1440) com largura até 780.
- **Núcleo:** `legenda.js` ganhou `centroX` e `larguraMax` (sem elas, nada muda); `render.mjs` aceita `enc=nvenc` (placa de vídeo); `navegador.mjs` espera mais o Chrome abrir com o PC cheio.
- **Próximos vídeos:** gravar a voz primeiro e encaixar a cena nela.

## 22/12: fatos conferidos e final (parte 1)

- **Antes:** "A família chamou...", "a lanterna apagou. Escuridão total.", "corrente forte o arrastou", rótulos 19 M, 57 M e 65 M. **Depois:** "A prefeitura chamou...", "quase não via nada. Visibilidade quase zero.", "viu um espaço com ar acima da cabeça", sem rótulos de metros. Motivo: o post do próprio mergulhador e as matérias não sustentavam o texto antigo.
- **Cena:** sem lanterna apagando; três moradores no lugar da ideia de "mãe"; bolsa sem peixes.
- `montar_voz.py` liga cada frase nova à antiga e suaviza saltos de cena. `mixar.py` acerta -14 LUFS no arquivo estéreo e mede a folga dos efeitos contra a voz já limitada.
- Próximos vídeos: conferir os fatos antes de gravar.

## 22/12: parte 2 (caso `pescador-cenote-parte2`)

- **O quê:** vídeo novo da continuação, com o mesmo mundo e personagens (importa `pecas.js`, `graficos.js` e `estilo.js` da parte 1); as cenas saem direto dos tempos da narração. Na parte 1 saiu o cabo-guia laranja.
- **Por quê:** roteiro aprovado pelo Orquestrador, com fonte em cada fato; o texto final não fala em cabo.
- **Próximos vídeos:** uma continuação pode ser feita só com um `filme.js` novo, sem redesenhar o mundo.

## 22/12: parte 2, imagem refeita

- **Antes:** quase toda na mesma gruta escura, com o mundo 3D. **Depois:** 35 planos desenhados em tela cheia (`takes/filme.js`): closes, mapa, pensamentos, mãos, vista de cima, túnel. Mesma voz e mesmo som. A versão anterior fica em `takes/filme_v1.js`.
- **Por quê:** o Orquestrador achou a imagem repetitiva e escura.
- **Próximos vídeos:** cena parada em um lugar pede planos fechados e recursos novos a cada 3 a 5 s.
