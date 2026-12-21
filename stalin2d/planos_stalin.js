'use strict';
// Stálin (URSS, 1937) em 2D — vilaoxheroi, posta 22/12. Voz aprovada r8 + cauda do CTA (não regravada).
// Câmera: [tempo, x, y, zoom, giro]; camada(profundidade, desenho, desfoque). Corte na palavra-chave (de: [frase, palavra]).
const PLANOS = [];

// legenda: grafia certa e números em algarismos (cada pedaço começa na palavra falada)
const LEGENDA_TEXTO = {
  1: 'Um ditador | vai mandar | na sua vida.',
  2: 'Stálin.',
  3: 'União Soviética, | 1937.',
  4: 'Você divide | um apartamento | com outras | três famílias.',
  5: 'E em cada cômodo | está o retrato dele.',
  6: 'Todo mundo | sabe a regra.',
  7: 'Nunca seja | o primeiro | a parar de aplaudir.',
  8: 'Hoje à noite, | a fábrica | faz uma reunião | em sua homenagem.',
  9: 'Alguém diz | o nome dele.',
  10: 'O salão inteiro | se levanta | e aplaude.',
  11: 'Um minuto, | cinco minutos, | dez.',
  12: 'Suas mãos | estão ardendo.',
  13: 'Ninguém ousa parar.',
  14: 'Então, | o diretor | se senta.',
  15: 'Todos se sentam | com ele.',
  16: 'Naquela noite, | um carro preto | vem buscar | o diretor.',
  17: 'No dia seguinte, | o rosto dele | é recortado | de todas as fotos.',
  18: 'Ninguém pergunta | para onde ele foi.',
  19: 'No jantar, | seu vizinho sussurra | uma piada | sobre Stálin.',
  20: 'Você ri.',
  21: 'Só uma vez.',
  22: 'A cozinha | fica em silêncio.',
  23: 'Naquela noite, | você dorme vestido.',
  24: 'Uma mala pronta | perto da porta.',
  25: 'Três da manhã.',
  26: 'Faróis | varrem o teto.',
  27: 'Botas na escada.',
  28: 'Eles passam | pela sua porta | e batem | na do vizinho.',
  29: 'De manhã, | o quarto dele | está vazio.',
  30: 'E você fica acordado, | pensando.',
  31: 'Quem mais ouviu | você rir?',
  32: 'Segue o perfil | pra não perder | o próximo.',
};

// Trava da roleta: quadro 137 (4,567 s). A voz começa "Stálin" em 4,576 s (energia) / 4,58 s (alinhamento).
const TRAVA_T = 137 / 30;
const FIM_VIDEO = 1921 / 30; // 64,033 s: voz (61,03) + cauda do CTA, igual ao aprovado
const ANO = '1937', ANO2 = '1938';
// tampo de mesa com a frente fechada: esconde o quadril de quem está sentado atrás
function tampoMesa(y) { P(); rr(-400, y + 40, W + 800, 1200, 0); fs('#6A4428', 7); for (let x = -400; x < W + 400; x += 150) { ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(x, y + 60, 8, 1200); } P(); rr(-400, y, W + 800, 60, 10); fs('#8A5A34', 7); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-400, y + 8, W + 800, 10); }

