/* Papel Medidor + Roteiro e narração do caso patos.
   A narração, a mixagem e o roteiro são os do patos v3 (não se grava voz nova). Os takes são os planos do v3
   (cada um termina numa frase ou meia frase), para os efeitos já mixados caírem nas mesmas ações.
   Gera: narracao/tempos.json (palavras no tempo do vídeo, já com as pausas), narracao/tNN_palavras.txt (tempo do take),
   narracao/texto.md e fichas/tNN.json.
   Uso (na raiz do repositório): node casos/patos/ferramentas/gerar_narracao.mjs */
import fs from 'fs';
const C = 'casos/patos/';
const pal0 = JSON.parse(fs.readFileSync(C + 'narracao/palavras_v3.json', 'utf8'));
const paus = JSON.parse(fs.readFileSync(C + 'narracao/montagem_v3.json', 'utf8')).pausas_depois_da_frase;
const meta = JSON.parse(fs.readFileSync(C + 'narracao/tempos_v3.json', 'utf8'));
const nf = Math.max(...pal0.map(w => w.f)); const off = {}; let acc = 0;
for (let f = 1; f <= nf; f++) { off[f] = acc; acc += paus[f] || 0; }
const pal = pal0.map(w => ({ w: w.w, s: +(w.s + off[w.f]).toFixed(3), e: +(w.e + off[w.f]).toFixed(3), f: w.f }));
const takes = meta.planos.map((p, i) => ({ n: i + 1, nome: p.nome, t0: +p.t0.toFixed(4), t1: +p.t1.toFixed(4) }));
fs.writeFileSync(C + 'narracao/tempos.json', JSON.stringify({ duracao: +meta.duracao.toFixed(4), takes, palavras: pal }, null, 0));

/* Ficha de cada take. ref = instante equivalente na referência (s); cam = 4 descrições (início, 1/3, 2/3, fim);
   acoes = [quem, verbo, objeto, o que muda]. Medido na folha da referência a cada 4 s e nos detalhes. */
