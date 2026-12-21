'use strict';
// heroi_07 Getúlio Vargas (Brasil, Estado Novo 1937–1945): planos 1–37. Câmera: [tempo, x, y, zoom, giro]; camada(profundidade, desenho, desfoque).
// Transição com movimento (e "vupt") a cada 2 planos; nos outros, corte seco (sem "trans").

// legenda: grafia certa e números em algarismos (cada pedaço começa na palavra falada)
const LEGENDA_TEXTO = {
  1: 'Um ditador | vai mandar | na sua vida.',
  2: 'Getúlio Vargas.',
  3: 'E toda noite, | o seu rádio | é dele.',
  4: 'Brasil, | 1937.',
  5: 'A polícia | cerca o Congresso, | e ele fecha | as portas.',
  6: 'Dias depois, | as bandeiras | dos estados | vão pra fogueira.',
  7: 'Em 1938, | toda rádio | do país | é obrigada | a tocar | o mesmo programa: | a Hora do Brasil.',
  8: 'Você liga | o rádio | pra ouvir samba. | Entra o discurso | do governo.',
  9: 'Você troca | de estação. | Mesmo discurso.',
  10: 'O povo apelidou | o programa | de "fala sozinho".',
  11: 'Em 1939, | nasce o DIP, | que manda | na imprensa | e na propaganda.',
  12: 'Antes de você | ler o jornal, | o censor | lê primeiro.',
  13: 'Música, | filme, | teatro: | tudo passa | pela mesa dele.',
  14: 'Em 1940, | a polícia | toma o jornal | O Estado | de São Paulo, | dizendo que | achou armas | lá dentro.',
  15: 'O jornal | só volta | pros donos | em 1945.',
  16: 'Quem critica | o governo | pode ser preso | pela polícia política.',
  17: '8 anos | sem eleição. | Em 1945, | os militares | tiram o Vargas | do poder.',
  18: 'Mas o programa | ficou. | Hoje se chama | A Voz do Brasil, | e as rádios | ainda são obrigadas | a tocar.',
  19: 'Você | sobreviveria?',
  20: 'Segue o perfil | pra não perder | o próximo.',
};

// Trava da roleta: no quadro em que a voz começa "Getúlio" (3,151 s na voz aprovada) -> quadro 94 (3,133 s), 0,018 s antes
const TRAVA_T = Math.floor(palavra(2, 0).s * 30) / 30;
const W_ = (n, txt, k = 0) => palavra(n, achar(n, txt, k)).s; // tempo global de uma palavra
// fundos reaproveitados
function salaCasa(t, luz = 1) { paredeTabuas('#C89A6A', -400, 1300, 80); pisoMadeira('#7A5034', 1300); alfa(.35 * (1 - luz), () => cheio('#0B1028')); }
function janelaNoite(x, y, w, h, t) { P(); rr(x - w / 2 - 18, y - h / 2 - 18, w + 36, h + 36, 8); fs('#E8DCC4', 6); ctx.save(); P(); ctx.rect(x - w / 2, y - h / 2, w, h); ctx.clip(); ceuNoite(t, '#070B1E', '#1A2244', y + h / 2); P(); ell(x + w * .25, y - h * .2, 40, 40); encher('#F4EEDC'); ctx.restore(); P(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x, y + h / 2); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); contorno(12, '#E8DCC4'); }
function cidadeNoite(t, yb = 1250) { ceuNoite(t, '#070B1E', '#1A2244', yb); for (let i = 0; i < 8; i++) { const x = -120 + i * 170, h = 240 + (i * 83 % 200); P(); ctx.moveTo(x, yb); ctx.lineTo(x, yb - h); ctx.lineTo(x + 75, yb - h - 70); ctx.lineTo(x + 150, yb - h); ctx.lineTo(x + 150, yb); ctx.closePath(); fs(['#2A2E3E', '#323648', '#262A3A'][i % 3], 5); P(); rr(x + 50, yb - h + 50, 50, 60, 4); encher(i % 3 === 1 ? '#3A3E4E' : '#FFD27A'); if (i % 3 !== 1) brilho(x + 75, yb - h + 80, 90, 'rgba(255,210,120,1)', .3); } ctx.fillStyle = '#1E1E26'; ctx.fillRect(-400, yb, W + 800, 900); }
function mesaRadio(y = 1300) { P(); rr(140, y, 800, 50, 10); fs('#6A4028', 7); P(); ctx.rect(190, y + 50, 34, 400); ctx.rect(856, y + 50, 34, 400); fs('#5A3420', 5); }

