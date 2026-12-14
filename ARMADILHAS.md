# Armadilhas técnicas

Problemas que já custaram tempo, com a correção. Número entre colchetes = insight de origem.

- [I-02] Módulos ES do three.js: os addons importam `'three'`, então a página precisa de `<script type="importmap">` apontando `three` para `./node_modules/three/build/three.module.js`.
- [I-02] Filmar a página: relógio controlado por `window.frame(t)`, que desenha e devolve um JPEG (qualidade 0,92) para o ffmpeg por `image2pipe`; nunca gravar a tela em tempo real.
- [I-03] Câmera dentro de cerca, de pilar ou atravessando a esteira apareceu em vários planos da v2. Conferir a posição da câmera contra a caixa de colisão dos objetos grandes em cada tecla de câmera.
- [I-03] Tubo próprio para membros: a ordem dos índices tem que ser `idx.push(a, a + 1, b, b, a + 1, b + 1)`; invertida, as faces ficam de costas e o membro sai preto.
- [I-03] Pálpebra: rotação `lerp(-PI/2, PI/2, lid)`.
- [I-03] ffmpeg 8: `-filter_complex_script` saiu; usar `-/filter_complex arquivo`. Áudio de segunda entrada é `[1:a]`, não `[0:a]`; completar com `apad` até a duração do vídeo.
- [I-03] Ponte com o PC: arquivos de texto pequenos passam; vídeos grandes falham. Montar comparativos no container e mandar só o resultado.
- [I-03] Velocidade de render 1080x1920: GPU do PC (Chrome com `--use-angle=d3d11`) 25 a 40 ms por quadro; container (SwiftShader) cerca de 550 ms por quadro.
- [I-05] Enquadramento da galeria: raio R = max(dimensões, diagonal × 0,62, 0,5); distância R × 1,7 para personagem, × 1,9 para cava, × 4,2 para objeto pequeno, × 2,5 para o resto.
- [I-05] Cava em degraus: o anel interno de cada bancada é `r - fw × flat`, e a parede liga esse anel ao raio da bancada seguinte. Calcular errado deixa frestas.
- [I-06] LatheGeometry: os pontos vão de baixo para cima (raio maior embaixo para pilha). Em ordem invertida as normais apontam para dentro e a peça fica preta.
- [I-06] Brilho em plano: copiar o quaternion da câmera a cada quadro (billboard), senão ele aparece de lado.
- [I-07] Personagem `worker2`: a mão direita é o grupo `H` (diamante dentro, em `userData.dia`); os braços são reconstruídos a cada quadro por `userData.arms(pulsoDireito, pulsoEsquerdo, rotacaoDaMao)`, em coordenadas locais do personagem.
- [I-09] Horizonte: com a câmera inclinada para baixo mais do que metade do campo de visão vertical, o céu some. Para a abertura com céu, alvo da câmera mais alto e campo de visão maior.
- [I-09] Morros gigantes ao fundo cobrem o céu: altura moderada (6 a 9 unidades) e distância grande (80 a 120).
- [I-10] Cortes da referência: `ffmpeg -i ref.mp4 -an -vf "select='gt(scene,0.25)',showinfo" -f null -` e ler `pts_time`.
- [I-10] ElevenLabs: o container não acessa elevenlabsusercontent.com. Baixar no PC com Invoke-WebRequest e trazer para o container pela ponte (arquivo pequeno passa sem problema).
- [I-10] Narração mais longa que o take: `atempo=1.04,apad,atrim=0:DUR,afade=t=out` e dividir os tempos das palavras por 1,04 na legenda.
- [I-11] Mãos dadas em coordenadas locais sofrem a rotação do pai. Inclinar o personagem a partir dos pés leva as mãos para baixo; inclinar pouco (até 0,07 rad) ou compensar a altura das mãos.
- [I-12] Servidor local cai quando o shell reinicia a pasta de trabalho: subir com `setsid nohup python3 -m http.server 8766 >/dev/null 2>&1 < /dev/null &`.
- [I-12] Pedra escolhida para a pega: a de `z` no lado do personagem mais perto, em `x`, da mão no instante da pega; marcar `gone` para sumir da esteira a partir dali.