const F = {
  cavar: [2, ['frente do lago, um pouco acima do chão, olhando o buraco; horizonte a 30% do alto', 'chega mais perto do fazendeiro cavando', 'terra voa da pá', 'segue para a esquerda, para o buraco'], [['fazendeiro', 'cava', 'chão com a pá', 'o buraco afunda e o monte de terra cresce']], ['fazendeiro', 'pá', 'chão em corte', 'monte de terra']],
  encher: [3, ['alto à direita, olhando o buraco', 'recua e sobe', 'mostra o buraco inteiro e o corte da terra', 'horizonte a 25%'], [['fazendeiro', 'enche', 'buraco com a mangueira', 'a água sobe até perto da borda']], ['mangueira', 'água']],
  seco: [5, ['frente, alto, olhando para baixo no buraco', 'desce devagar', 'a água baixa e o fundo racha', 'X vermelho em cima'], [['sistema', 'seca', 'água do buraco', 'fundo rachado']], ['fundo rachado']],
  terra: [6, ['frente, baixa, no corte da terra', 'desce para dentro do corte', 'gotas azuis descem pela terra', 'perto do fundo do buraco'], [['água', 'escorre', 'terra do corte', 'gotas descem e somem']], ['gotas na terra']],
  lona: [8, ['frente, média altura', 'a lona cai do alto e assenta no buraco', 'pedras caem uma a uma na borda', 'rótulo "lona preta"'], [['lona', 'cai e assenta', 'buraco', 'buraco forrado de preto'], ['pedras', 'caem', 'borda do lago', 'borda com pedras']], ['lona', 'pedras da borda']],
  fica: [9, ['frente, um pouco mais perto', 'a água enche', 'nível para perto da borda', 'visto verde'], [['água', 'enche', 'lago forrado', 'a água fica']], ['água']],
  patos: [12, ['frente baixa, lago inteiro', 'patos chegam voando da esquerda', 'pousam na água um por um', 'rótulos "6 patas" e "macho"'], [['patos', 'voam e pousam', 'água', 'sete patos nadando']], ['pata', 'pato macho']],
  rampa: [16, ['direita do lago, perto da rampa', 'a rampa cai e assenta na borda', 'uma pata nada até a rampa', 'ela sobe a rampa e sai'], [['rampa', 'cai', 'borda', 'rampa encostada'], ['pata', 'sobe', 'rampa', 'pata fora da água']], ['rampa']],
  verde: [20, ['frente, média', 'a água fica verde', 'linhas de fedor sobem', 'fazendeiro tampa o nariz; X vermelho'], [['água', 'fica verde', 'lago', 'água verde e suja'], ['fazendeiro', 'tampa', 'nariz', 'reage ao cheiro']], ['água verde']],
  filtro: [24, ['esquerda do lago, perto do filtro', 'pedras caem dentro da caixa', 'plantas brotam entre as pedras', 'rótulos "pedras" e "plantas"'], [['pedras', 'caem', 'dentro da caixa', 'caixa cheia de pedras'], ['plantas', 'crescem', 'entre as pedras', 'plantas na caixa']], ['caixa do filtro', 'pedras soltas', 'plantas']],
  bomba: [28, ['de cima e da frente, vendo bomba e cascata', 'bomba cai no fundo do lago', 'cano sobe até a caixa', 'água cai da cascata com bolhas'], [['bomba', 'puxa', 'água do lago', 'água sobe pelo cano'], ['cascata', 'devolve', 'água limpa', 'bolhas de oxigênio no lago']], ['bomba', 'cano', 'cascata']],
  biofiltro: [32, ['recua mostrando lago e filtro', 'continua recuando', 'rótulo "biofiltro"', 'visto verde'], [['cascata', 'corre', 'água', 'água limpa']], []],
  conta: [36, ['perto do fazendeiro, na altura do peito', 'ele abre a conta de luz', 'seta vermelha para cima', 'X vermelho'], [['fazendeiro', 'abre', 'conta de luz', 'vê o valor alto']], ['conta de luz']],
  painel: [40, ['telhado da casinha', 'painel cai e assenta no telhado', 'cabo desce até a bomba', 'recua; conta R$ 0 com visto'], [['painel', 'cai', 'telhado', 'painel no telhado'], ['cabo', 'liga', 'bomba', 'bomba roda com sol']], ['casinha', 'painel solar', 'cabo']],
  bombaSolar: [41, ['frente baixa, na bomba dentro da água', 'aproxima', 'bolhas', 'rótulo "bomba solar"'], [['bomba', 'roda', 'água', 'cascata continua']], []],
  larvas: [44, ['frente bem baixa, na superfície da água em corte', 'larvas mexendo sob a superfície', 'aproxima', 'sobe para o rosto do fazendeiro'], [['larvas', 'mexem', 'água parada', 'larvas na superfície']], ['larvas']],
  mosquito: [45, ['rosto do fazendeiro', 'mosquitos em volta', 'ele abana os braços', 'X vermelho'], [['fazendeiro', 'abana', 'mosquitos', 'mosquitos continuam']], ['mosquitos']],
  tilapia: [48, ['frente, lago em corte', 'peixes caem do alto na água', 'nadam sob a água', 'comem as larvas'], [['peixes', 'caem e comem', 'larvas', 'larvas somem']], ['tilápias']],
  alga: [50, ['frente, perto do fundo do lago', 'alga cresce nas paredes', 'peixes comem a alga', 'rótulo "alga"'], [['alga', 'cresce', 'parede do lago', 'peixes comendo']], ['alga']],
  jantar: [52, ['direita, perto do cesto', 'um peixe pula da água', 'cai no cesto', 'rótulo "jantar"'], [['peixe', 'pula', 'cesto', 'peixe no cesto']], ['cesto']],
  baixa: [56, ['alto, olhando o sol', 'desce para o lago', 'o nível da água baixa', 'X vermelho'], [['sol', 'seca', 'água', 'nível mais baixo']], ['sol']],
  calha: [60, ['telhado da casinha, beiral da frente', 'calha cai e encaixa', 'cano desce até o chão', 'rótulo "calha"'], [['calha', 'encaixa', 'beiral', 'calha no telhado']], ['calha']],
  chuva: [61, ['casinha na chuva, de frente', 'chuva cai no telhado', 'água corre na calha', 'rótulos "2,5 cm" e "9 m²"'], [['chuva', 'cai', 'telhado', 'água na calha']], ['chuva']],
  tanque: [64, ['tanque azul ao lado da casinha', 'tanque cai e enche', 'cano manda água para o lago', 'recua; lago completo'], [['tanque', 'enche', 'água da calha', 'tanque cheio'], ['cano', 'leva', 'água', 'lago volta ao nível']], ['tanque', 'cano do tanque']],
  barril: [65, ['tanque de perto', 'aproxima', 'rótulo "barril de chuva"', 'visto verde'], [['água', 'pinga', 'tanque', 'tanque cheio']], []],
  frio: [68, ['dentro da casinha, à noite, no ninho', 'ovos com frio (azulados)', 'aproxima', 'X vermelho'], [['ovos', 'esfriam', 'ninho', 'ovos frios']], ['ninho', 'ovos']],
  chocadeira: [72, ['dentro da casinha, mesa e chocadeira', 'chocadeira cai na mesa', 'ovos pulam do ninho para a chocadeira', 'pata sentada aparece; "37,5 °C"'], [['ovos', 'passam', 'para a chocadeira', 'ovos aquecidos']], ['mesa', 'chocadeira']],
  semSol: [76, ['fora, casinha à noite, painel', 'aproxima do painel', 'painel sem sol', 'X vermelho'], [['painel', 'para', 'sem luz', 'sem energia']], ['lua']],
  esfria: [80, ['dentro, visor da chocadeira', 'visor pisca', 'aproxima', 'X vermelho'], [['visor', 'pisca', 'chocadeira', 'chocadeira esfriando']], []],
  bateria: [82, ['dentro, embaixo da mesa', 'bateria cai no chão', 'cabos ligam', 'barra verde enche; visto'], [['bateria', 'guarda', 'energia', 'visor volta a acender']], ['bateria', 'controlador']],
  raposa: [88, ['fora, cerca da esquerda, noite', 'raposa chega andando', 'cava junto da cerca', 'terra voa; túnel no corte'], [['raposa', 'cava', 'chão', 'túnel cresce no corte']], ['raposa', 'túnel']],
  cerca: [90, ['alto, vendo a fazenda inteira', 'postes sobem um a um', 'tela sobe entre os postes', 'rótulo "tela de aço"'], [['cerca', 'sobe', 'em volta da fazenda', 'fazenda cercada']], ['cerca de tela']],
  saia: [92, ['corte da terra, junto da cerca', 'tela desce enterrada', 'dobra para fora', 'raposa bate na tela; X'], [['tela', 'enterra e dobra', 'chão', 'saia da cerca'], ['raposa', 'bate', 'tela', 'não passa']], ['saia da cerca']],
  saiaNome: [94, ['recua do corte', 'raposa vai embora', 'rótulo "cerca com saia"', 'visto verde'], [['raposa', 'desiste', 'túnel', 'raposa sai']], []],
  choca: [96, ['dentro, chocadeira de perto', 'ovos tremem', 'racham', 'patinhos saem'], [['ovos', 'racham', 'casca', 'patinhos']], ['patinhos', 'cascas']],
  seguem: [100, ['fazendeiro andando para o lago', 'patinhos atrás dele', 'câmera acompanha de lado', 'chegam perto do lago'], [['fazendeiro', 'anda', 'para o lago', 'patinhos seguem']], []],
  racao: [104, ['grama na frente do lago', 'patos comendo ração em volta do saco', 'o monte de ração some', 'X vermelho'], [['patos', 'comem', 'ração', 'saco vazio']], ['saco de ração', 'grãos']],
  milho: [108, ['canteiro de milho, esquerda', 'canteiro aparece', 'milho cresce', 'mangueira rega'], [['milho', 'cresce', 'canteiro', 'milho alto'], ['mangueira', 'rega', 'milho', 'água com adubo']], ['canteiro', 'milho', 'mangueira']],
  bacia: [112, ['bacia de perto', 'bacia cai', 'lentilha aparece', 'lentilha se espalha'], [['lentilha', 'dobra', 'água da bacia', 'bacia coberta']], ['bacia', 'lentilha-d\'água']],
  proteina: [116, ['bacia e pata', 'pata chega andando', 'come a lentilha', 'rótulo "proteína"'], [['pata', 'come', 'lentilha', 'menos lentilha']], []],
  limpa: [120, ['bacia de cima', 'água fica limpa', 'aproxima', 'visto verde'], [['lentilha', 'limpa', 'água da bacia', 'água clara']], []],
  ciclo: [124, ['alto, fazenda inteira', 'rótulos do ciclo um a um', 'setas', 'visto'], [['sistema', 'circula', 'água, milho, lentilha e peixe', 'ciclo fechado']], []],
  ovos: [128, ['dentro, ninho', 'ovos aparecem', 'aproxima', 'rótulo "ovos frescos"'], [['pata', 'bota', 'ovos', 'ninho cheio']], []],
  buraco: [132, ['frente do lago', 'sobe devagar', 'mostra tudo', 'fim'], [['patos', 'nadam', 'lago', 'fazenda viva']], []],
};
let md = '# Texto do vídeo (mesma narração do patos v3)\n\n| Take | Plano | Início | Fim | Texto |\n|---|---|---|---|---|\n';
for (const k of takes) {
  const ws = pal.filter(w => w.s >= k.t0 - 0.02 && w.s < k.t1 - 0.02);
  const txt = ws.map(w => w.w).join(' ');
  const nn = String(k.n).padStart(2, '0');
  fs.writeFileSync(C + `narracao/t${nn}_palavras.txt`, ws.map(w => `${w.w.toLowerCase()}|${Math.max(0, w.s - k.t0).toFixed(3)}|${(w.e - k.t0).toFixed(3)}`).join(';'));
  md += `| ${k.n} | ${k.nome} | ${k.t0.toFixed(2)} | ${k.t1.toFixed(2)} | ${txt} |\n`;
  const [ref, cam, acoes, el] = F[k.nome]; const d = k.t1 - k.t0;
  fs.writeFileSync(C + `fichas/t${nn}.json`, JSON.stringify({
    take: k.n, nome: k.nome, video: { inicio: k.t0, fim: k.t1 }, referencia: { instante_equivalente: ref, nota: 'tempo do take vem da narração do v3; a referência dá câmera, composição e estilo' },
    duracao: +d.toFixed(4), camera: cam.map((c, i) => ({ t: +(d * i / 3).toFixed(3), descricao: c })),
    acoes: acoes.map(a => ({ de: 0, ate: +d.toFixed(3), quem: a[0], verbo: a[1], objeto: a[2], muda_no_mundo: a[3] })),
    sistemas: [{ nome: 'patos nadando', regra: 'cada pato numa elipse própria dentro do lago, mesma velocidade angular base' }, { nome: 'água', regra: 'nível único do lago em função do tempo do vídeo' }],
    elementos: el, texto: txt, palavras: ws.map(w => ({ w: w.w, a: +(w.s - k.t0).toFixed(3), b: +(w.e - k.t0).toFixed(3) })),
  }, null, 1));
}
fs.writeFileSync(C + 'narracao/texto.md', md);
console.log('takes', takes.length, 'duração', meta.duracao.toFixed(2), 'palavras', pal.length);