PLANOS.push(
  { // 1 — gancho: roleta em carrossel; gira só com o som dela e TRAVA no quadro em que a voz começa "Getúlio"
    de: 1, tarja: ['', 'A ROLETA'], tarjaSemNome: true, chave: ['DITADOR', 'VIDA'], vinheta: .55,
    cam: [[0, 0, -70, 1.0, -.035], [pl => TRAVA_T, 0, 30, 1.1, 0], ['fim', 0, 40, 1.1, .01]],
    impactos: p => [[TRAVA_T, .8]],
    sons: p => [['roleta', 0.02, .65, TRAVA_T - .02], ['pop', TRAVA_T, .7]],
    desenha(t, p, pl) {
      camada(.15, () => { raiosG(540, 900, t * .12, 18, '#86170F', '#9E2216'); brilho(540, 900, 720, 'rgba(255,120,60,1)', .35); });
      camada(.4, () => { holofote(120, -40, -.5 + Math.sin(t * 1.4) * .25, 1700, 320); holofote(960, -40, .5 - Math.sin(t * 1.4) * .25, 1700, 320); });
      camada(1, () => escalaEm(540, 900, 1.3, () => carrossel(t, TRAVA_T, 1010))); // sem ponteiro, sem placa; nada desfocado na frente
    },
    frente(t, p, pl) {
      escalaEm(540, 430, pulo(t, 0, .4), () => texto('QUEM MANDA', 540, 430, { size: 128, fonte: 'Anton', cor: '#fff', contorno: 16 }));
      escalaEm(540, 570, pulo(t, .12, .4), () => texto('NA SUA VIDA?', 540, 570, { size: 150, fonte: 'Anton', cor: LARANJA, contorno: 18 }));
    },
  },
  { // 2 — perto, revelação: Vargas grande, de charuto; o nome bate
    de: [2, 1], trans: 'flash', semLegenda: true, tarja: ['1937–1945', 'O DITADOR'], vinheta: .55,
    cam: [[0, 0, 40, 1.1, .06], [.45, 0, 0, 1.05, 0], ['fim', -20, -20, 1.03, -.01]], impactos: p => [[0, 1.2]],
    sons: p => [['impacto', 0, .9], ['pop', .1, .45]],
    desenha(t, p, pl) {
      camada(.2, () => { raiosG(540, 800, t * .25, 20, '#14602E', '#178A3E'); brilho(540, 760, 620, 'rgba(255,230,120,1)', .45); });
      camada(.55, () => bandeiraBR(80, 400, 300, 210, t));
      camada(1, () => {
        pessoa({ ...VARGAS_CHARUTO, x: 540, y: 1320, s: 1.55, t, expr: 'mal', bracoE: .1 });
        fumaca(540 + 150, 1320 - 760, t, .8);
        const g = ctx.createLinearGradient(0, 1000, 0, 1920); g.addColorStop(0, 'rgba(8,30,14,0)'); g.addColorStop(.3, 'rgba(8,30,14,.75)'); g.addColorStop(1, 'rgba(5,20,10,.95)'); ctx.fillStyle = g; ctx.fillRect(-400, 1000, W + 800, 1300);
      });
    },
    frente(t, p, pl) {
      escalaEm(540, 1260, pulo(t, .02, .35), () => texto('VARGAS', 540, 1260, { size: 210, fonte: 'Anton', cor: LARANJA, contorno: 22 }));
      escalaEm(540, 1100, pulo(t, .08, .35), () => texto('GETÚLIO', 540, 1100, { size: 84, fonte: 'Anton', cor: '#fff', esp: 10, contorno: 12 }));
    },
  },
  { // 3 — aberto: a cidade à noite, todas as janelas acesas; o som sai de cada casa
    de: [3, 0], tarja: ['1937–1945', 'TODA NOITE'], chave: ['NOITE', 'RÁDIO'],
    cam: [[0, -60, -30, 1.0, -.015], ['fim', 50, 0, 1.06, .01]],
    sons: p => [['vento', 0, .3, null, true], ['estatica', p.w(3, 5) - .05, .35, .6]],
    desenha(t, p, pl) {
      camada(.3, () => cidadeNoite(t, 1250));
      camada(.7, () => { for (const [x, y] of [[230, 940], [710, 880]]) { const k = seg(t, pl.w(3, 5) - .2, pl.w(3, 5) + .2); for (let i = 0; i < 3 && k > 0; i++) { const kk = (t * .9 + i / 3) % 1; alfa((1 - kk) * k, () => { P(); ctx.arc(x, y, 60 + kk * 200, Math.PI * 1.1, Math.PI * 1.9); contorno(8, '#FFE9A0'); }); } } });
      camada(1, () => { janelaNoite(540, 1010, 420, 300, t); alfa(.9, () => { P(); ctx.rect(330, 860, 420, 300); encher('rgba(255,214,130,.55)'); }); radioCapela(540, 1150, .55, t, 1, seg(t, pl.w(3, 5) - .1, pl.w(3, 5) + .3)); });
    },
  },
  { // 4 — detalhe: o rádio vira o rosto dele (retrato salta do alto-falante): É DELE
    de: [3, 6], trans: 'zoom', tarja: ['1937–1945', 'O SEU RÁDIO'], chave: ['DELE'], vinheta: .6,
    cam: [[0, 0, 0, 1.0, 0], [pl => pl.w(3, 7), 0, -20, 1.08, 0], ['fim', 0, -20, 1.1, -.02]], impactos: p => [[p.w(3, 7) + .05, .9]],
    sons: p => [['pop', p.w(3, 7) - .03, .6], ['impacto', p.w(3, 7) + .02, .5]],
    desenha(t, p, pl) {
      camada(.3, () => { salaCasa(t, .5); });
      camada(1, () => { mesaRadio(1300); radioCapela(540, 1300, 1.25, t, 1, .8); });
      const k = seg(t, pl.w(3, 7) - .05, pl.w(3, 7) + .3);
      camada(1.1, () => { if (k > 0) escalaEm(540, 760, eBack(k), () => retratoDe(VARGAS, 540, 760, 1.25, t, { fundo: '#F7D117', expr: 'mal' })); });
    },
  },
  { // 5 — muito aberto: o Rio, capital em 1937, a bandeira sobe; ano
    de: [4, 0], trans: 'chicote', tarja: ['1937', 'RIO, A CAPITAL'], chave: ['BRASIL', '1937'],
    cam: [[0, -100, -30, 1.0, -.02], ['fim', 100, 10, 1.05, .015]],
    sons: p => [['vento', 0, .4, null, true], ['bandeira', .1, .5]],
    desenha(t, p, pl) {
      camada(.1, () => { ceuG('#7EB6DE', '#F6E2B4', -300, 1250); sol(860, 380, 70, t); });
      camada(.25, () => { nuvens(t, [[100, 470, 1.1, 20], [760, 330, .9, 16]]); morrosRio(1150, t); });
      camada(.6, () => { mar(1150, t); });
      camada(1, () => escalaEm(470, 900, lerp(.85, 1, eOut(seg(t, 0, .5))), () => bandeiraBR(250, 600, 520, 364, t)));
      camada(1.5, () => bokeh(t, 6, 31, ['#FFFFFF', '#F7D117'], .3, 1250, 1750, 40, 110), 10);
    },
    frente(t, p, pl) { caixaAno('1937', t, pl.w(4, 1) - .05, 420); },
  },
  { // 6 — aberto: a polícia cerca o Congresso
    de: [5, 0], tarja: ['10/11/1937', 'O CONGRESSO'], chave: ['POLÍCIA', 'CONGRESSO'],
    cam: [[0, 0, -60, 1.0, 0], [pl => pl.w(5, 4), 0, -20, 1.05, 0], ['fim', 20, -10, 1.06, .01]],
    sons: p => [['passos', 0, .5], ['tambor', p.w(5, 2), .45], ['multidao', 0, .2, null, true]],
    desenha(t, p, pl) {
      camada(.1, () => ceuG('#9CB4CC', '#E8DCC4', -300, 1200));
      camada(.5, () => { chao(1150, '#B9A58A'); congresso(540, 1150, .78, t); });
      camada(1, () => { for (let i = 0; i < 7; i++) { const x0 = i < 4 ? -150 : 1230, x1 = 150 + i * 130, k = eOut(seg(t, .1 + i * .08, .9 + i * .08)); pessoa({ ...POLICIA_BR, x: lerp(x0, x1, k), y: 1330 + (i % 2) * 30, s: .85, t, fase: i, anda: k < 1 ? 1 : 0, vira: x1 > x0 ? 1 : -1 }); } });
    },
  },
  { // 7 — perto: as portas do Congresso batem; cadeado: FECHADO
    de: [5, 6], trans: 'chicote', tarja: ['10/11/1937', 'ESTADO NOVO'], chave: ['FECHA', 'PORTAS'], vinheta: .6,
    cam: [[0, 0, 20, 1.0, 0], [pl => pl.w(5, 9), 0, 0, 1.08, 0], ['fim', 0, 0, 1.1, -.02]], impactos: p => [[p.w(5, 9) + .1, 1.1]],
    sons: p => [['porta', p.w(5, 9) - .05, .8], ['impacto', p.w(5, 9) + .08, .6], ['carimbo', p.w(5, 9) + .45, .5]],
    desenha(t, p, pl) {
      const kf = eIn(seg(t, pl.w(5, 7), pl.w(5, 9) + .1));
      camada(.4, () => { ctx.fillStyle = '#ECE4D2'; ctx.fillRect(-400, -400, W + 800, H + 800); for (const x of [120, 960]) { P(); rr(x - 70, 200, 140, 1300, 10); fs('#F8F2E6', 6); } chao(1500, '#BDB39C'); });
      camada(1, () => { P(); rr(200, 380, 680, 1120, 10); fs('#2A1C14', 8); brilho(540, 900, 400, 'rgba(255,220,150,1)', .3 * (1 - kf));
        for (const l of [-1, 1]) { const w = 340 * kf; P(); ctx.rect(l < 0 ? 200 : 880 - w, 380, w, 1120); fs('#7A4A2A', 6); if (kf > .05) { P(); rr(l < 0 ? 200 + w - 60 : 880 - w + 20, 900, 40, 120, 10); fs(OURO, 4); } }
        pessoa({ ...VARGAS, x: 540, y: 1500, s: 1.0, t, expr: 'mal', bracoD: 1.2, vira: -1 }); alfa(kf, () => { P(); ctx.rect(200, 380, 680, 1120); encher('rgba(0,0,0,0)'); });
        if (kf > .98) { for (const l of [-1, 1]) { P(); ctx.rect(l < 0 ? 200 : 540, 380, 340, 1120); fs('#7A4A2A', 6); } cadeado(540, 980, 1.6, seg(t, pl.w(5, 9) + .35, pl.w(5, 9) + .6)); } });
    },
    frente(t, p, pl) { carimbo('FECHADO', 540, 640, t, pl.w(5, 9) + .45, { size: 140, rot: -.07 }); },
  },
  { // 8 — médio: as bandeiras dos estados enfileiradas (cores genéricas)
    de: [6, 0], tarja: ['27/11/1937', 'BANDEIRAS DOS ESTADOS'], chave: ['BANDEIRAS', 'ESTADOS'],
    cam: [[0, -80, 0, 1.0, .01], ['fim', 80, -10, 1.06, -.01]],
    sons: p => [['vento', 0, .45, null, true], ['bandeira', p.w(6, 3) - .05, .55]],
    desenha(t, p, pl) {
      camada(.1, () => ceuG('#86BCE2', '#F4E4BC', -300, 1300));
      camada(.5, () => { chao(1250, '#B9A58A'); multidao(1280, .45, t, 8, 9, false); }, 3);
      camada(1, () => { for (let i = 0; i < 6; i++) { const k = pulo(t, pl.w(6, 3) - .25 + i * .07, .35); escalaEm(110 + i * 172, 1250, k, () => bandeiraEstado(i, 110 + i * 172, 640 + (i % 2) * 70, 150, 100, t + i)); } });
    },
  },
  { // 9 — perto: a fogueira come as bandeiras; a do Brasil fica no alto
    de: [6, 6], trans: 'flashQuente', tarja: ['27/11/1937', 'A FOGUEIRA'], chave: ['FOGUEIRA'], vinheta: .6,
    cam: [[0, 0, 30, 1.02, 0], [pl => pl.w(6, 8), 0, 0, 1.08, 0], ['fim', 0, -10, 1.1, .02]], impactos: p => [[p.w(6, 8), .9]],
    sons: p => [['fogueira', 0, .5, null, true], ['fogo', p.w(6, 8) - .05, .7]],
    desenha(t, p, pl) {
      const kf = seg(t, 0, pl.w(6, 8) + .2);
      camada(.15, () => { ceuNoite(t, '#1A0E10', '#5A2A1A', 1400); bandeiraBR(330, 300, 380, 266, t); });
      camada(.6, () => { chao(1350, '#3A2A22'); cabecas(1420, 9, 5, .7, t); }, 3);
      camada(1, () => { fogueira(540, 1300, 1.2, t, .5 + .5 * kf); for (let i = 0; i < 4; i++) { const a = -.6 + i * .4; ctx.save(); ctx.translate(540 + (i - 1.5) * 90, 1200 - i % 2 * 40); ctx.rotate(a); alfa(1 - kf * .6, () => bandeiraEstado(i + 2, -70, -50, 140, 92, t + i, false)); ctx.restore(); } faiscas(540, 1100, t, 20, 7, .9); });
      lavada('#FF7A2A', .12);
    },
  },
  { // 10 — muito aberto: 1938, torres de rádio acendem pelo país
    de: [7, 0], trans: 'chicote', tarja: ['01/1938', 'TODA RÁDIO'], chave: ['1938', 'RÁDIO', 'PAÍS'],
    cam: [[0, -60, -40, 1.0, 0], ['fim', 60, 0, 1.06, .01]],
    sons: p => [['estatica', p.w(7, 2), .4, .8], ['pop', p.w(7, 3), .4], ['pop', p.w(7, 5), .4]],
    desenha(t, p, pl) {
      camada(.1, () => ceuNoite(t, '#0B1430', '#3A4A78', 1300));
      camada(.4, () => { morrosRio(1200, t, '#2A3A44'); chao(1200, '#1E2A30'); });
      camada(1, () => { [[180, 1250, .7], [430, 1180, .5], [640, 1230, .65], [880, 1170, .5], [990, 1270, .75]].forEach(([x, y, s], i) => torreRadio(x, y, s, t, seg(t, pl.w(7, 2) + i * .2, pl.w(7, 2) + i * .2 + .1))); });
    },
    frente(t, p, pl) { caixaAno('1938', t, pl.w(7, 1) - .05, 420); },
  },
  { // 11 — médio: o estúdio; locutor no microfone; OBRIGATÓRIO
    de: [7, 6], tarja: ['1938', 'NO AR, EM TODAS'], chave: ['OBRIGADA', 'MESMO'],
    cam: [[0, 40, 0, 1.0, 0], [pl => pl.w(7, 7) + .1, 0, -10, 1.06, 0], ['fim', -20, -10, 1.07, -.01]], impactos: p => [[p.w(7, 7), .7]],
    sons: p => [['carimbo', p.w(7, 7) - .03, .7], ['discurso', p.w(7, 9), .35, 1.4]],
    desenha(t, p, pl) {
      camada(.3, () => { paredeTabuas('#8A9AA8', -400, 1300, 90); pisoMadeira('#5A4030', 1300); P(); rr(640, 420, 300, 120, 16); fs('#B8202C', 6); texto('NO AR', 790, 482, { size: 70, fonte: 'Anton', cor: Math.sin(t * 6) > -.4 ? '#fff' : '#FFB0A0', sombra: false }); });
      camada(1, () => { pessoa({ cabelo: 'tras', corCabelo: '#2A2622', pele: PELE_BR[3], roupa: { tipo: 'terno', cor: '#2E3442', calca: '#262A36', gravata: '#7A2A2A' }, x: 420, y: 1380, s: 1.15, t, expr: 'sorriso', bracoD: .6, bracoE: .4 }); microfone(640, 760, 1.3); });
    },
    frente(t, p, pl) { carimbo('OBRIGATÓRIO', 540, 1120, t, pl.w(7, 7), { size: 110, rot: -.06 }); },
  },
  { // 12 — detalhe: a placa do programa: A HORA DO BRASIL
    de: [7, 13], trans: 'zoom', tarja: ['1938', 'O PROGRAMA DO GOVERNO'], chave: ['HORA', 'BRASIL'], vinheta: .6,
    cam: [[0, 0, 20, 1.0, -.02], ['fim', 0, -10, 1.08, .01]],
    sons: p => [['pop', p.w(7, 14) - .05, .6], ['tambor', p.w(7, 14), .4]],
    desenha(t, p, pl) {
      camada(.15, () => { raiosG(540, 820, t * .2, 18, '#14602E', '#178A3E'); brilho(540, 820, 700, 'rgba(255,230,120,1)', .4); });
      camada(1, () => { radioCapela(540, 1330, .9, t, 1, 1); });
    },
    frente(t, p, pl) { const k = pulo(t, pl.w(7, 14) - .1, .4); escalaEm(540, 560, k, () => placaN(540, 560, 860, [['A HORA', 110, true, '#fff'], ['DO BRASIL', 110, true, '#F7D117']])); },
  },
  { // 13 — médio: você em casa liga o rádio pra ouvir samba (notas sobem)
    de: [8, 0], tarja: ['1938', 'VOCÊ, EM CASA'], chave: ['SAMBA'],
    cam: [[0, -40, 10, 1.0, 0], ['fim', 30, -10, 1.06, .01]],
    sons: p => [['liga_radio', p.w(8, 1) - .05, .6], ['samba', p.w(8, 3), .55, p.w(8, 7) - p.w(8, 3) + .1]],
    desenha(t, p, pl) {
      const ks = seg(t, pl.w(8, 3), pl.w(8, 3) + .3);
      camada(.3, () => { salaCasa(t, 1); janelaNoite(820, 640, 260, 220, t); });
      camada(1, () => { mesaRadio(1180); radioCapela(720, 1180, .62, t, ks > 0 ? 1 : 0, 0); notasMusica(720, 900, t, ks, 3); pessoa({ ...VOCE_BR, x: 330, y: 1460, s: 1.15, t, expr: ks > .5 ? 'alegre' : 'sorriso', bracoD: tt => ks > .5 ? 2.2 + Math.sin(tt * 8) * .3 : 1.3, bracoE: tt => ks > .5 ? 2.4 + Math.sin(tt * 8 + 1) * .3 : .3, olhar: [.6, 0] }); });
    },
  },
  { // 14 — perto: entra o discurso; o samba some; você murcha
    de: [8, 7], trans: 'chicote', tarja: ['1938', 'O DISCURSO'], chave: ['DISCURSO', 'GOVERNO'], vinheta: .5,
    cam: [[0, 20, 0, 1.02, 0], [pl => pl.w(8, 9), 0, -10, 1.08, 0], ['fim', 0, -10, 1.1, -.02]], impactos: p => [[p.w(8, 9), .6]],
    sons: p => [['estatica', 0, .4, .3], ['discurso', .05, .5, null]],
    desenha(t, p, pl) {
      camada(.3, () => { salaCasa(t, .8); });
      camada(1, () => { pessoa({ ...VOCE_BR, x: 300, y: 1750, s: 1.7, t, expr: 'triste', bracoD: .3, bracoE: .2, olhar: [.6, -.2] }); radioCapela(800, 1350, .7, t, 1, 1); });
      camada(1.1, () => balaoDiscurso(680, 640, 1, seg(t, pl.w(8, 8), pl.w(8, 8) + .3), [760, 900]));
    },
  },
  { // 15 — detalhe: a mão gira o botão; o ponteiro do dial corre
    de: [9, 0], tarja: ['1938', 'TROCA DE ESTAÇÃO'], chave: ['TROCA', 'ESTAÇÃO'],
    cam: [[0, 0, 0, 1.0, .02], ['fim', 0, -10, 1.08, -.02]],
    sons: p => [['sintonia', p.w(9, 1) - .05, .6]],
    desenha(t, p, pl) {
      const k = eInOut(seg(t, pl.w(9, 1), pl.w(9, 3) + .3));
      camada(.3, () => cheio('#5A3420'));
      camada(1, () => { dialGrande(540, 700, 1.05, .15 + .7 * k, t); botaoGira(540, 1130, 1.3, k * Math.PI * 2.5); });
    },
  },
  { // 16 — aberto: três rádios lado a lado, o mesmo balão nos três: MESMO DISCURSO
    de: [9, 4], trans: 'chicoteV', tarja: ['1938', 'TODAS AS ESTAÇÕES'], chave: ['MESMO', 'DISCURSO'], vinheta: .5,
    cam: [[0, 0, -30, 1.0, 0], ['fim', 0, 10, 1.06, 0]], impactos: p => [[p.w(9, 5), .5]],
    sons: p => [['discurso', 0, .45], ['pop', p.w(9, 4), .4], ['pop', p.w(9, 4) + .15, .4], ['pop', p.w(9, 4) + .3, .4]],
    desenha(t, p, pl) {
      camada(.2, () => { raiosG(540, 900, t * .1, 16, '#3A2A22', '#4A362A'); });
      camada(1, () => { [200, 540, 880].forEach((x, i) => { radioCapela(x, 1250, .55, t + i, 1, .6); balaoDiscurso(x, 760, .5, seg(t, pl.w(9, 4) + i * .15, pl.w(9, 4) + i * .15 + .3), [x, 950]); }); });
    },
  },
  { // 17 — médio: o bar; o povo ri do programa
    de: [10, 0], tarja: ['1938', 'O POVO'], chave: ['APELIDOU'],
    cam: [[0, -50, 0, 1.0, 0], ['fim', 40, -10, 1.06, .01]],
    sons: p => [['cochicho', 0, .4, null, true], ['multidao', p.w(10, 2), .35, 1.2], ['discurso', 0, .2]],
    desenha(t, p, pl) {
      camada(.3, () => { paredeTijolo(1250, '#B07A5A'); pisoMadeira('#6A4428', 1250); P(); rr(380, 500, 320, 80, 10); fs('#3A2418', 5); texto('BAR', 540, 542, { size: 60, fonte: 'Anton', cor: OURO, sombra: false }); });
      camada(.7, () => { radioCapela(540, 860, .42, t, 1, .5); P(); rr(-100, 860, 1280, 50, 8); fs('#6A4028', 6); });
      camada(1, () => { [[170, 1], [400, 3], [680, 0], [910, 4]].forEach(([x, i], j) => pessoa({ ...POVO_BR[i], x, y: 1420, s: 1.0, t, fase: j, expr: t > pl.w(10, 2) ? 'alegre' : 'sorriso', vira: x > 540 ? -1 : 1, bracoD: tt => t > pl.w(10, 2) ? 1.6 + Math.sin(tt * 9 + j) * .3 : .3 })); });
    },
  },
  { // 18 — perto: o rádio sozinho na mesa vazia: FALA SOZINHO
    de: [10, 6], trans: 'zoom', tarja: ['1938', 'O APELIDO'], chave: ['FALA', 'SOZINHO'], vinheta: .7,
    cam: [[0, 0, 0, 1.0, 0], ['fim', 0, -20, 1.1, .02]],
    sons: p => [['discurso', 0, .35], ['vento', 0, .25, null, true], ['pop', .2, .5]],
    desenha(t, p, pl) {
      camada(.3, () => { paredeTijolo(1250, '#6A4A3A'); pisoMadeira('#4A3020', 1250); lavada('#0B1028', .35); });
      camada(1, () => { holofote(540, -50, 0, 1500, 360, .2); mesaRadio(1230); radioCapela(540, 1230, .85, t, 1, 1); for (const x of [180, 900]) cadeiraVazia(x, 1350, .8); });
    },
    frente(t, p, pl) { faixaTitulo('"FALA SOZINHO"', 540, 520, seg(t, .1, .4), '#D8342A'); },
  },
  { // 19 — aberto: 1939, nasce o DIP (a placa bate na fachada)
    de: [11, 0], tarja: ['12/1939', 'NASCE O DIP'], chave: ['DIP', '1939'],
    cam: [[0, 0, -40, 1.0, 0], [pl => pl.w(11, 4), 0, -20, 1.05, 0], ['fim', 0, -10, 1.06, .01]], impactos: p => [[p.w(11, 4), .8]],
    sons: p => [['vila', 0, .35, null, true], ['impacto', p.w(11, 4) - .02, .6], ['carimbo', p.w(11, 4), .5]],
    desenha(t, p, pl) {
      camada(.1, () => ceuG('#9CB4CC', '#F4E4BC', -300, 1200));
      camada(.6, () => { chao(1250, '#A8A090'); });
      camada(1, () => predioDIP(540, 1260, .95, seg(t, pl.w(11, 4) - .15, pl.w(11, 4) + .25), t));
    },
    frente(t, p, pl) { caixaAno('1939', t, pl.w(11, 1) - .05, 420); },
  },
  { // 20 — médio: parede de cartazes; o retrato dele se multiplica (imprensa e propaganda)
    de: [11, 5], trans: 'chicote', tarja: ['1939–1945', 'IMPRENSA E PROPAGANDA'], chave: ['IMPRENSA', 'PROPAGANDA'],
    cam: [[0, -60, 0, 1.0, -.01], ['fim', 60, -10, 1.07, .01]],
    sons: p => [['papel', p.w(11, 8) - .05, .5], ['pop', p.w(11, 11) - .05, .45], ['pop', p.w(11, 11) + .15, .45], ['pop', p.w(11, 11) + .3, .45]],
    desenha(t, p, pl) {
      camada(.3, () => { paredeTijolo(1300, '#9A7A64'); chao(1300, '#7A6A5A'); });
      camada(1, () => { [[220, 700], [540, 640], [860, 700], [380, 1050], [700, 1050]].forEach(([x, y], i) => cartazRetrato(x, y, .78, t, seg(t, pl.w(11, 11) - .1 + i * .12, pl.w(11, 11) + .2 + i * .12)));
        jornalBR(540, 900, .62, -.05, 'JORNAL DO DIA', 'NOTÍCIA OFICIAL', 0, t) ; });
    },
  },
  { // 21 — médio: você na mesa do café esperando o jornal
    de: [12, 0], tarja: ['1939–1945', 'O JORNAL'], chave: ['JORNAL'],
    cam: [[0, 30, 0, 1.0, 0], ['fim', -20, -10, 1.05, 0]],
    sons: p => [['vila', 0, .3, null, true], ['relogio', 0, .25, null]],
    desenha(t, p, pl) {
      camada(.3, () => { salaCasa(t, 1); janelaNoite(800, 620, 280, 240, t); });
      camada(1, () => { pessoa({ ...VOCE_BR, x: 380, y: 1460, s: 1.15, t, expr: 'sorriso', bracoD: 1.0, bracoE: .4, olhar: [.5, .2] }); mesaRadio(1200); P(); ell(700, 1190, 60, 18); fs('#F4F0E4', 4); P(); rr(670, 1120, 60, 70, 10); fs('#F4F0E4', 4); fumaca(700, 1110, t, .5, '#E8E8E8', .4); });
      camada(1.2, () => { const k = eOut(seg(t, pl.w(12, 5) - .2, pl.w(12, 5) + .2)); if (k > 0) jornalBR(lerp(1400, 900, k), 1000, .5, .3 - .2 * k, 'JORNAL DO DIA', 'EDIÇÃO DE HOJE', 0, t); });
    },
  },
  { // 22 — perto: o censor lê antes, risca de preto e corta com a tesoura
    de: [12, 6], trans: 'chicote', tarja: ['1939–1945', 'O CENSOR'], chave: ['CENSOR', 'PRIMEIRO'], vinheta: .6,
    cam: [[0, 0, 10, 1.02, 0], ['fim', 0, -10, 1.1, .01]], impactos: p => [[p.w(12, 9), .5]],
    sons: p => [['papel', 0, .45], ['tesoura', p.w(12, 8), .6], ['carimbo', p.w(12, 9), .55]],
    desenha(t, p, pl) {
      camada(.3, () => { paredeTabuas('#5A6470', -400, 1400, 90); lampada(540, 300, t, 1); });
      camada(1, () => { pessoa({ ...CENSOR, x: 540, y: 1700, s: 1.6, t, semPernas: true, bracoD: .8, bracoE: .8 }); jornalBR(540, 1180, .75, 0, 'JORNAL DO DIA', 'EDIÇÃO DE HOJE', seg(t, pl.w(12, 8) - .1, pl.w(12, 9) + .3), t); tesoura(860, 1050, .9, t); });
    },
    frente(t, p, pl) { carimbo('CENSURADO', 540, 560, t, pl.w(12, 9), { size: 120, rot: -.08 }); },
  },
  { // 23 — aberto, fundo laranja: música, filme, teatro saltam um a um
    de: [13, 0], tarja: ['1939–1945', 'TUDO PASSA PELO DIP'], chave: ['MÚSICA', 'FILME', 'TEATRO'],
    cam: [[0, 0, 0, 1.0, 0], ['fim', 0, -20, 1.06, 0]], impactos: p => [[p.w(13, 0), .3], [p.w(13, 1), .3], [p.w(13, 2), .3]],
    sons: p => [['pop', p.w(13, 0) - .03, .55], ['pop', p.w(13, 1) - .03, .55], ['pop', p.w(13, 2) - .03, .55]],
    desenha(t, p, pl) {
      camada(.15, () => { raiosG(540, 900, t * .15, 18, '#C8481E', '#D85A2A'); });
      camada(1, () => { escalaEm(230, 820, pulo(t, pl.w(13, 0) - .05, .35), () => disco(230, 820, .9, t)); escalaEm(540, 1080, pulo(t, pl.w(13, 1) - .05, .35), () => roloFilme(520, 1080, .9, t)); escalaEm(850, 820, pulo(t, pl.w(13, 2) - .05, .35), () => mascaras(850, 820, .9)); });
    },
    frente(t, p, pl) { [['MÚSICA', 230, 0], ['FILME', 540, 1], ['TEATRO', 850, 2]].forEach(([s, x, i]) => escalaEm(x, i === 1 ? 1310 : 1050, pulo(t, pl.w(13, i), .3), () => texto(s, x, i === 1 ? 1310 : 1050, { size: 64, fonte: 'Anton', cor: '#fff', contorno: 12 }))); },
  },
  { // 24 — detalhe, de cima: a mesa do censor; o carimbo bate
    de: [13, 3], trans: 'chicoteV', tarja: ['1939–1945', 'A MESA DELE'], chave: ['MESA', 'DELE'],
    cam: [[0, 0, 0, 1.02, .03], ['fim', 0, 0, 1.08, -.01]], impactos: p => [[p.w(13, 6) + .1, .8]],
    sons: p => [['papel', 0, .4], ['carimbo', p.w(13, 6) + .05, .75]],
    desenha(t, p, pl) {
      const kc = seg(t, pl.w(13, 6) - .15, pl.w(13, 6) + .1), bate = kc >= 1;
      camada(.6, () => { mesaCima('#7A5034'); disco(200, 560, .6, 0); mascaras(870, 600, .6); roloFilme(220, 1280, .6, 0); });
      camada(1, () => { jornalBR(560, 960, .8, .05, 'JORNAL DO DIA', 'EDIÇÃO DE HOJE', 0, 0); if (bate) carimbo('CENSURADO', 560, 900, t, pl.w(13, 6) + .1, { size: 100, rot: -.1 }); maoCarimbo(640, lerp(500, 820, eIn(kc)) - (bate ? eOut(seg(t, pl.w(13, 6) + .3, pl.w(13, 6) + .6)) * 300 : 0), kc, PELE_BR[3], '#5A5E66'); });
    },
  },
  { // 25 — aberto: 1940, a polícia entra na sede de O Estado de S. Paulo
    de: [14, 0], tarja: ['03/1940', 'SÃO PAULO'], chave: ['1940', 'POLÍCIA', 'TOMA'],
    cam: [[0, 0, -50, 1.0, 0], ['fim', 0, -20, 1.06, .01]],
    sons: p => [['sirene', 0, .3, 1.6], ['passos', p.w(14, 3), .5], ['porta', p.w(14, 4) + .2, .5]],
    desenha(t, p, pl) {
      camada(.1, () => ceuG('#9CB4CC', '#E8DCC4', -300, 1200));
      camada(.6, () => { chao(1260, '#8A8278'); predioJornal(540, 1260, .95, t, seg(t, pl.w(14, 4), pl.w(14, 4) + .2)); });
      camada(1, () => { for (let i = 0; i < 4; i++) { const k = eInOut(seg(t, pl.w(14, 2) + i * .12, pl.w(14, 4) + .5 + i * .12)); pessoa({ ...POLICIA_BR, x: lerp(-100 - i * 120, 540 + (i - 1.5) * 50, k), y: lerp(1420, 1270, k), s: lerp(1.0, .6, k), t, fase: i, anda: k < 1 ? 1 : 0 }); } });
    },
    frente(t, p, pl) { caixaAno('1940', t, pl.w(14, 1) - .05, 420); },
  },
  { // 26 — perto: o jornal na mão do policial; o nome no alto
    de: [14, 6], trans: 'zoom', tarja: ['03/1940', 'O JORNAL TOMADO'], chave: ['ESTADO', 'PAULO'], vinheta: .5,
    cam: [[0, 0, 0, 1.0, -.02], ['fim', 0, -20, 1.08, .01]],
    sons: p => [['jornal', 0, .6], ['vupt', p.w(14, 11), .3]],
    desenha(t, p, pl) {
      camada(.2, () => { raiosG(540, 900, t * .1, 16, '#2E3A5A', '#3E4C6C'); });
      camada(1, () => { pessoa({ ...POLICIA_BR, x: 540, y: 1900, s: 1.5, t, semPernas: true, bracoD: 2.85, bracoE: 2.85 }); jornalBR(540, 830, .75, Math.sin(t * 2) * .03, 'O ESTADO DE S. PAULO', '', 0, t); });
    },
  },
  { // 27 — médio: o policial mostra as "armas" que diz ter achado
    de: [14, 12], tarja: ['03/1940', 'A ACUSAÇÃO'], chave: ['ARMAS'],
    cam: [[0, -30, 0, 1.0, 0], [pl => pl.w(14, 15), 0, -10, 1.06, 0], ['fim', 10, -10, 1.07, .01]], impactos: p => [[p.w(14, 15), .7]],
    sons: p => [['gaveta', p.w(14, 14) - .1, .5], ['impacto', p.w(14, 15), .5]],
    desenha(t, p, pl) {
      const ka = pulo(t, pl.w(14, 15) - .1, .35);
      camada(.3, () => { paredeTabuas('#8A7A64', -400, 1300, 90); pisoMadeira('#5A4030', 1300); for (const x of [220, 860]) maquina(x, 1220, .45, t, 0); });
      camada(1, () => { pessoa({ ...POLICIA_BR, x: 380, y: 1440, s: 1.2, t, expr: 'mal', bracoD: 2.6, bracoE: .3 }); if (ka > 0) escalaEm(600, 620, ka, () => fuzil(600, 620, 1.1, -.15)); });
      camada(1.1, () => { interrogacao(860, 760, t, pl.w(14, 16), 1); });
    },
    frente(t, p, pl) { faixaTitulo('"ACHAMOS ARMAS"', 540, 1160, seg(t, pl.w(14, 14) - .1, pl.w(14, 14) + .2), '#4A4A52'); },
  },
  { // 28 — perto: o calendário corre até 1945; o jornal volta pros donos
    de: [15, 0], trans: 'chicote', tarja: ['1940–1945', 'O JORNAL VOLTA'], chave: ['VOLTA', 'DONOS', '1945'],
    cam: [[0, 0, 20, 1.02, 0], ['fim', 0, -10, 1.08, 0]],
    sons: p => [['relogio', 0, .4, 1.4], ['papel', p.w(15, 3), .5], ['pop', p.w(15, 7), .55]],
    desenha(t, p, pl) {
      const ka = seg(t, .1, pl.w(15, 7)) * 5, ano = Math.min(1945, 1940 + Math.floor(ka)), vir = ka % 1;
      camada(.2, () => { raiosG(540, 900, t * .1, 16, '#3A5A3A', '#467048'); });
      camada(1, () => { calendario(540, 640, 1.1, ano, ano < 1945 ? vir : 0); const kj = eOut(seg(t, pl.w(15, 3) - .1, pl.w(15, 5) + .2)); jornalBR(lerp(-300, 540, kj), 1150, .5, lerp(-.4, .03, kj), 'O ESTADO DE S. PAULO', '', 0, t); });
    },
  },
  { // 29 — médio: na rua, um homem critica o governo; um informante escuta atrás do jornal
    de: [16, 0], tarja: ['1937–1945', 'POLÍCIA POLÍTICA'], chave: ['CRITICA', 'GOVERNO'],
    cam: [[0, -40, 0, 1.0, 0], ['fim', 30, -10, 1.06, .01]],
    sons: p => [['vila', 0, .35, null, true], ['cochicho', .1, .45]],
    desenha(t, p, pl) {
      camada(.3, () => { ceuG('#9CB4CC', '#E8DCC4', -300, 1200); predios(1240, t); chao(1240, '#8A8278'); });
      camada(1, () => { pessoa({ ...POVO_BR[0], x: 330, y: 1420, s: 1.15, t, expr: 'bravo', bracoD: tt => 1.6 + Math.sin(tt * 8) * .4, bracoE: .3 }); balaoFala(380, 640, 380, 170, [360, 760], () => { texto('ESSE', 380, 600, { size: 56, fonte: 'Anton', cor: '#B8202C', sombra: false }); texto('GOVERNO...', 380, 670, { size: 56, fonte: 'Anton', cor: '#B8202C', sombra: false }); });
        pessoa({ ...CENSOR, oculos: false, oculosEscuros: true, roupa: { tipo: 'terno', cor: '#6A5A48', calca: '#4A4038' }, x: 800, y: 1440, s: 1.1, t, vira: -1, bracoD: 1.7, bracoE: 1.7 }); jornalBR(760, 820, .36, .03, 'JORNAL DO DIA', '', 0, t); P(); ell(820, 735, 16, 10); fs('#fff', 3); P(); ell(820 - 6 + Math.sin(t) * 4, 735, 6, 7); encher(ESCURO); });
    },
  },
  { // 30 — perto: as grades descem; PRESO
    de: [16, 4], trans: 'flash', tarja: ['1937–1945', 'PRESO'], chave: ['PRESO', 'POLÍTICA'], vinheta: .65,
    cam: [[0, 0, 10, 1.04, 0], [pl => pl.w(16, 6), 0, 0, 1.1, 0], ['fim', 0, 0, 1.1, -.02]], impactos: p => [[p.w(16, 6) + .2, 1.1]],
    sons: p => [['grade', p.w(16, 6), .8], ['impacto', p.w(16, 6) + .2, .55]],
    desenha(t, p, pl) {
      const kg = eOut(seg(t, pl.w(16, 6) - .1, pl.w(16, 6) + .25));
      camada(.3, () => { paredeTijolo(1500, '#5A4A44'); chao(1500, '#3A3430'); lampada(540, 260, t, .7); });
      camada(1, () => { pessoa({ ...POVO_BR[0], x: 540, y: 1720, s: 1.6, t, semPernas: true, expr: 'assustado', olhar: [0, -1], bracoD: .5, bracoE: .5 }); });
      camada(1.2, () => grades(kg, 260));
    },
    frente(t, p, pl) { carimbo('PRESO', 540, 620, t, pl.w(16, 6) + .2, { size: 160, rot: -.07 }); },
  },
  { // 31 — aberto: a urna trancada, com teia; 8 ANOS SEM ELEIÇÃO
    de: [17, 0], tarja: ['1937–1945', 'SEM ELEIÇÃO'], chave: ['ANOS', 'ELEIÇÃO'], vinheta: .55,
    cam: [[0, 0, -20, 1.0, 0], ['fim', 0, 0, 1.06, 0]], impactos: p => [[p.w(17, 3), .5]],
    sons: p => [['vento', 0, .35, null, true], ['carimbo', p.w(17, 3), .5]],
    desenha(t, p, pl) {
      camada(.3, () => { paredeTabuas('#7A7068', -400, 1300, 90); pisoMadeira('#5A4A3A', 1300); lavada('#0B1028', .3); });
      camada(1, () => { holofote(540, -50, 0, 1500, 360, .22); urna(540, 1080, 1.4); cadeado(540, 900, 1.5, seg(t, pl.w(17, 2), pl.w(17, 3))); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * .3; P(); ctx.moveTo(250, 860); ctx.lineTo(250 + Math.cos(a + 1.6) * 160, 860 + Math.sin(a + 1.6) * 160); ctx.stroke(); } for (let r = 40; r < 160; r += 40) { P(); ctx.arc(250, 860, r, 0, Math.PI / 2); ctx.stroke(); } });
    },
    frente(t, p, pl) { escalaEm(540, 520, pulo(t, pl.w(17, 0) - .05, .35), () => placaN(540, 520, 700, [['8 ANOS', 130, true, '#fff']])); },
  },
  { // 32 — médio: 1945, os generais chegam ao palácio
    de: [17, 4], trans: 'chicote', tarja: ['29/10/1945', 'OS MILITARES'], chave: ['1945', 'MILITARES'],
    cam: [[0, 0, -40, 1.0, 0], ['fim', 20, -10, 1.06, .01]],
    sons: p => [['marcha', 0, .5], ['passos', p.w(17, 6), .5]],
    desenha(t, p, pl) {
      camada(.1, () => ceuG('#8EA4BC', '#E8D4B0', -300, 1200));
      camada(.6, () => { chao(1250, '#B9A58A'); palacio2(540, 1250, .8, t); });
      camada(1, () => { for (let i = 0; i < 3; i++) { const k = eOut(seg(t, pl.w(17, 6) + i * .1, pl.w(17, 7) + .5 + i * .1)); pessoa({ ...MILITAR_BR, x: lerp(1300, 560 + i * 150, k), y: 1400 + i * 10, s: 1.0, t, fase: i, anda: k < 1 ? 1 : 0, vira: -1 }); } });
    },
    frente(t, p, pl) { caixaAno('1945', t, pl.w(17, 5) - .05, 420); },
  },
  { // 33 — perto: Vargas é tirado do poder; a cadeira fica vazia
    de: [17, 8], tarja: ['29/10/1945', 'FORA DO PODER'], chave: ['TIRAM', 'VARGAS', 'PODER'], vinheta: .55,
    cam: [[0, 0, 0, 1.02, 0], [pl => pl.w(17, 12), 0, -10, 1.08, 0], ['fim', 0, -10, 1.1, .02]], impactos: p => [[p.w(17, 12), .8]],
    sons: p => [['vupt', p.w(17, 8), .5], ['impacto', p.w(17, 12), .55]],
    desenha(t, p, pl) {
      const ks = eInOut(seg(t, pl.w(17, 8), pl.w(17, 12) + .1));
      camada(.3, () => { salaPalacio(); bandeiraBR(420, 350, 240, 168, t); });
      camada(1, () => { tronoSimples(540, 1350, 1.1); pessoa({ ...VARGAS, x: lerp(540, 1250, ks), y: 1420, s: 1.15, t, expr: ks > .1 ? 'assustado' : 'mal', anda: ks > 0 && ks < 1 ? 1 : 0, vira: 1 }); pessoa({ ...MILITAR_BR, x: lerp(180, 760, ks), y: 1440, s: 1.15, t, anda: ks > 0 && ks < 1 ? 1 : 0, bracoD: 1.4 }); });
    },
    frente(t, p, pl) { faixaTitulo('FORA DO PODER', 540, 520, seg(t, pl.w(17, 12) - .1, pl.w(17, 12) + .2)); },
  },
  { // 34 — detalhe: o rádio velho continua ligado: o programa ficou
    de: [18, 0], trans: 'zoom', tarja: ['1945 →', 'O PROGRAMA FICOU'], chave: ['FICOU'], vinheta: .6,
    cam: [[0, 0, 10, 1.0, 0], ['fim', 0, -20, 1.1, 0]],
    sons: p => [['discurso', 0, .3], ['estatica', p.w(18, 3), .3, .5]],
    desenha(t, p, pl) {
      camada(.3, () => { salaCasa(t, .4); });
      camada(1, () => { mesaRadio(1280); radioCapela(540, 1280, 1.15, t, 1, 1); });
    },
  },
  { // 35 — perto: hoje, o rádio do carro: A VOZ DO BRASIL
    de: [18, 4], trans: 'chicote', tarja: ['HOJE', 'A VOZ DO BRASIL'], chave: ['HOJE', 'VOZ', 'BRASIL'],
    cam: [[0, 0, 0, 1.0, -.02], ['fim', 0, -10, 1.08, .01]],
    sons: p => [['motor', 0, .3, null, true], ['pop', p.w(18, 7) - .05, .55]],
    desenha(t, p, pl) {
      camada(.2, () => { cidadeNoite(t, 900); });
      camada(1, () => { P(); ctx.moveTo(-300, 900); ctx.quadraticCurveTo(540, 760, 1380, 900); ctx.lineTo(1380, 2200); ctx.lineTo(-300, 2200); ctx.closePath(); fs('#2A2A30', 8); P(); ell(250, 1250, 230, 230); contorno(36, '#1A1A1E'); radioCarro(600, 1000, .9, t, seg(t, pl.w(18, 7) - .1, 99) > 0 ? 'A VOZ DO BRASIL' : '...'); });
    },
  },
  { // 36 — aberto: torres de rádio de hoje pelo país, todas tocando
    de: [18, 11], tarja: ['HOJE', 'TODAS AS RÁDIOS'], chave: ['RÁDIOS', 'OBRIGADAS'],
    cam: [[0, -60, -30, 1.0, 0], ['fim', 60, 0, 1.06, .01]],
    sons: p => [['estatica', 0, .3, .6], ['discurso', .1, .3]],
    desenha(t, p, pl) {
      camada(.1, () => ceuG('#E89A5A', '#F6D8A0', -300, 1250));
      camada(.4, () => { predios(1200, t); chao(1200, '#6A6460'); });
      camada(1, () => { [[160, 1320, .8], [420, 1240, .6], [680, 1300, .75], [940, 1230, .6]].forEach(([x, y, s], i) => torreRadio(x, y, s, t + i, 1)); });
    },
    frente(t, p, pl) { carimbo('OBRIGATÓRIO', 540, 560, t, pl.w(18, 16), { size: 110, rot: -.06 }); },
  },
  { // 37 — perto: você no meio disso, Vargas atrás: VOCÊ SOBREVIVERIA?
    de: [19, 0], trans: 'flash', tarja: ['1937–1945', 'E VOCÊ?'], chave: ['SOBREVIVERIA'], vinheta: .6,
    cam: [[0, 0, 20, 1.04, 0], ['fim', 0, -10, 1.1, 0]], impactos: p => [[p.w(19, 1), .5]],
    sons: p => [['tambor', p.w(19, 1), .5], ['pop', p.w(19, 1) + .3, .4]],
    desenha(t, p, pl) {
      camada(.15, () => { raiosG(540, 800, t * .2, 18, '#14602E', '#178A3E'); });
      camada(.5, () => retratoDe(VARGAS, 540, 640, 1.6, t, { fundo: '#F7D117', expr: 'mal' }), 3);
      camada(1, () => { pessoa({ ...VOCE_BR, x: 540, y: 1780, s: 1.7, t, semPernas: true, expr: 'assustado', olhar: [0, 0], bracoD: .3, bracoE: .3 }); });
      camada(1.1, () => interrogacao(870, 900, t, pl.w(19, 1) + .2, 1));
    },
  },
  { // 38 — CTA: SEGUE PRA VER O PRÓXIMO, seta e botão de seguir até o último quadro (dentro da área segura)
    de: [20, 0], fimFixo: TEMPOS.duracao, trans: 'chicote', tarja: ['', 'PRÓXIMO VÍDEO'], tarjaSemNome: true, chave: ['SEGUE', 'PRÓXIMO'], vinheta: .55,
    cam: [[0, 0, 20, 1.04, -.02], ['fim', 0, -10, 1.0, .01]],
    sons: p => [['pop', .15, .5], ['pop', .45, .45]],
    desenha(t, p, pl) {
      camada(.15, () => { raiosG(540, 820, t * .15, 18, '#86170F', '#9E2216'); brilho(540, 820, 720, 'rgba(255,120,60,1)', .35); });
      camada(.6, () => escalaEm(540, 800, .7, () => carrossel(t + 4, 0, 800, 380)), 7);
      camada(1, () => escalaEm(540, 800, .75 * pulo(t, .05, .4), () => cartaMisterio(540, 800, t)));
    },
    frente(t, p, pl) {
      escalaEm(540, 450, pulo(t, .1, .35), () => placaN(540, 450, 860, [['SEGUE PRA VER', 76, true, '#fff'], ['O PRÓXIMO', 76, true, OURO]]));
      setaBaixo(540, 1020, .8, t, seg(t, .3, .5));
      botaoSeguir(540, 1160, .9, seg(t, .35, .7), t);
    },
  },
);
