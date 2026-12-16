# Armadilhas técnicas

Problemas que já custaram tempo, com a correção. Número entre colchetes = insight de origem.

- [I-02] Módulos ES do three.js: os addons importam `'three'`, então a página precisa de `<script type="importmap">` apontando `three` para `./node_modules/three/build/three.module.js`.
- [I-02] Filmar a página: relógio controlado por `window.frame(t)`, que desenha e devolve um JPEG (qualidade 0,92) para o ffmpeg por `image2pipe`; nunca gravar a tela em tempo real.
- [I-03] Câmera dentro de cercas, pilares e máquinas apareceu em vários planos da v2 [caso: mina-diamante]. Conferir a posição da câmera contra a caixa de colisão dos objetos grandes em cada tecla de câmera.
- [I-03] Tubo próprio para membros: a ordem dos índices tem que ser `idx.push(a, a + 1, b, b, a + 1, b + 1)`; invertida, as faces ficam de costas e o membro sai preto.
- [I-03] Pálpebra: rotação `lerp(-PI/2, PI/2, lid)`.
- [I-03] ffmpeg 8: `-filter_complex_script` saiu; usar `-/filter_complex arquivo`. Áudio de segunda entrada é `[1:a]`, não `[0:a]`; completar com `apad` até a duração do vídeo.
- [I-03] Ponte com o PC: arquivos de texto pequenos passam; vídeos grandes falham. Montar comparativos no container e mandar só o resultado.
- [I-03] Velocidade de render 1080x1920: GPU do PC (Chrome com `--use-angle=d3d11`) 25 a 40 ms por quadro; container (SwiftShader) cerca de 550 ms por quadro.
- [I-05] Enquadramento da galeria: raio R = max(dimensões, diagonal × 0,62, 0,5); distância R × 1,7 para personagem, × 1,9 para buraco visto de cima, × 4,2 para objeto pequeno, × 2,5 para o resto.
- [I-05] Terreno em degraus feito de anéis: o anel interno de cada degrau é `r - largura × fração`, e a parede liga esse anel ao raio do degrau seguinte. Calcular errado deixa frestas [caso: mina-diamante, cava].
- [I-06] LatheGeometry: os pontos vão de baixo para cima (raio maior embaixo para pilha). Em ordem invertida as normais apontam para dentro e a peça fica preta.
- [I-06] Brilho em plano: copiar o quaternion da câmera a cada quadro (billboard), senão ele aparece de lado.
- [I-07] Braços reconstruídos a cada quadro a partir dos pulsos (`userData.arms(pulsoDireito, pulsoEsquerdo, rotacaoDaMao)`, em coordenadas locais) e mão como grupo que recebe o objeto segurado. Hoje implementado em `worker2` [caso: mina-diamante]; candidato a promoção para o núcleo [I-15].
- [I-09] Horizonte: com a câmera inclinada para baixo mais do que metade do campo de visão vertical, o céu some. Para a abertura com céu, alvo da câmera mais alto e campo de visão maior.
- [I-09] Morros gigantes ao fundo cobrem o céu: altura moderada (6 a 9 unidades) e distância grande (80 a 120).
- [I-10] Cortes da referência: `ffmpeg -i ref.mp4 -an -vf "select='gt(scene,0.25)',showinfo" -f null -` e ler `pts_time`.
- [I-10] ElevenLabs: o container não acessa elevenlabsusercontent.com. Baixar no PC com Invoke-WebRequest e trazer para o container pela ponte (arquivo pequeno passa sem problema).
- [I-10] Narração mais longa que o take: `atempo=1.04,apad,atrim=0:DUR,afade=t=out` e dividir os tempos das palavras por 1,04 na legenda.
- [I-11] Mãos dadas em coordenadas locais sofrem a rotação do pai. Inclinar o personagem a partir dos pés leva as mãos para baixo; inclinar pouco (até 0,07 rad) ou compensar a altura das mãos.
- [I-12] Servidor local cai quando o shell reinicia a pasta de trabalho: subir com `setsid nohup python3 -m http.server 8766 >/dev/null 2>&1 < /dev/null &`.
- [I-12] Objeto escolhido para a pega: o item real mais perto da mão no instante da pega (`maisPerto` em `nucleo/sistemas.js`); marcar o item para sair do sistema a partir dali.
- [Fase A, rodada 3] Tubo com poucos lados (8) mostra a quina como ponta em V quando visto de cima numa abertura justa. Usar mais lados (20) na peça que aparece numa boca, e vedar o vão da abertura com um anel escuro rente à peça.
- [Fase A, rodada 3] Prova de que um take aprovado não mudou é a comparação pixel a pixel, não "renderiza sem erro".
- [Vídeo completo, Elementos] Calçado de cano alto com a canela inclinada mais que uns 25° e o calcanhar no chão faz o cano entrar no chão. Em agachamentos e poses de joelho dobrado, apoiar na ponta do pé ou baixar o cano.
- [Vídeo completo, PC] A ponte com o PC recusa arquivos acima de cerca de 25 MB; os recortes da referência são a maior parte do pacote. Levar só os recortes do papel (prefixo).
- [Vídeo completo, PC] O PowerShell do PC cai por tempo esgotado em chamadas longas (esperando a fila de render). Rodar no PC com `Start-Process` em segundo plano gravando log, e ler o log depois.
- [Vídeo completo, PC] O shell Linux do PC (device_bash) não abre: a virtualização está desligada. Usar o PowerShell.

