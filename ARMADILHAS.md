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
- [Segundo caso, Render] A porta 8766 pode já estar ocupada por outro servidor (responde 404 e a página nunca fica `READY`). Subir o próprio servidor em outra porta e passar `PORTA=<porta>` para `quadro.mjs` e `render.mjs`.
- [Segundo caso, Legenda] `blocosDeLegenda` tira pontos das palavras, então número com ponto de milhar ("7.500") vira "7500". Corrigir o texto dos blocos depois de montá-los, ou escrever o número sem ponto no roteiro da legenda.
- [Segundo caso, Elementos] Disco (vidro, mostrador) colado num casco arredondado: o casco estufa e cobre a borda do disco. Afastar o disco do centro além do raio do casco (alguns centímetros) e conferir em close.
- [Segundo caso, Elementos] Personagem recebendo sombra projetada fica com manchas no rosto (sombra que cai nele mesmo). Desligar `receiveShadow` nas malhas do personagem; ele continua projetando sombra no chão.
- [Segundo caso, Atuação] Mão na cintura (cotovelo para fora) com braço de três ângulos enfia o antebraço no tronco. Um nó de giro entre o ombro e o cotovelo (rotação no eixo do braço) leva o cotovelo para fora.
- [Segundo caso, Câmera] Plano por cima do ombro com alvo muito acima do personagem (rampa, céu): os dois não cabem no quadro vertical. Pôr a câmera na reta que liga o alvo à cabeça do personagem, recuada, e o personagem fica pequeno embaixo, de costas.
- [Segundo caso, Revisão] Ação sem causa só aparece assistindo ao vídeo inteiro sozinho: o disparo estava no quadro, mas o gesto que o causa (apertar o botão) ficou fora. Para cada evento, conferir que o plano mostra quem o causa.
