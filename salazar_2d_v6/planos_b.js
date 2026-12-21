'use strict';
// Salazar (Portugal): planos 13–24 (lápis azul, visado, café, PIDE, bufos, madrugada, prisão)
PLANOS.push(
  { // 13 — detalhe: o lápis azul risca o jornal
    de: [9, 0], tarja: ['1933–1974', 'O LÁPIS AZUL'], chave: ['LÁPIS', 'AZUL', 'RISCA'],
    cam: [[0, -20, 30, 1.0, .02], ['fim', 20, -20, 1.08, -.01]],
    sons: p => [['giz', wA(p, 9, 'risca'), .5], ['papel', 0, .35]],
    desenha(t, p, pl) {
      const kr = seg(t, wA(pl, 9, 'risca') - .1, pl.dur), kk = kr * 6 % 1, linha = Math.floor(kr * 6), rows = [-230, -118, -26, 82, 174, 266];
      camada(.2, () => mesaCima('#6A4A30'));
      camada(1, () => { jornalPT(540, 840, 1.1, -.03, kr); const yy = rows[Math.min(5, linha)], xx = (linha === 1 || linha === 2 ? 20 : -260) + kk * 400; lapisAzul(540 + (xx * 1.1), 840 + yy * 1.1 + 30, 1.2, .5 + Math.sin(t * 18) * .04); });
    },
  },
  { // 14 — médio: você abre o jornal e só sobra azul
    de: [9, 8], trans: 'chicote', tarja: ['1933–1974', 'O QUE VOCÊ NÃO PODE LER'], chave: ['LER'],
    cam: [[0, 0, 20, 1.0, 0], ['fim', 0, -10, 1.07, .01]],
    sons: p => [['jornal', .05, .5]],
    desenha(t, p, pl) {
      camada(.3, () => { paredeTabuas('#C8B898'); pisoMadeira('#7A5A3E', 1300); }, 3);
      camada(1, () => { pessoa({ ...VOCE_PT, x: 540, y: 1560, s: 1.4, t, expr: t > wA(pl, 9, 'ler') ? 'triste' : 'assustado', bracoE: .9, bracoD: .9 }); jornalPT(540, 1180, .62, 0, 1); });
    },
    frente(t, p, pl) { interrogacao(860, 620, t, wA(pl, 9, 'não'), .8); },
  },
  { // 15 — detalhe: o carimbo VISADO PELA COMISSÃO DE CENSURA
    de: [10, 0], trans: 'flash', tarja: ['1933–1974', 'COMISSÃO DE CENSURA'], chave: ['VISADO', 'CENSURA', 'CARIMBA'], vinheta: .55,
    cam: [[0, 0, 30, 1.0, -.02], [pl => wA(pl, 10, 'visado'), 0, 0, 1.08, 0], ['fim', 0, -10, 1.1, .01]], impactos: p => [[wA(p, 10, 'carimba') + .05, 1.0]],
    sons: p => [['carimbo', wA(p, 10, 'carimba') + .02, .85], ['papel', 0, .3]],
    desenha(t, p, pl) {
      const tc = wA(pl, 10, 'carimba') + .05, kc = seg(t, tc - .3, tc);
      camada(.2, () => mesaCima('#6A4A30'));
      camada(1, () => { jornalPT(540, 840, 1.1, .03, 1, seg(t, tc, tc + .2)); carimboMao(590, 1000, kc * (1 - seg(t, tc + .25, tc + .6))); });
    },
  },
  { // 16 — muito aberto: o café; você na mesa, a bica fumegando
    de: [11, 0], trans: 'chicote', tarja: ['LISBOA', 'NO CAFÉ'], chave: ['CAFÉ', 'CUIDADO'],
    cam: [[0, -60, -30, 1.0, -.01], ['fim', 60, 10, 1.06, .01]],
    sons: p => [['cochicho', 0, .35, null, true], ['vidro', .3, .3]],
    desenha(t, p, pl) {
      camada(.3, () => cafeInterior(t));
      camada(.7, () => { for (const [i, x] of [[1, 140], [3, 960]]) pessoa({ ...POVO_PT[i], x, y: 1280, s: .7, t, fase: i, semPernas: true }); });
      camada(1, () => { pessoa({ ...VOCE_PT, x: 400, y: 1400, s: 1.0, t, semPernas: true, expr: 'sorriso', bracoD: .9, bracoE: .15 }); mesaCafe(560, 1440, .9); chavena(560, 1158, .9, t); });
    },
  },
  { // 17 — perto: o homem do jornal ao lado espia por cima da página
    de: [11, 5], tarja: ['LISBOA', 'O HOMEM DO JORNAL'], chave: ['HOMEM', 'JORNAL', 'LADO'], vinheta: .6,
    cam: [[0, 30, 10, 1.02, .01], ['fim', -20, -20, 1.1, 0]],
    sons: p => [['cochicho', 0, .3, null, true], ['jornal', .1, .45]],
    desenha(t, p, pl) {
      const ke = seg(t, wA(pl, 11, 'lado') - .2, wA(pl, 11, 'lado') + .2);
      camada(.3, () => cafeInterior(t), 4);
      camada(1, () => { pessoa({ ...BUFO, x: 560, y: 1640, s: 1.6, t, semPernas: true, bracoE: 1.2, bracoD: 1.2 }); jornalAberto(560, 1640 - 1.6 * 400 + lerp(0, 80, ke), 1.15, 0, ke); });
    },
  },
  { // 18 — médio: o agente da PIDE paga o informante
    de: [12, 1], trans: 'zoom', tarja: ['ESTADO NOVO', 'A PIDE'], chave: ['PIDE', 'POLÍCIA', 'POLÍTICA', 'INFORMANTES'], vinheta: .6,
    cam: [[0, 0, 30, 1.0, -.01], [pl => wA(pl, 12, 'paga'), 0, 0, 1.06, 0], ['fim', 0, -10, 1.09, .01]], impactos: p => [[wA(p, 12, 'paga'), .4]],
    sons: p => [['passos', 0, .35], ['papel', wA(p, 12, 'paga'), .5]],
    desenha(t, p, pl) {
      const kp = eOut(seg(t, wA(pl, 12, 'paga') - .2, wA(pl, 12, 'paga') + .3));
      camada(.25, () => ruaNoite(t, 1300), 3);
      camada(1, () => {
        pessoa({ ...PIDE, x: 330, y: 1380, s: 1.15, t, expr: 'mal', bracoD: lerp(.3, 1.5, kp), bracoE: .15, naMaoD: kp > .1 ? (tt => notas(10, -30, .3, -.2, 3)) : null });
        pessoa({ ...BUFO, x: 760, y: 1380, s: 1.1, t, vira: -1, expr: kp > .5 ? 'alegre' : 'neutro', bracoD: lerp(.2, 1.2, kp), bracoE: .15 });
      });
    },
    frente(t, p, pl) { faixaTitulo('POLÍCIA POLÍTICA', 540, 500, seg(t, wA(pl, 12, 'polícia') - .1, wA(pl, 12, 'polícia') + .2), '#2A2C34'); },
  },
  { // 19 — perto: o bufo conta o dinheiro
    de: [12, 8], tarja: ['ESTADO NOVO', 'OS BUFOS'], chave: ['BUFOS'],
    cam: [[0, 0, 20, 1.04, .02], ['fim', 0, -10, 1.1, -.01]], impactos: p => [[.05, .6]],
    sons: p => [['pop', .05, .6], ['papel', .3, .4]],
    desenha(t, p, pl) {
      camada(.25, () => { raiosG(540, 800, t * .15, 18, '#2A2C34', '#34363E'); });
      camada(1, () => pessoa({ ...BUFO, x: 540, y: 1700, s: 1.8, t, expr: 'mal', bracoD: 2.2, bracoE: 2.0, naMaoD: tt => notas(-20, -40, .5, -.3, 3) }));
    },
    frente(t, p, pl) { faixaTitulo('BUFO = INFORMANTE', 540, 520, seg(t, .05, .35), '#B8202C'); },
  },
  { // 20 — médio: você reclama do governo em voz alta, soco na mesa
    de: [13, 0], trans: 'chicote', tarja: ['LISBOA', 'VOCÊ RECLAMA'], chave: ['RECLAMA', 'GOVERNO', 'ALTA'],
    cam: [[0, -30, 10, 1.0, -.01], ['fim', 20, -10, 1.08, .01]], impactos: p => [[wA(p, 13, 'alta'), .9]],
    sons: p => [['cochicho', 0, .3, null, true], ['madeira', wA(p, 13, 'alta'), .8]],
    desenha(t, p, pl) {
      const ks = wA(pl, 13, 'alta');
      camada(.3, () => cafeInterior(t), 3);
      camada(1, () => { pessoa({ ...VOCE_PT, x: 480, y: 1400, s: 1.15, t, semPernas: true, expr: 'grito', fala: true, bracoD: t > ks ? .6 : 2.4, bracoE: .3 }); mesaCafe(640, 1440, .9); chavena(620 + (t > ks ? Math.sin(t * 40) * 6 : 0), 1158, .9, t, 0); });
    },
  },
  { // 21 — detalhe: no caderninho, ele anota
    de: [13, 7], tarja: ['LISBOA', 'ELE ANOTA'], chave: ['ANOTA'], vinheta: .6,
    cam: [[0, 0, 30, 1.0, .02], ['fim', 0, -20, 1.08, -.01]],
    sons: p => [['giz', wA(p, 13, 'anota'), .5]],
    desenha(t, p, pl) {
      camada(.2, () => mesaCima('#4A3626'));
      camada(1, () => { caderninho(540, 800, 1.9, -.05, seg(t, wA(pl, 13, 'anota'), pl.dur + .2)); lapis(620 + Math.sin(t * 14) * 30, 900, 1.1, .5); });
    },
  },
  { // 22 — muito aberto: a rua de madrugada; o carro preto da PIDE para na sua porta
    de: [14, 0], trans: 'flash', tarja: ['MADRUGADA', 'A PIDE NA RUA'], chave: ['MADRUGADA'], vinheta: .65,
    cam: [[0, 0, -40, 1.0, 0], ['fim', 0, 10, 1.07, .01]],
    sons: p => [['vento', 0, .35, null, true], ['motor', 0, .45]],
    desenha(t, p, pl) {
      camada(.3, () => ruaNoite(t, 1300));
      camada(1, () => carroPreto(lerp(1300, 560, eOut(seg(t, 0, .8))), 1330, 1.0, t, 1, t * 4));
    },
  },
  { // 23 — perto: batem na sua porta
    de: [14, 2], tarja: ['MADRUGADA', 'NA SUA PORTA'], chave: ['BATEM', 'PORTA'], vinheta: .7,
    cam: [[0, 0, 20, 1.04, 0], ['fim', 0, 0, 1.1, 0]], impactos: p => [[wA(p, 14, 'batem'), .8], [wA(p, 14, 'batem') + .35, .8], [wA(p, 14, 'porta'), .9]],
    sons: p => [['porta', wA(p, 14, 'batem'), .8], ['porta', wA(p, 14, 'batem') + .35, .8], ['porta', wA(p, 14, 'porta'), .85]],
    desenha(t, p, pl) {
      const b = wA(pl, 14, 'batem'), k1 = seg(t, b, b + .3), k2 = seg(t, b + .35, b + .65), kb = (k1 > 0 && k1 < 1) ? k1 : ((k2 > 0 && k2 < 1) ? k2 : 0);
      camada(.3, () => { cheio('#1A1C2A'); pisoMadeira('#3A2A20', 1320); }, 2);
      camada(1, () => { portaMadeira(540, 1320, 1.1, kb, t); noite(.35); });
    },
    frente(t, p, pl) { const b = wA(pl, 14, 'batem'); for (const [i, tt] of [[0, b], [1, b + .35], [2, wA(pl, 14, 'porta')]]) if (t > tt && t < tt + .5) escalaEm(300 + i * 240, 640 - i * 30, pulo(t, tt, .25), () => texto('TOC!', 300 + i * 240, 640 - i * 30, { size: 100, fonte: 'Anton', cor: '#fff', contorno: 14, rot: -.1 + i * .1 })); },
  },
  { // 24 — médio: na prisão; você sentado na cela
    de: [15, 0], trans: 'zoom', tarja: ['PRISÃO DA PIDE', 'NA PRISÃO'], chave: ['PRISÃO'], vinheta: .65,
    cam: [[0, 0, 20, 1.0, 0], ['fim', 0, -10, 1.07, 0]], impactos: p => [[.2, .6]],
    sons: p => [['grade', .15, .7], ['vento', 0, .2, null, true]],
    desenha(t, p, pl) {
      camada(.3, () => celaPT(t), 2);
      camada(1, () => { cama(700, 1340, .8); pessoa({ ...PRESO_PT, x: 420, y: 1360, s: 1.05, t, expr: 'triste' }); });
      camada(1.2, () => grades(eOut(seg(t, 0, .25)), 260));
    },
  },
);