## Armadilhas da revisão do caso patos [I-23]

Cada uma tem checagem automática: `node nucleo/checar.mjs pagina=... de=... ate=...` (sai com erro se achar algo).

- [I-23] **Câmera olhando o lugar errado na hora da fala.** Sintoma: a narração fala de um objeto e a tela mostra outro (o telhado no lugar do equipamento) [caso: patos, bomba aos 40 s]. Causa: teclas de câmera escritas pelo lugar ("ir para a casa") e não pelo assunto da frase; e a curva Hermite com tangentes por tempo passava do ponto numa tecla de parada com vizinhas longe, levando o alvo para fora. Como evitar: cada frase ganha um assunto em `ASSUNTOS` (`[t0, t1, nome, ponto ou caixa, {min}]`) e a tecla aponta o alvo para ele; usar `curvaSuave` de `nucleo/curva.js` (tangente monotônica, não passa do ponto). Como conferir: `checar.mjs` acusa "assunto fora do quadro" ou "assunto sumido".
- [I-23] **Rótulos amontoados.** Sintoma: vários rótulos um em cima do outro num esquema final [caso: patos, ciclo dos 134 aos 141 s]. Causa: cada rótulo desenhado sozinho, preso a um ponto do mundo; vistos de longe os pontos ficam juntos na tela. Como evitar: desenhar todos com `desenharRotulos` de `nucleo/rotulos.js` (arruma a lista inteira, separa as caixas e respeita topo, base e margens); num ciclo ou esquema, colocar os itens em roda com `rodaNaTela` e as setas no callback `antes`. Como conferir: `checar.mjs` acusa "rótulos sobrepostos" (mais de 2% de área comum) e "rótulo na faixa da legenda".
- [I-23] **Assunto pequeno e no canto.** Sintoma: o personagem da frase aparece minúsculo num canto do quadro [caso: patos, raposa aos 94 s]. Causa: câmera longe demais e, de novo, a curva passando do ponto entre teclas. Como evitar: aproximar a câmera até o assunto ocupar a altura pedida (`min`, padrão 15% da altura do quadro) e usar a curva do núcleo. Como conferir: `checar.mjs` acusa "assunto pequeno" e "assunto fora do quadro" (centro fora de 6–94% na largura ou abaixo da faixa da legenda).
- [I-23] **Cabo ou jato em arco comprido.** Sintoma: um jato curto parece um cano ou mangueira fazendo um arco enorme no ar [caso: patos, mangueira aos 2–4 s]. Causa: o jato era um seno entre o bico e um alvo a uns 2,5 m, e o cabo era feito de pontos de controle soltos. Como evitar: cabos com `pontosDeCabo` de `nucleo/cabo.js` (reta com barriga pequena, deita no chão quando encosta); jatos com `pontosDeJato` (queda livre, alcance de no máximo 1,3 m); chamar `limparCabos()` no início de cada quadro. Como conferir: `checar.mjs` acusa "cabo em arco ou esticado" (comprimento acima de 1,4 vez a corda, arco acima de 5 cm ou vão maior que o permitido).
- [I-23] **Trancos de velocidade da câmera.** Sintoma: a câmera acelera e freia de repente em vários trechos [caso: patos, 12 trechos]. Causa: teclas com espaçamento desigual (perto no tempo e longe no espaço) geram picos de aceleração. Como evitar: passar as teclas por `curvaSuave(K, {sigma: 0.3})`, que filtra a curva amostrada; quando ainda sobrar pico, espaçar a tecla no tempo. Como conferir: `medirTrancos` (dentro de `checar.mjs` com `curva=modulo` que exporta `CAMERA`) acusa "tranco de câmera" quando a aceleração passa do limite (padrão 25).

## Armadilhas do segundo caso feito só com o método [I-24] [caso: cartucho]

- [I-24] **O render cai num quadro que a checagem não viu.** Sintoma: o render para no meio (quadro 300 e pouco) com "IndexSizeError: radius is negative" [caso: cartucho, ícone de erro aos 16,3 s]. Causa: a curva `back` do núcleo dava -0,00000000000001 em u = 0 pela conta em ponto flutuante, e um desenho 2D com raio vezes essa escala falha; a checagem roda a cada 0,2 s e não caiu exatamente nesse instante. Como evitar: `back` do núcleo agora devolve 0 em u <= 0; em desenho 2D, sair cedo quando a escala for <= 0,01. Como conferir: antes do render final, rodar `node nucleo/checar.mjs ... passo=0.0333` no trecho com mais ícones, ou um render de prévia em 360x640.
- [I-24] **A curva da câmera não abre no Node.** Sintoma: `checar.mjs curva=...` falha ao importar `cameras.js`. Causa: `cameras.js` importava posições de `pecas.js`, que importa o three.js e o canvas do navegador. Como evitar: posições e contas que a câmera usa ficam num arquivo sem three.js [caso: cartucho, `takes/posicoes.js`]. Como conferir: `node -e "import('./casos/x/takes/cameras.js')"` não pode dar erro.