PLANOS.push(
  { // 1 — gancho (aberto): roleta de ditadores do século XX, trava no STÁLIN no quadro em que a voz começa o nome
    de: 1, tarja: ['SÉCULO XX', 'SORTEIO'], tarjaSemNome: true, chave: ['DITADOR', 'VIDA'], vinheta: .55,
    cam: [[0, 0, -70, 1.0, -.035], [pl => TRAVA_T, 0, 30, 1.1, 0], ['fim', 0, 40, 1.1, .01]],
    impactos: p => [[TRAVA_T, .8]],
    sons: p => [['st_roleta', 0.02, .65, TRAVA_T - .02], ['impacto', TRAVA_T, .7]],
    desenha(t, p, pl) {
      camada(.15, () => { raiosG(540, 900, t * .12, 18, '#86170F', '#9E2216'); brilho(540, 900, 720, 'rgba(255,120,60,1)', .35); });
      camada(.4, () => { holofote(120, -40, -.5 + Math.sin(t * 1.4) * .25, 1700, 320); holofote(960, -40, .5 - Math.sin(t * 1.4) * .25, 1700, 320); });
      camada(1, () => carrossel(t, TRAVA_T));
      // gancho: nada desfocado na frente
    },
    frente(t, p, pl) {
      escalaEm(540, 430, pulo(t, 0, .4), () => texto('QUEM MANDA', 540, 430, { size: 128, fonte: 'Anton', cor: '#fff', contorno: 16 }));
      escalaEm(540, 570, pulo(t, .12, .4), () => texto('NA SUA VIDA?', 540, 570, { size: 150, fonte: 'Anton', cor: LARANJA, contorno: 18 }));
    },
  },
  { // 2 — perto: revelação, Stálin de túnica com cachimbo; o nome bate
    de: 2, inicio: 5.10, trans: 'flash', semLegenda: true, tarja: ['1924–1953', 'O DITADOR'], vinheta: .55,
    cam: [[0, 0, 40, 1.1, .06], [.45, 0, 0, 1.05, 0], ['fim', -20, -20, 1.03, -.01]], impactos: p => [[0, 1.1]],
    sons: p => [['st_boom', 0, .8]],
    desenha(t, p, pl) {
      camada(.2, () => { raiosG(540, 800, t * .25, 20, '#8E1A12', '#A8261A'); brilho(540, 760, 620, 'rgba(255,210,120,1)', .45); });
      camada(.55, () => bandeiraSU(110, 360, 300, 200, t));
      camada(1, () => {
        pessoa({ ...STALIN, x: 540, y: 1300, s: 1.5, t, expr: 'bravo', semPiscar: true, bracoE: .1, bracoD: .1 });
        const g = ctx.createLinearGradient(0, 1000, 0, 1920); g.addColorStop(0, 'rgba(40,6,4,0)'); g.addColorStop(.3, 'rgba(40,6,4,.75)'); g.addColorStop(1, 'rgba(20,3,2,.95)'); ctx.fillStyle = g; ctx.fillRect(-400, 1000, W + 800, 1300);
      });
    },
    frente(t, p, pl) {
      escalaEm(540, 1260, pulo(t, .02, .35), () => texto('STÁLIN', 540, 1260, { size: 210, fonte: 'Anton', cor: LARANJA, contorno: 22 }));
      escalaEm(540, 1040, pulo(t, .08, .35), () => texto('JOSEF', 540, 1040, { size: 84, fonte: 'Anton', cor: '#fff', esp: 10, contorno: 12 }));
    },
  },
  { // 3 — muito aberto: Moscou à noite, neve sobre o Kremlin; 1937
    de: [3, 0], trans: 'chicote', tarja: [ANO, 'MOSCOU'], chave: ['SOVIÉTICA', '1937'],
    cam: [[0, -110, -40, 1.0, -.02], ['fim', 100, 10, 1.05, .015]], impactos: p => [[wt(p, 3, '1937'), .5]],
    sons: p => [['st_patio_vento', 0, .5, null, true], ['pop', wt(p, 3, '1937') - .05, .5]],
    desenha(t, p, pl) {
      camada(.1, () => ceuG('#0E1630', '#3A4A74', -300, 1300));
      camada(.3, () => { blocos(1250, t, '#5A6070'); });
      camada(.6, () => { kremlin(1300, t); chao(1290, '#DCE2EA'); });
      camada(1, () => neve(t, 70, 9, .9));
      const kf = eOut(seg(t + pl.ini, 8.2, 8.6));
      if (kf > 0) alfa(kf, () => camada(1.5, () => neve(t * 1.4, 18, 31, .8), 9));
    },
    frente(t, p, pl) { faixaTitulo('UNIÃO SOVIÉTICA', 540, 460, seg(t, .05, .35), '#B8202C'); caixaAno('1937', t, wt(pl, 3, '1937') - .05, 1180); },
  },
  { // 4 — médio: você no corredor do apartamento comunal
    de: [4, 0], tarja: [ANO, 'APARTAMENTO COMUNAL'], chave: ['APARTAMENTO'],
    cam: [[0, 40, 20, 1.0, 0], ['fim', -30, -10, 1.07, -.015]],
    sons: p => [['st_cozinha_sala', 0, .4, null, true], ['passos', .1, .4]],
    desenha(t, p, pl) {
      camada(.5, () => corredor(t), 3);
      camada(1, () => pessoa({ ...VOCE_SU, x: 520, y: 1480, s: 1.3, t, expr: 'neutro', olhar: [Math.sin(t * 2) > 0 ? 1 : -1, 0], bracoE: .15, bracoD: .15 }));
      camada(1.5, () => { ctx.fillStyle = '#2A1A10'; ctx.fillRect(-500, -300, 260, H + 600); }, 10);
    },
  },
  { // 5 — aberto: o prédio em corte; quatro cômodos, três famílias e você
    de: PW(4, 'três'), trans: 'zoom', tarja: [ANO, '4 FAMÍLIAS, 1 APARTAMENTO'], chave: ['TRÊS', 'FAMÍLIAS'],
    cam: [[0, 0, -40, 1.0, 0], ['fim', 0, 0, 1.06, .01]],
    sons: p => [['st_cozinha_sala', 0, .35, null, true], ['pop', .2, .4], ['pop', .45, .4], ['pop', .7, .4]],
    desenha(t, p, pl) {
      camada(.15, () => { ceuG('#1A2440', '#4A5A80', -300, 1400); neve(t, 40, 3, .7); });
      camada(1, () => { chao(1340, '#C8CCD4'); predioCorte(t, seg(t, .1, 1.1)); });
    },
    frente(t, p, pl) { faixaTitulo('3 FAMÍLIAS + VOCÊ', 540, 400, seg(t, wt(pl, 4, 'famílias') - .1, wt(pl, 4, 'famílias') + .2), '#4A4E56'); },
  },
  { // 6 — médio: o cômodo do vizinho; a família janta e, em cima, o retrato
    de: [5, 0], trans: 'chicote', tarja: [ANO, 'EM CADA CÔMODO'], chave: ['CÔMODO', 'RETRATO'],
    cam: [[0, 0, 60, 1.0, 0], [pl => wt(pl, 5, 'retrato'), 0, -60, 1.1, 0], ['fim', 0, -70, 1.1, 0]],
    sons: p => [['st_cozinha_sala', 0, .35, null, true]],
    desenha(t, p, pl) {
      camada(.5, () => { comodo(t, { parede: '#A8B8A0', jx: 880, jy: 700 }); retratoParede(470, 560, .9, t); }, 2);
      camada(1, () => { mesaJantar(1250, 80, 900); pessoa({ ...VIZINHO_SU, x: 300, y: 1450, s: .95, t, semPernas: true, expr: 'neutro', olhar: [.6, -.6] }); pessoa({ ...VIZINHA_SU, x: 690, y: 1450, s: .9, t, semPernas: true, expr: 'neutro', fase: 2, olhar: [-.6, -.6] }); pratoSopa(300, 1250, 1); pratoSopa(690, 1250, 1); });
    },
  },
  { // 7 — detalhe: o retrato; os olhos seguem você
    de: PW(5, 'retrato'), tarja: [ANO, 'O RETRATO DELE'], chave: ['RETRATO'], vinheta: .6,
    cam: [[0, 0, 0, 1.0, .02], ['fim', 0, -20, 1.08, -.01]],
    sons: p => [['st_drone', 0, .4, null, true]],
    desenha(t, p, pl) {
      camada(.4, () => paredePapel('#A8B8A0'), 4);
      camada(1, () => retratoParede(540, 760, 2.4, t, { olhar: [Math.sin(t * 2.2) * .9, 0] }));
    },
  },
  { // 8 — detalhe: o cartaz da regra
    de: [6, 0], trans: 'flash', tarja: [ANO, 'A REGRA'], chave: ['REGRA', 'NUNCA', 'APLAUDIR'],
    cam: [[0, 0, 40, 1.0, -.03], ['fim', 0, -20, 1.07, .01]], impactos: p => [[.05, .6]],
    sons: p => [['carimbo', .05, .6], ['papel', p.f(7), .4]],
    desenha(t, p, pl) {
      camada(.3, () => { paredeTabuas('#7A5A40'); lavada('#1A0A06', .25); }, 3);
      camada(1, () => cartazRegra(540, 800, 1.15, t, seg(t, pl.f(7), wt(pl, 7, 'aplaudir') + .3)));
    },
  },
  { // 9 — detalhe: mãos batendo palmas
    de: PW(7, 'aplaudir'), tarja: [ANO, 'NUNCA PARE'], chave: ['APLAUDIR'],
    cam: [[0, 0, 0, 1.04, .03], ['fim', 0, 10, 1.1, -.02]],
    sons: p => [['st_aplausos', 0, .45, p.dur]],
    desenha(t, p, pl) {
      camada(.3, () => raiosG(540, 900, t * .2, 16, '#8E1A12', '#A8261A'));
      camada(1, () => maosPalmas(540, 900, 1.4, t));
    },
  },
  { // 10 — muito aberto: a fábrica à noite, na neve
    de: [8, 0], trans: 'chicote', tarja: [ANO, 'FÁBRICA Nº 7'], chave: ['NOITE', 'FÁBRICA'],
    cam: [[0, -90, -60, 1.0, -.02], ['fim', 60, 0, 1.06, .015]],
    sons: p => [['st_patio_vento', 0, .45, null, true], ['st_motor', .1, .35]],
    desenha(t, p, pl) {
      camada(.1, () => ceuG('#0E1630', '#34446C', -300, 1300));
      camada(.3, () => blocos(1200, t, '#4A5060'));
      camada(.7, () => { chao(1280, '#D8DEE6'); fabrica(540, 1300, .92, t); colunaFumaca(240, 450, t, .8, '#5A5A66'); colunaFumaca(420, 320, t + 1, .8, '#5A5A66'); });
      camada(1, () => { for (const [x, f] of [[180, 0], [880, 2]]) pessoa({ ...POVO_SU[f], x: x + t * 30 * (x < 540 ? 1 : -1), y: 1400, s: .5, t, anda: 1, fase: f, vira: x < 540 ? 1 : -1 }); neve(t, 60, 5, .9); });
    },
  },
  { // 11 — aberto, por trás da plateia: o salão; faixa da homenagem
    de: PW(8, 'reunião'), tarja: [ANO, 'REUNIÃO NA FÁBRICA'], chave: ['REUNIÃO', 'HOMENAGEM'],
    cam: [[0, 0, 40, 1.0, 0], ['fim', 0, -30, 1.06, 0]],
    sons: p => [['st_salao_gente', 0, .45, null, true]],
    desenha(t, p, pl) {
      camada(.5, () => salao(t, { faixa: 'HOMENAGEM AO CAMARADA STÁLIN' }));
      camada(.8, () => cabecas(1250, 8, 17, .7, t));
      camada(1.4, () => cabecas(1520, 6, 23, 1.1, t), 8);
    },
  },
  { // 12 — médio: o orador no púlpito diz o nome
    de: [9, 0], trans: 'zoom', tarja: [ANO, 'O NOME DELE'], chave: ['NOME'],
    cam: [[0, 30, 20, 1.0, 0], [pl => wt(pl, 9, 'nome'), 0, -10, 1.08, 0], ['fim', 0, -10, 1.1, .02]], impactos: p => [[wt(p, 9, 'nome'), .7]],
    sons: p => [['st_salao_eco', 0, .4, null, true], ['impacto', wt(p, 9, 'nome'), .55]],
    desenha(t, p, pl) {
      camada(.4, () => salao(t, { s: 1.2 }), 3);
      camada(1, () => { const tn = wt(pl, 9, 'nome'); pessoa({ ...ORADOR_SU, x: 540, y: 1330, s: 1.05, t, expr: 'bravo', fala: t < pl.dur - .2, bracoD: t > tn ? 2.6 : .4, bracoE: .2 }); pulpito(540, 1420, 360, 300); });
    },
    frente(t, p, pl) { const tn = wt(pl, 9, 'nome'); if (t > tn) escalaEm(540, 450, pulo(t, tn, .3), () => texto('STÁLIN!', 540, 450, { size: 150, fonte: 'Anton', cor: LARANJA, contorno: 18, rot: -.05 })); },
  },
  { // 13 — aberto, de frente: o salão inteiro levanta e aplaude
    de: PW(10, 'levanta'), trans: 'flash', tarja: [ANO, 'TODOS DE PÉ'], chave: ['LEVANTA', 'APLAUDE'],
    cam: [[0, 0, 40, 1.0, -.01], ['fim', 0, -20, 1.07, .01]], impactos: p => [[wt(p, 10, 'aplaude'), .4]],
    sons: p => [['st_salao_gente', 0, .35, null, true], ['madeira', .05, .35], ['st_aplausos', wt(p, 10, 'aplaude'), .7]],
    desenha(t, p, pl) {
      const kl = eOut(seg(t, 0, .5)), ta = wt(pl, 10, 'aplaude');
      camada(.4, () => { cheio('#6A2A22'); retratoParede(540, 520, 1.1, t); }, 4);
      camada(.75, () => plateia(1180, .55, 9, 3, t, { senta: 1 - kl, palmas: t > ta ? 1 : 0, expr: 'sorriso' }));
      camada(1, () => plateia(1420, .8, 6, 7, t, { senta: 1 - kl, palmas: t > ta ? 1 : 0, expr: 'sorriso' }));
    },
  },
  { // 14 — detalhe: o relógio da parede corre; 1, 5, 10 minutos
    de: [11, 0], trans: 'chicote', tarja: [ANO, 'O APLAUSO NÃO PARA'], chave: ['MINUTO', 'CINCO', 'DEZ'],
    cam: [[0, 0, 20, 1.0, -.02], ['fim', 0, -10, 1.08, .02]], impactos: p => [[wt(p, 11, 'cinco'), .4], [wt(p, 11, 'dez'), .6]],
    sons: p => [['st_aplausos', 0, .6, p.dur + .2], ['relogio', 0, .35, null, true], ['pop', wt(p, 11, 'cinco'), .4], ['pop', wt(p, 11, 'dez'), .5]],
    desenha(t, p, pl) {
      camada(.4, () => { cheio('#6A2A22'); for (let x = -900, i = 0; x < W + 900; x += 120, i++) { ctx.fillStyle = i % 2 ? '#7A3028' : '#6A2A22'; ctx.fillRect(x, -900, 60, H + 1800); } }, 3);
      camada(1, () => relogio(540, 760, 260, 8 + seg(t, 0, pl.dur) * 10 / 60 * 12 + t * 2));
    },
    frente(t, p, pl) {
      const a = wt(pl, 11, 'minuto'), b = wt(pl, 11, 'cinco'), c = wt(pl, 11, 'dez');
      placaMin(540, 1150, 1, t < b ? '1 MIN' : t < c ? '5 MIN' : '10 MIN', t < b ? a - .1 : t < c ? b - .05 : c - .05, t);
    },
  },
  { // 15 — perto: você aplaudindo, suando, as mãos ardem
    de: [12, 0], tarja: [ANO, 'SUAS MÃOS'], chave: ['MÃOS', 'ARDENDO'],
    cam: [[0, 0, 30, 1.0, .02], ['fim', 0, -10, 1.08, -.02]], impactos: p => [[wt(p, 12, 'ardendo'), .3]],
    sons: p => [['st_aplausos', 0, .55, p.dur + .2], ['st_coracao', 0, .4]],
    desenha(t, p, pl) {
      const ka = seg(t, wt(pl, 12, 'ardendo') - .1, wt(pl, 12, 'ardendo') + .4);
      camada(.4, () => { cheio('#6A2A22'); plateia(1150, .55, 8, 11, t, { expr: 'sorriso' }); }, 7);
      camada(1, () => { pessoa({ ...VOCE_SU, x: 540, y: 1780, s: 1.85, t, expr: 'triste', semPernas: true, olhar: [0, .6], bracoE: tt => 1.0 + Math.abs(Math.sin(tt * 9)) * .5, bracoD: tt => 1.0 + Math.abs(Math.sin(tt * 9 + .3)) * .5 }); for (const f of [0, 2.5]) gota(540 + 150 * 1.85 * (f ? -1 : 1) * .6, 1780 - 560 * 1.85, t, f); });
      camada(1.3, () => cabecas(1640, 5, 31, 1.4, t), 6);
      lavada('#D8342A', .22 * ka);
    },
  },
  { // 16 — aberto: fileiras aplaudindo; os olhos espiam os lados; ninguém para
    de: [13, 0], trans: 'zoom', tarja: [ANO, 'NINGUÉM PARA'], chave: ['OUSA', 'PARAR'],
    cam: [[0, -40, 20, 1.0, -.01], ['fim', 40, -10, 1.06, .01]],
    sons: p => [['st_aplausos', 0, .55, p.dur + .2]],
    desenha(t, p, pl) {
      camada(.4, () => { cheio('#6A2A22'); retratoParede(540, 480, 1.0, t); }, 4);
      camada(.75, () => plateia(1180, .55, 9, 5, t, { expr: 'triste', suor: true, olhar: (i, f) => [Math.sin(t * 3 + f) > 0 ? 1 : -1, 0] }));
      camada(1, () => plateia(1420, .8, 6, 9, t, { expr: 'triste', suor: true, olhar: (i, f) => [Math.sin(t * 3 + f) > 0 ? 1 : -1, 0] }));
    },
    frente(t, p, pl) { faixaTitulo('NINGUÉM OUSA PARAR', 540, 420, seg(t, wt(pl, 13, 'ousa') - .1, wt(pl, 13, 'ousa') + .2), '#B8202C'); },
  },
  { // 17 — médio: o diretor, na primeira fila, para e se senta
    de: PW(14, 'diretor'), trans: 'chicote', tarja: [ANO, 'O DIRETOR'], chave: ['DIRETOR', 'SENTA'],
    cam: [[0, 0, 0, 1.02, 0], [pl => wt(pl, 14, 'senta'), 0, 20, 1.1, 0], ['fim', 0, 30, 1.1, -.02]], impactos: p => [[wt(p, 14, 'senta') + .15, 1.0]],
    sons: p => [['st_aplausos', 0, .5, wt(p, 14, 'senta') + .2], ['st_rangido', wt(p, 14, 'senta') + .1, .6], ['impacto', wt(p, 14, 'senta') + .15, .5]],
    desenha(t, p, pl) {
      const ts = wt(pl, 14, 'senta'), ks = eInOut(seg(t, ts, ts + .35));
      camada(.4, () => { cheio('#6A2A22'); plateia(1150, .55, 8, 13, t, { expr: 'triste' }); }, 6);
      camada(1, () => { pessoa({ ...DIRETOR_SU, x: 540, y: 1430 + ks * 190, s: 1.15, t, semPernas: true, expr: ks > .2 ? 'triste' : 'neutro', bracoE: ks > 0 ? .15 : (tt => 1.0 + Math.abs(Math.sin(tt * 9)) * .5), bracoD: ks > 0 ? .15 : (tt => 1.0 + Math.abs(Math.sin(tt * 9 + .4)) * .5) }); });
      camada(1.3, () => cabecas(1600, 5, 37, 1.35, t), 6);
    },
  },
  { // 18 — aberto: todos se sentam com ele, em onda
    de: [15, 0], tarja: [ANO, 'TODOS SENTAM'], chave: ['SENTAM'],
    cam: [[0, 0, -20, 1.06, .01], ['fim', 0, 20, 1.0, -.01]],
    sons: p => [['st_salao_gente', 0, .3, null, true], ['madeira', .2, .4]],
    desenha(t, p, pl) {
      const onda = i => eInOut(seg(t, .05 + i * .07, .4 + i * .07));
      camada(.4, () => { cheio('#6A2A22'); retratoParede(540, 480, 1.0, t); }, 4);
      camada(.75, () => plateia(1180, .55, 9, 5, t, { senta: onda, palmas: i => onda(i) < .3 ? 1 : 0, expr: 'neutro' }));
      camada(1, () => plateia(1420, .8, 6, 9, t, { senta: i => onda(i + 2), palmas: i => onda(i + 2) < .3 ? 1 : 0, expr: 'neutro' }));
    },
  },
  { // 19 — muito aberto: a rua à noite; o carro preto chega
    de: [16, 0], trans: 'flash', tarja: [ANO, 'NAQUELA NOITE'], chave: ['CARRO', 'PRETO'], vinheta: .6,
    cam: [[0, -60, -30, 1.0, -.02], ['fim', 50, 10, 1.06, .02]],
    sons: p => [['st_noite', 0, .45, null, true], ['st_carro', wt(p, 16, 'carro') - .6, .6]],
    desenha(t, p, pl) {
      const kc = eOut(seg(t, wt(pl, 16, 'carro') - .6, wt(pl, 16, 'carro') + .5));
      camada(.1, () => ceuG('#070B1C', '#1E2A4C', -300, 1300));
      camada(.4, () => { blocos(1280, t, '#3E4454'); chao(1270, '#C8D0DA'); });
      camada(1, () => { carroPreto(lerp(-500, 520, kc), 1380, 1.0, t, 1, t * 6 * (1 - kc)); neve(t, 50, 7, .8); });
    },
    frente(t, p, pl) { faixaTitulo('O CARRO PRETO', 540, 420, seg(t, wt(pl, 16, 'preto') - .1, wt(pl, 16, 'preto') + .2), '#1A1C22'); },
  },
  { // 20 — médio: dois agentes levam o diretor
    de: PW(16, 'buscar'), tarja: [ANO, 'VÊM BUSCAR O DIRETOR'], chave: ['BUSCAR', 'DIRETOR'], vinheta: .6,
    cam: [[0, 30, 20, 1.0, 0], ['fim', -30, -10, 1.07, -.01]], impactos: p => [[.1, .5]],
    sons: p => [['porta', .05, .5], ['st_noite', 0, .35, null, true], ['passos', .3, .4]],
    desenha(t, p, pl) {
      camada(.4, () => { cheio('#141A30'); porta(540, 900, 300, 600, .8); chao(1240, '#3A3E4A'); }, 3);
      camada(1, () => { const k = seg(t, .2, pl.dur); pessoa({ ...AGENTE_SU, x: 260 - k * 40, y: 1420, s: 1.0, t, vira: 1 }); pessoa({ ...DIRETOR_SU, x: 540 - k * 40, y: 1440, s: 1.05, t, expr: 'assustado', olhar: [-1, 0], bracoE: .5, bracoD: .5 }); pessoa({ ...AGENTE_SU, x: 820 - k * 40, y: 1420, s: 1.0, t, vira: -1, fase: 2 }); });
    },
  },
  { // 21 — detalhe: a foto do grupo; o rosto do diretor é recortado
    de: [17, 0], trans: 'chicote', tarja: [ANO2, 'NO DIA SEGUINTE'], chave: ['ROSTO', 'RECORTADO'],
    cam: [[0, 0, 30, 1.0, -.02], [pl => wt(pl, 17, 'recortado'), 0, 0, 1.08, 0], ['fim', 0, -10, 1.1, .02]], impactos: p => [[wt(p, 17, 'recortado') + .3, .5]],
    sons: p => [['st_tesoura', wt(p, 17, 'recortado') - .2, .6]],
    desenha(t, p, pl) {
      const tr = wt(pl, 17, 'recortado');
      camada(.3, () => { cheio('#6A4A30'); for (let y = -800, i = 0; y < H + 800; y += 90, i++) { ctx.fillStyle = i % 2 ? '#5E4028' : '#6A4A30'; ctx.fillRect(-800, y, W + 1600, 90); } }, 4);
      camada(1, () => fotoGrupo(540, 800, 1.05, t, seg(t, tr - .25, tr + .45)));
    },
  },
  { // 22 — aberto: o mural; todas as fotos sem o rosto dele
    de: PW(17, 'fotos'), tarja: [ANO2, 'DE TODAS AS FOTOS'], chave: ['FOTOS'],
    cam: [[0, 0, 0, 1.08, .02], ['fim', 0, 0, 1.0, -.01]],
    sons: p => [['st_tesoura', .05, .4]],
    desenha(t, p, pl) { camada(1, () => muralFotos2(t, 1)); },
  },
  { // 23 — médio: na fábrica, cabeça baixa; ninguém pergunta
    de: [18, 0], trans: 'zoom', tarja: [ANO2, 'NINGUÉM PERGUNTA'], chave: ['PERGUNTA'], vinheta: .55,
    cam: [[0, 0, 20, 1.0, 0], ['fim', 0, -10, 1.07, .01]],
    sons: p => [['st_salao_lampadas', 0, .4, null, true]],
    desenha(t, p, pl) {
      camada(.4, () => { paredeTabuas('#5A5A60'); pisoMadeira('#4A4038', 1300); lampada(540, 300, t, .8); }, 3);
      camada(1, () => { for (const [x, i, f] of [[200, 0, 0], [540, 2, 2], [880, 4, 4]]) { pessoa({ ...POVO_SU[i], x, y: 1420, s: .95, t, fase: f, expr: 'triste', olhar: [0, 1], inclina: .12, bracoE: .6, bracoD: .6 }); } mesaLonga(1260, '#5A4A3A'); });
    },
    frente(t, p, pl) { alfa(.6, () => interrogacao(540, 560, t, wt(pl, 18, 'pergunta'), .8)); },
  },
  { // 24 — médio: o jantar na cozinha; o vizinho sussurra a piada
    de: [19, 0], trans: 'chicote', tarja: [ANO2, 'O JANTAR'], chave: ['VIZINHO', 'SUSSURRA', 'PIADA', 'STÁLIN'],
    cam: [[0, -30, 20, 1.0, 0], [pl => wt(pl, 19, 'sussurra'), 20, 0, 1.08, 0], ['fim', 30, -10, 1.1, .01]],
    sons: p => [['st_cozinha_sala', 0, .4, null, true], ['cochicho', wt(p, 19, 'sussurra'), .45]],
    desenha(t, p, pl) {
      const ts = wt(pl, 19, 'sussurra'), kv = eInOut(seg(t, ts - .3, ts + .2));
      camada(.4, () => cozinha(t, { retrato: [540, 560, .7] }), 3);
      camada(1, () => { mesaJantar(1270, 40, 1040); pessoa({ ...VOCE_SU, x: 330, y: 1480, s: 1.05, t, semPernas: true, expr: 'neutro', olhar: [1, 0] }); pessoa({ ...VIZINHO_SU, x: 760 - kv * 120, y: 1480, s: 1.05, t, semPernas: true, expr: 'sorriso', inclina: -kv * .2, olhar: [-1, 0], fase: 2, bracoD: .4 + kv * 1.2 }); pratoSopa(330, 1270, 1); pratoSopa(760, 1270, 1); });
    },
    frente(t, p, pl) { const ts = wt(pl, 19, 'sussurra'); if (t > ts) escalaEm(700, 500, pulo(t, ts, .3), () => balaoFala(700, 500, 420, 200, [640, 700], () => texto('PSST...', 700, 500, { size: 80, fonte: 'Anton', cor: ESCURO, sombra: false }))); },
  },
  { // 25 — perto: você ri
    de: [20, 0], tarja: [ANO2, 'VOCÊ RI'], chave: ['RI'],
    cam: [[0, 0, 20, 1.03, .03], ['fim', 0, 0, 1.08, -.01]], impactos: p => [[wt(p, 20, 'ri'), .4]],
    sons: p => [['pop', wt(p, 20, 'ri'), .5]],
    desenha(t, p, pl) {
      camada(.4, () => cozinha(t), 6);
      camada(1, () => { pessoa({ ...VOCE_SU, x: 540, y: 1760, s: 1.8, t, semPernas: true, expr: 'feliz', semSombra: true, inclina: Math.sin(t * 18) * .03 }); tampoMesa(1300); pratoSopa(540, 1300, 1.4); });
    },
    frente(t, p, pl) { risada(760, 520, t, wt(pl, 20, 'ri')); },
  },
  { // 26 — primeiríssimo plano: o riso some; uma vez só
    de: [21, 0], tarja: [ANO2, 'SÓ UMA VEZ'], chave: ['VEZ'], vinheta: .6,
    cam: [[0, 0, 0, 1.06, 0], ['fim', 0, -10, 1.1, 0]],
    sons: p => [['st_impacto_silencio', 0, .5]],
    desenha(t, p, pl) {
      camada(.4, () => { cozinha(t, { luz: .6 }); lavada('#0B1028', .3); }, 8);
      camada(1, () => { pessoa({ ...VOCE_SU, x: 540, y: 2050, s: 2.5, t, semPernas: true, expr: t > .25 ? 'assustado' : 'feliz', olhar: [t > .25 ? -1 : 0, 0], semSombra: true }); tampoMesa(1480); });
    },
    frente(t, p, pl) { escalaEm(540, 450, pulo(t, wt(pl, 21, 'vez') - .1, .3), () => texto('1 VEZ', 540, 450, { size: 120, fonte: 'Anton', cor: '#fff', contorno: 16, rot: .04 })); },
  },
  { // 27 — aberto: a cozinha em silêncio; todos olham para você
    de: [22, 0], trans: 'flash', tarja: [ANO2, 'SILÊNCIO'], chave: ['SILÊNCIO', 'COZINHA'], vinheta: .65,
    cam: [[0, 0, -20, 1.0, 0], ['fim', 0, 10, 1.06, 0]],
    sons: p => [['st_cozinha_tensao', 0, .45, null, true], ['relogio', 0, .3, null, true]],
    desenha(t, p, pl) {
      camada(.4, () => { cozinha(t, { retrato: [540, 560, .8], olhos: seg(t, .3, 1.2) * .6, luz: .6 }); }, 2);
      camada(1, () => { mesaJantar(1270, -100, 1180); for (const [pp, x, olh] of [[VIZINHA_SU, 150, 1], [POVO_SU[2], 360, 1], [VIZINHO_SU, 760, -1], [POVO_SU[3], 950, -1]]) pessoa({ ...pp, x, y: 1460, s: .8, t, semPernas: true, expr: 'assustado', olhar: [olh * .8, 0], semPiscar: true }); pessoa({ ...VOCE_SU, x: 560, y: 1500, s: .85, t, semPernas: true, expr: 'assustado', semPiscar: true }); });
      lavada('#0B1028', .25);
    },
  },
  { // 28 — médio: a cama à noite; você deitado de roupa e sapato
    de: [23, 0], trans: 'chicote', tarja: [ANO2, 'NAQUELA NOITE'], chave: ['DORME', 'VESTIDO'], vinheta: .6,
    cam: [[0, -40, 20, 1.0, 0], ['fim', 30, -10, 1.07, .01]],
    sons: p => [['st_noite', 0, .4, null, true], ['relogio', 0, .3, null, true]],
    desenha(t, p, pl) {
      camada(.4, () => { comodo(t, { parede: '#5A6078', piso: '#3A2E26', jx: 820, jy: 600 }); }, 2);
      camada(1, () => { camaVestido(540, 1380, 1.05, t, { olhar: [0, -1], expr: 'triste' }); noite(.4); });
    },
    frente(t, p, pl) { faixaTitulo('DORME VESTIDO', 540, 440, seg(t, wt(pl, 23, 'vestido') - .1, wt(pl, 23, 'vestido') + .2), '#2A3A6A'); },
  },
  { // 29 — detalhe: a mala pronta perto da porta
    de: [24, 0], tarja: [ANO2, 'A MALA PRONTA'], chave: ['MALA', 'PORTA'], vinheta: .6,
    cam: [[0, 0, 20, 1.0, .02], ['fim', 0, 0, 1.08, -.01]],
    sons: p => [['st_noite', 0, .35, null, true]],
    desenha(t, p, pl) {
      camada(.4, () => { paredePapel('#4A5068'); pisoMadeira('#3A2E26', 1300); P(); rr(560, 300, 420, 1020, 6); fs('#3A2418', 8); P(); ctx.rect(580, 320, 380, 1000); fs('#6A4428', 7); P(); ell(920, 860, 18, 18); fs(OURO, 5); ctx.fillStyle = 'rgba(255,230,160,.5)'; ctx.fillRect(560, 1310, 420, 10); noite(.35); }, 2);
      camada(1, () => mala(400, 1360, 1.6));
    },
  },
  { // 30 — detalhe: o relógio marca 3 da manhã
    de: [25, 0], trans: 'zoom', tarja: [ANO2, '3 DA MANHÃ'], chave: ['TRÊS', 'MANHÃ'], vinheta: .65,
    cam: [[0, 0, 20, 1.0, -.02], ['fim', 0, -10, 1.08, .02]],
    sons: p => [['relogio', 0, .5, null, true], ['sino', .1, .35]],
    desenha(t, p, pl) {
      camada(.4, () => { cheio('#141A30'); }, 2);
      camada(1, () => relogio(540, 800, 280, 3 + t * .01));
    },
    frente(t, p, pl) { relogioDigital(540, 1220, pulo(t, .05, .3), '3:00'); },
  },
  { // 31 — aberto: o teto; a luz dos faróis varre
    de: [26, 0], tarja: [ANO2, 'FARÓIS NO TETO'], chave: ['FARÓIS', 'TETO'],
    cam: [[0, 0, 0, 1.0, .02], ['fim', 0, 0, 1.06, -.02]],
    sons: p => [['st_carro', 0, .5]],
    desenha(t, p, pl) {
      camada(.6, () => tetoFarois(t, seg(t, .1, pl.dur)));
      camada(1.3, () => { camaVestido(600, 1600, 1.1, t, { olhar: [Math.sin(t * 4), -1], expr: 'assustado' }); }, 6);
    },
  },
  { // 32 — detalhe: botas subindo a escada
    de: [27, 0], trans: 'flash', tarja: [ANO2, 'BOTAS NA ESCADA'], chave: ['BOTAS', 'ESCADA'], vinheta: .6,
    cam: [[0, -20, 20, 1.0, -.02], ['fim', 20, -10, 1.06, .02]], impactos: p => [[.15, .3], [.5, .3]],
    sons: p => [['st_botas', 0, .7]],
    desenha(t, p, pl) { camada(1, () => escadaBotas(t, 0, 2)); },
  },
  { // 33 — médio: o corredor; sombras passam pela sua porta
    de: [28, 0], trans: 'chicote', tarja: [ANO2, 'PASSAM PELA SUA PORTA'], chave: ['PASSAM', 'PORTA'], vinheta: .65,
    cam: [[0, -60, 20, 1.0, 0], ['fim', 60, -10, 1.07, 0]],
    sons: p => [['st_botas', 0, .55], ['st_coracao', .2, .45]],
    desenha(t, p, pl) {
      camada(.5, () => { corredor(t, { luz: .5 }); noite(.35); }, 2);
      camada(1, () => { const k = seg(t, 0, pl.dur); for (const d of [0, 180]) pessoa({ ...AGENTE_SU, x: lerp(-200, 700, k) + d, y: 1460, s: 1.0, t, anda: 1.1, fase: d / 100 }); });
    },
  },
  { // 34 — perto: batem na porta do vizinho
    de: PW(28, 'batem'), tarja: [ANO2, 'BATEM NA DO VIZINHO'], chave: ['BATEM', 'VIZINHO'], vinheta: .6,
    cam: [[0, 0, 0, 1.02, 0], ['fim', 0, -10, 1.08, 0]], impactos: p => [[.12, .6], [.42, .6], [.72, .6]],
    sons: p => [['st_batidas', .1, .8]],
    desenha(t, p, pl) {
      camada(.5, () => { corredor(t, { bate: seg(t, .1, 1.0), abre: seg(t, 1.0, 1.6), luz: .5 }); noite(.3); }, 1);
      camada(1, () => pessoa({ ...AGENTE_SU, x: 880, y: 1700, s: 1.6, t, vira: -1, bracoD: tt => 2.0 + Math.abs(Math.sin(tt * 10.5)) * .4 }));
    },
  },
  { // 35 — aberto: de manhã, o quarto do vizinho vazio
    de: [29, 0], trans: 'zoom', tarja: [ANO2, 'DE MANHÃ'], chave: ['MANHÃ', 'VAZIO'],
    cam: [[0, 0, -20, 1.0, 0], ['fim', 0, 10, 1.06, .01]],
    sons: p => [['st_patio_cidade', 0, .4, null, true]],
    desenha(t, p, pl) { camada(.6, () => quartoVazio(t, seg(t, 0, .8))); },
    frente(t, p, pl) { faixaTitulo('VAZIO', 540, 430, seg(t, wt(pl, 29, 'vazio') - .1, wt(pl, 29, 'vazio') + .2), '#4A4E56'); },
  },
  { // 36 — perto: você sentado na cama, acordado, pensando
    de: [30, 0], tarja: [ANO2, 'ACORDADO'], chave: ['ACORDADO', 'PENSANDO'], vinheta: .55,
    cam: [[0, 20, 20, 1.0, 0], ['fim', -10, -10, 1.08, -.01]],
    sons: p => [['st_cozinha_lampada', 0, .35, null, true], ['st_coracao', .2, .35]],
    desenha(t, p, pl) {
      camada(.4, () => { comodo(t, { parede: '#7A8098', jx: 820, jy: 620 }); brilho(820, 620, 500, 'rgba(255,240,200,1)', .3); }, 4);
      camada(1, () => { pessoa({ ...VOCE_SU, x: 470, y: 1750, s: 1.7, t, semPernas: true, expr: 'triste', semPiscar: true, olhar: [.7, -.4], bracoE: .5, bracoD: .5, semSombra: true }); P(); rr(-300, 1330, W + 600, 900, 40); fs('#5A6A8E', 8); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-300, 1310, W + 600, 30); });
    },
  },
  { // 37 — detalhe: o retrato; olhos acendem; quem mais ouviu?
    de: [31, 0], trans: 'flash', tarja: [ANO2, 'QUEM MAIS OUVIU?'], chave: ['OUVIU', 'RIR'], vinheta: .6,
    cam: [[0, 0, 20, 1.0, 0], ['fim', 0, -20, 1.1, 0]], impactos: p => [[wt(p, 31, 'rir'), .4]],
    sons: p => [['st_drone', 0, .5, null, true], ['impacto', wt(p, 31, 'rir'), .45]],
    desenha(t, p, pl) {
      camada(.4, () => { paredePapel('#4A5068'); lavada('#0B1028', .35); }, 4);
      camada(1, () => retratoParede(540, 760, 2.3, t, { olhos: seg(t, .3, 1.0), expr: 'bravo' }));
    },
    frente(t, p, pl) { faixaTitulo('QUEM MAIS OUVIU?', 540, 1200, seg(t, wt(pl, 31, 'ouviu') - .1, wt(pl, 31, 'ouviu') + .2), '#B8202C'); },
  },
  { // 38 — fecho (CTA): segue pra ver o próximo; seta e botão de seguir até o último quadro
    de: [32, 0], fimFixo: FIM_VIDEO, trans: 'chicote', tarja: ['', 'PRÓXIMO VÍDEO'], tarjaSemNome: true, chave: ['SEGUE', 'PRÓXIMO'], vinheta: .55,
    cam: [[0, 0, 30, 1.06, -.02], ['fim', 0, -10, 1.0, .01]],
    sons: p => [['pop', .2, .5], ['pop', .55, .45]],
    desenha(t, p, pl) {
      camada(.15, () => { raiosG(540, 900, t * .15, 18, '#86170F', '#9E2216'); brilho(540, 900, 720, 'rgba(255,120,60,1)', .35); });
      camada(.6, () => escalaEm(540, 900, .8, () => carrossel(t + 10, 0, 900, 380)), 9);
    },
    frente(t, p, pl) {
      escalaEm(540, 470, pulo(t, .1, .35), () => texto('SEGUE PRA VER', 540, 470, { size: 120, fonte: 'Anton', cor: '#fff', contorno: 16 }));
      escalaEm(540, 620, pulo(t, .22, .35), () => texto('O PRÓXIMO', 540, 620, { size: 160, fonte: 'Anton', cor: LARANJA, contorno: 18 }));
      if (t > .35) setaBaixo(540, 800, t);
      escalaEm(540, 980, pulo(t, .45, .35), () => botaoSeguir(540, 980, t));
    },
  },
);
