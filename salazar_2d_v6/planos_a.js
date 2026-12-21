'use strict';
// Salazar (Portugal): planos 1–12 + ajudantes de filmagem. Câmera: [tempo, x, y, zoom, giro]; camada(profundidade, desenho, desfoque).
const PLANOS = [];

// ---------- ajudantes de filmagem ----------
function ceuG(c1, c2, y0 = -300, y1 = 1400) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(-800, -800, W + 1600, H + 1600); }
function chao(y0, c) { ctx.fillStyle = c; ctx.fillRect(-800, y0, W + 1600, H + 1000); ctx.fillStyle = tom(c, .82); ctx.fillRect(-800, y0, W + 1600, 12); }
function cheio(c) { ctx.fillStyle = c; ctx.fillRect(-800, -800, W + 1600, H + 1600); }
function raiosG(cx, cy, rot, n, c1, c2) { cheio(c1); ctx.fillStyle = c2; for (let i = 0; i < n; i++) { const a = rot + i * Math.PI * 2 / n, b = a + Math.PI / n; P(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 3500, cy + Math.sin(a) * 3500); ctx.lineTo(cx + Math.cos(b) * 3500, cy + Math.sin(b) * 3500); ctx.closePath(); ctx.fill(); } }
// bolas de luz fora de foco (sempre na camada da frente, com desfoque)
function bokeh(t, n, sem, cores, a = .45, y0 = 250, y1 = 1700, r0 = 40, r1 = 120) {
  const r = aleat(sem); for (let i = 0; i < n; i++) { const x = -150 + r() * 1380, y = y0 + r() * (y1 - y0), rad = r0 + r() * (r1 - r0), f = r() * 6, cor = cores[i % cores.length];
    ctx.save(); ctx.globalAlpha = a * (.55 + .45 * Math.sin(t * 1.3 + f)); P(); ell(x + Math.sin(t * .6 + f) * 30, y + Math.cos(t * .5 + f) * 24, rad, rad); encher(cor); ctx.restore(); }
}
// folhas de palmeira entrando pela borda (frente)
function folhasFrente(lado, y, s, t, cor = '#2E6A34') {
  ctx.save(); ctx.translate(lado < 0 ? -60 : W + 60, y); ctx.scale(lado * s, s); ctx.rotate(Math.sin(t * 1.2) * .04);
  for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate(-.9 + i * .38); P(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(260, -60, 520, 30); ctx.quadraticCurveTo(260, 40, 0, 0); fs(i % 2 ? cor : tom(cor, 1.15), 6); ctx.restore(); }
  ctx.restore();
}
// alguém de costas (por cima do ombro); desenhar numa camada da frente com desfoque
function ombro(pp, x, y, s, vira = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * vira, s);
  const roupa = (pp.roupa || {}).cor || '#444', pele = pp.pele || '#6B4430';
  P(); ctx.moveTo(-460, 520); ctx.bezierCurveTo(-450, 80, -300, 10, 0, 10); ctx.bezierCurveTo(300, 10, 450, 80, 460, 520); ctx.closePath(); fs(roupa, 9);
  if ((pp.roupa || {}).dragonas) for (const l of [-1, 1]) { P(); rr(l * 300 - 80, 40, 160, 46, 20); fs(OURO, 6); }
  P(); rr(-80, -110, 160, 150, 40); fs(tom(pele, .85), 9);
  const cab = pp.cabelo && pp.cabelo !== 'careca' ? (pp.corCabelo || '#222') : pele;
  for (const l of [-1, 1]) { P(); ell(l * 150, -210, 28, 40); fs(pele, 7); }
  P(); ell(0, -230, 158, 168); fs(cab, 9);
  if (pp.chapeu === 'quepeMarechal') { P(); rr(-180, -420, 360, 120, 50); fs(pp.corChapeu || OLIVA, 9); P(); rr(-168, -322, 336, 46, 14); fs('#1A1A1A', 6); P(); ctx.moveTo(-150, -300); ctx.lineTo(150, -300); contorno(8, OURO); }
  if (pp.naCabeca === BOK_COROA.naCabeca) coroaImp(0, -400, 1.1, 0);
  ctx.restore();
}
// fileira de cabeças de plateia vistas de trás (frente, desfocada)
function cabecas(y, n, sem, s, t) {
  const r = aleat(sem); for (let i = 0; i < n; i++) { const x = -120 + i * (1320 / (n - 1)) + (r() - .5) * 60, yy = y + r() * 50, pp = POVO[i % POVO.length], f = r() * 6;
    ctx.save(); ctx.translate(x, yy + Math.sin(t * 2 + f) * 6); ctx.scale(s, s);
    P(); ctx.moveTo(-200, 400); ctx.bezierCurveTo(-190, 40, -110, 0, 0, 0); ctx.bezierCurveTo(110, 0, 190, 40, 200, 400); ctx.closePath(); fs((pp.roupa || {}).cor || '#556', 8);
    P(); ell(0, -110, 92, 100); fs(pp.cabelo === 'lenco' ? (pp.corCabelo || '#2E8A4A') : '#1A1210', 8); ctx.restore(); }
}
// mão vista de cima segurando carimbo (k: 0 alto, 1 encostou no papel)
function maoCarimbo(x, y, k, pele = PELE_A[0], manga = OLIVA, rot = -.55) {
  if (k <= 0) return; const sc = lerp(1.45, 1, eIn(clamp(k)));
  ctx.save(); ctx.globalAlpha = .25 * k; P(); ell(x + 30, y + 40, 130, 70); encher('#000'); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  P(); rr(-70, 120, 140, 900, 60); fs(manga, 7); P(); rr(-74, 110, 148, 40, 16); fs(tom(manga, .8), 5);
  P(); ell(0, 70, 92, 82); fs(pele, 7); for (const a of [-50, -17, 17, 50]) { P(); ell(a, 0, 22, 34); fs(pele, 5); }
  P(); rr(-46, -150, 92, 140, 26); fs('#7A4A2A', 6); P(); rr(-110, -190, 220, 62, 14); fs('#B8202C', 6);
  ctx.restore();
}
function mesaCima(c = '#8A5A34') { cheio(c); for (let y = -800, i = 0; y < H + 800; y += 150, i++) { ctx.fillStyle = i % 2 ? tom(c, .95) : tom(c, 1.04); ctx.fillRect(-800, y, W + 1600, 150); ctx.fillStyle = tom(c, .78); ctx.fillRect(-800, y + 146, W + 1600, 5); ctx.strokeStyle = tom(c, .88); ctx.lineWidth = 3; P(); ctx.moveTo(-800, y + 60); for (let x = -800; x < W + 800; x += 80) ctx.lineTo(x, y + 60 + Math.sin(x * .01 + i) * 14); ctx.stroke(); } }
// fachada do palácio com placa
function palacio2(x, yb, s, t) {
  ctx.save(); ctx.translate(x, yb); ctx.scale(s, s);
  P(); ctx.rect(-520, -560, 1040, 560); fs('#F2EADA', 7);
  P(); poly([[-570, -560], [570, -560], [0, -800]]); fs('#E6DCC6', 7); P(); ell(0, -650, 50, 50); fs(OURO, 6);
  for (let i = 0; i < 7; i++) { const cx = -450 + i * 150; P(); rr(cx - 32, -540, 64, 540, 8); fs('#FBF6EC', 5); P(); rr(cx - 44, -560, 88, 30, 6); fs('#E6DCC6', 5); }
  P(); ctx.rect(-560, -40, 1120, 40); fs('#D8CCB2', 6); P(); rr(-100, -300, 200, 300, [100, 100, 0, 0]); fs('#7A4E30', 6);
  ctx.restore();
}
function placaFachada(x, y, w, k, t) { // k: 0 REPÚBLICA, 1 IMPÉRIO (gira no meio)
  const vira = Math.abs(Math.cos(clamp(k) * Math.PI)), novo = k >= .5;
  ctx.save(); ctx.translate(x, y); ctx.scale(1, Math.max(.04, vira));
  P(); rr(-w / 2 + 10, -110 + 14, w, 220, 16); encher('rgba(0,0,0,.3)'); P(); rr(-w / 2, -110, w, 220, 16); fs(novo ? '#F8EBD0' : '#F6EEDC', 7); P(); rr(-w / 2 + 12, -98, w - 24, 196, 10); contorno(4, novo ? OURO : '#9AB0C8');
  if (!novo) { texto('REPÚBLICA', 0, -36, { size: 92, fonte: 'Anton', cor: '#2E5A8A', sombra: false }); texto('CENTRO-AFRICANA', 0, 58, { size: 62, fonte: 'Anton', cor: '#2E5A8A', sombra: false }); }
  else { texto('IMPÉRIO', 0, -36, { size: 100, fonte: 'Anton', cor: '#B8202C', sombra: false }); texto('CENTRO-AFRICANO', 0, 58, { size: 62, fonte: 'Anton', cor: '#B8202C', sombra: false }); }
  ctx.restore();
}
// roleta em carrossel 3D (cartas num anel, as de trás menores e escuras)
function carrossel(t, para, cy = 900, R = 360) {
  // trava seca: ainda anda um pouco no último quadro e para de uma vez no 'para' (gancho 19/12: trava no início do nome)
  const sp = seg(t, 0, para), up = .6 * (1 - (1 - sp) * (1 - sp)) + .4 * sp;
  const N = 6, giro = (1 - up) * Math.PI * 2 * 2.2, cs = [];
  for (let i = 0; i < N; i++) { const a = i * Math.PI * 2 / N + giro; cs.push({ i, z: Math.cos(a), x: 540 + Math.sin(a) * R }); }
  cs.sort((a, b) => a.z - b.z);
  for (const c of cs) { const d = (c.z + 1) / 2, sc = .58 + .5 * d, y = cy - (1 - d) * 90, fim = c.i === 0 && t > para ? .6 + .4 * Math.sin((t - para) * 14) : (c.z > .92 ? .55 : 0);
    escalaEm(c.x, y, sc, () => { cartaDitador(c.x, y, DITADORES[c.i], fim, t); if (d < .98) alfa((1 - d) * .65, () => { P(); rr(c.x - 125, y - 186, 250, 372, 26); encher('#1A0604'); }); }); }
}
function carrosselFlutua(t) { escalaEm(540, 900, 1, () => carrossel(t + 10, 0)); }
// soldado / pessoa genérica pequena para fundo
const ANDA = (s0, s1, t0, t1) => t => lerp(s0, s1, eInOut(seg(t, t0, t1)));

// índice da palavra na fala n (pelo texto, sem acento); k = qual ocorrência
function achar(n, txt, k = 0) { const nr = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.,?!;:]/g, ''); const ws = frase(n).palavras; for (let i = 0, c = 0; i < ws.length; i++) if (nr(ws[i].w) === nr(txt)) { if (c === k) return i; c++; } throw new Error('palavra não achada: ' + n + ' ' + txt); }
function noite(a = .45, y0 = -800, y1 = H + 800) { alfa(a, () => { ctx.fillStyle = '#0B1028'; ctx.fillRect(-900, y0, W + 1800, y1 - y0); }); }
function interrogacao(x, y, t, t0, s = 1) { if (t < t0) return; escalaEm(x, y, pulo(t, t0, .3) * s, () => texto('?', x, y, { size: 240, fonte: 'Anton', cor: LARANJA, contorno: 18 })); }

const wA = (pl, n, txt, k = 0) => pl.w(n, achar(n, txt, k));

// legenda: grafia certa e números em algarismos (cada pedaço começa na palavra falada)
const LEGENDA_TEXTO = {
  1: 'Um ditador | vai mandar | na sua vida.',
  2: 'Salazar.',
  3: 'Em Portugal, | para usar isqueiro, | você precisa | de licença | do governo.',
  4: 'Acendeu um cigarro | na rua | sem ela? | Multa | de 250 escudos.',
  5: 'E o fiscal | leva | o seu isqueiro.',
  6: 'É para proteger | os fósforos | nacionais.',
  7: 'Seu vizinho | acende no fósforo | e sorri. | Esse está | em dia.',
  8: 'O jornal | passa antes | pelo censor.',
  9: 'Com o lápis azul, | ele risca | o que você | não pode ler.',
  10: 'E carimba: | visado | pela Comissão | de Censura.',
  11: 'No café, | cuidado | com o homem | do jornal | ao lado.',
  12: 'A PIDE, | a polícia política, | paga informantes: | os bufos.',
  13: 'Você reclama | do governo | em voz alta. | Ele anota.',
  14: 'De madrugada, | batem | na sua porta.',
  15: 'Na prisão, | não deixam você | dormir | por dias.',
  16: 'Os mais perigosos | vão para | o Tarrafal: | o campo | da morte lenta.',
  17: 'Mais de 30 presos | morrem lá.',
  18: 'Sua esposa | só sai do país | com a sua | autorização.',
  19: 'Ele manda | 36 anos, | até cair | de uma cadeira | em 68.',
  20: 'E a licença | do isqueiro? | Dura | até 1970.',
  21: 'Você | sobreviveria?',
  22: 'Segue o perfil | pra não perder | o próximo.',
};

// =================== planos ===================
// Trava da roleta: quadro 139 (4,633 s); a voz começa "Salazar" em 4,630 s (medido na voz aprovada).
const TRAVA_T = 139 / 30;
PLANOS.push(
  { // 1 — gancho: roleta em carrossel; trava no SALAZAR no quadro em que a voz começa o nome
    de: 1, tarja: ['', 'QUEM MANDA NA SUA VIDA?'], tarjaSemNome: true, chave: ['DITADOR', 'VIDA', 'SALAZAR'], vinheta: .55,
    cam: [[0, 0, -70, 1.0, -.035], [pl => TRAVA_T, 0, 30, 1.1, 0], ['fim', 0, 40, 1.1, .01]],
    impactos: p => [[TRAVA_T, .8]],
    sons: p => [['roleta', 0, .65, TRAVA_T], ['pop', TRAVA_T, .7]],
    desenha(t, p, pl) {
      camada(.15, () => { raiosG(540, 900, t * .12, 18, '#86170F', '#9E2216'); brilho(540, 900, 720, 'rgba(255,120,60,1)', .35); });
      camada(.4, () => { holofote(120, -40, -.5 + Math.sin(t * 1.4) * .25, 1700, 320); holofote(960, -40, .5 - Math.sin(t * 1.4) * .25, 1700, 320); });
      camada(1, () => carrossel(t, TRAVA_T, 990));
      // gancho: nada desfocado na frente
    },
    frente(t, p, pl) {
      escalaEm(540, 430, pulo(t, 0, .4), () => texto('QUEM MANDA', 540, 430, { size: 128, fonte: 'Anton', cor: '#fff', contorno: 16 }));
      escalaEm(540, 570, pulo(t, .12, .4), () => texto('NA SUA VIDA?', 540, 570, { size: 150, fonte: 'Anton', cor: LARANJA, contorno: 18 }));
    },
  },
  { // 2 — revelação: Salazar grande, nome bate
    de: 3, inicio: 5.0, trans: 'flash', semLegenda: true, tarja: ['1932–1968', 'O DITADOR'], vinheta: .55,
    cam: [[0, 0, 40, 1.1, .05], [.35, 0, 0, 1.05, 0], ['fim', -10, -10, 1.04, -.01]], impactos: p => [[0, 1.2]],
    sons: p => [['impacto', 0, .9]],
    desenha(t, p, pl) {
      camada(.2, () => { raiosG(540, 800, t * .25, 20, '#0A4A2A', '#046A38'); brilho(540, 760, 620, 'rgba(255,210,120,1)', .45); });
      camada(.55, () => bandeiraPT(90, 380, 300, 200, t));
      camada(1, () => {
        pessoa({ ...SALAZAR, x: 540, y: 1300, s: 1.5, t, expr: 'mal', semPiscar: true, bracoE: .1, bracoD: .1 });
        const g = ctx.createLinearGradient(0, 1000, 0, 1920); g.addColorStop(0, 'rgba(4,30,16,0)'); g.addColorStop(.3, 'rgba(4,30,16,.75)'); g.addColorStop(1, 'rgba(2,16,8,.95)'); ctx.fillStyle = g; ctx.fillRect(-400, 1000, W + 800, 1300);
      });
    },
    frente(t, p, pl) {
      escalaEm(540, 1260, pulo(t, .02, .3), () => texto('SALAZAR', 540, 1260, { size: 200, fonte: 'Anton', cor: LARANJA, contorno: 22 }));
      escalaEm(540, 1105, pulo(t, .08, .3), () => texto('PORTUGAL', 540, 1105, { size: 84, fonte: 'Anton', cor: '#fff', esp: 10, contorno: 12 }));
    },
  },
  { // 3 — muito aberto: rua de Lisboa, passa o elétrico; você na calçada
    de: [3, 0], trans: 'chicote', tarja: ['1932–1968', 'LISBOA'], chave: ['PORTUGAL'],
    cam: [[0, -120, -40, 1.0, -.02], ['fim', 100, 0, 1.05, .015]],
    sons: p => [['vila', 0, .45, null, true], ['trem', .1, .35]],
    desenha(t, p, pl) {
      camada(.25, () => ruaLisboa(t, 1180));
      camada(.6, () => { trilhoRua(1230); eletrico(lerp(1400, -300, t / 1.6), 1250, .9, t); });
      camada(1, () => pessoa({ ...VOCE_PT, x: 560, y: 1380, s: .95, t, anda: .9, expr: 'sorriso' }));
      camada(.45, () => bandeiraPT(820, 330, 220, 150, t));
    },
    frente(t, p, pl) { faixaTitulo('PORTUGAL', 540, 520, seg(t, .05, .35), '#046A38'); },
  },
  { // 4 — médio: você tira o isqueiro do bolso
    de: [3, 4], tarja: ['1932–1968', 'O ISQUEIRO'], chave: ['ISQUEIRO'],
    cam: [[0, 20, 20, 1.0, .01], ['fim', -10, -10, 1.08, 0]],
    sons: p => [['vila', 0, .35, null, true], ['isqueiro', .25, .6]],
    desenha(t, p, pl) {
      camada(.3, () => ruaLisboa(t, 1150), 3);
      camada(1, () => pessoa({ ...VOCE_PT, x: 500, y: 1560, s: 1.55, t, expr: t > wA(pl, 3, 'precisa') ? 'assustado' : 'sorriso', bracoE: .15, bracoD: tt => lerp(.2, 2.2, eOut(seg(tt, .1, .5))), naMaoD: tt => isqueiro(0, -40, .7, -.1, 0, tt) }));
    },
    frente(t, p, pl) { interrogacao(800, 700, t, wA(pl, 3, 'precisa'), .8); },
  },
  { // 5 — detalhe: a licença do isqueiro; o carimbo do governo bate
    de: [3, 8], trans: 'zoom', tarja: ['1932–1968', 'LICENÇA DE ISQUEIRO'], chave: ['LICENÇA', 'GOVERNO'],
    cam: [[0, 0, 40, 1.0, -.03], [pl => wA(pl, 3, 'governo'), 0, 0, 1.08, 0], ['fim', 0, -10, 1.1, .01]], impactos: p => [[wA(p, 3, 'governo') + .1, .8]],
    sons: p => [['papel', .05, .5], ['carimbo', wA(p, 3, 'governo') + .05, .8]],
    desenha(t, p, pl) {
      camada(.2, () => mesaCima('#7A5034'));
      camada(1, () => { licenca(540, 800, 1.3, -.04, seg(t, wA(pl, 3, 'governo') + .05, wA(pl, 3, 'governo') + .25), t); carimboMao(400, 960, seg(t, wA(pl, 3, 'governo') - .3, wA(pl, 3, 'governo') + .05) * (1 - seg(t, wA(pl, 3, 'governo') + .3, wA(pl, 3, 'governo') + .6))); });
    },
  },
  { // 6 — perto: você acende um cigarro na rua
    de: [4, 0], tarja: ['1932–1968', 'NA RUA'], chave: ['CIGARRO', 'RUA'],
    cam: [[0, -30, 10, 1.02, -.01], ['fim', 20, -20, 1.1, .01]],
    sons: p => [['vila', 0, .35, null, true], ['isqueiro', .2, .7]],
    desenha(t, p, pl) {
      const ka = seg(t, .25, .4);
      camada(.3, () => ruaLisboa(t, 1150), 4);
      camada(1, () => { pessoa({ ...VOCE_PT, x: 540, y: 1700, s: 1.8, t, expr: ka > 0 ? 'feliz' : 'neutro', bracoD: 2.3, bracoE: .15, naMaoD: tt => isqueiro(-20, -60, .6, 0, ka, tt) }); cigarro(560 - 40, 1700 - 1.8 * 356, .55, .15, ka > .9, t); });
    },
  },
  { // 7 — o fiscal aparece com a multa: 250 escudos
    de: [4, 7], trans: 'flash', tarja: ['1932–1968', 'A MULTA'], chave: ['MULTA', '250', 'ESCUDOS'], vinheta: .55,
    cam: [[0, 0, 40, 1.08, .02], ['fim', 0, -20, 1.1, -.01]], impactos: p => [[.05, 1.0], [wA(p, 4, '250'), .6]],
    sons: p => [['vila', 0, .3, null, true], ['impacto', .05, .7], ['papel', .3, .6], ['pop', wA(p, 4, '250'), .6]],
    desenha(t, p, pl) {
      camada(.3, () => { ruaLisboa(t, 1150); lavada('#D8342A', .12); }, 4);
      camada(1, () => { pessoa({ ...FISCAL, x: 330, y: 1420, s: 1.15, t, expr: 'bravo', bracoD: 1.7, bracoE: .15 }); multa(720, 820, .95 * pulo(t, .2, .35), .08, seg(t, .25, .7)); });
    },
  },
  { // 8 — médio: o fiscal leva o seu isqueiro
    de: [5, 0], trans: 'chicote', tarja: ['1932–1968', 'O FISCAL'], chave: ['FISCAL', 'ISQUEIRO'],
    cam: [[0, 40, 0, 1.0, .02], ['fim', -30, -10, 1.07, -.01]],
    sons: p => [['passos', 0, .4], ['gaveta', wA(p, 5, 'leva') + .1, .5]],
    desenha(t, p, pl) {
      const kl = eInOut(seg(t, wA(pl, 5, 'leva'), wA(pl, 5, 'leva') + .5));
      camada(.3, () => ruaLisboa(t, 1150), 3);
      camada(1, () => {
        pessoa({ ...VOCE_PT, x: 760, y: 1380, s: 1.15, t, vira: -1, expr: kl > .5 ? 'triste' : 'assustado', bracoD: lerp(1.6, .2, kl), bracoE: .15, naMaoD: kl < .5 ? (tt => isqueiro(0, -40, .45, 0, 0, tt)) : null });
        pessoa({ ...FISCAL, x: 330, y: 1380, s: 1.15, t, expr: 'mal', bracoD: lerp(.2, 1.6, eOut(seg(t, 0, .4))) * (1 - kl * .4), bracoE: .15, naMaoD: kl >= .5 ? (tt => isqueiro(0, -40, .45, 0, 0, tt)) : null });
      });
    },
  },
  { // 9 — muito aberto: a fábrica de fósforos nacionais e a caixa gigante
    de: [6, 0], tarja: ['1932–1968', 'FÓSFOROS NACIONAIS'], chave: ['FÓSFOROS', 'NACIONAIS', 'PROTEGER'],
    cam: [[0, 0, -60, 1.0, 0], ['fim', 0, 10, 1.06, .01]], impactos: p => [[wA(p, 6, 'fósforos'), .5]],
    sons: p => [['vento', 0, .3, null, true], ['pop', wA(p, 6, 'fósforos'), .6]],
    desenha(t, p, pl) {
      camada(.1, () => ceuG('#8CC4E8', '#F6E6C0', -300, 1200));
      camada(.45, () => { chao(1180, '#B9A58A'); fabrica(540, 1190, 1.1, t); });
      camada(1, () => escalaEm(540, 1100, pulo(t, wA(pl, 6, 'fósforos') - .05, .35), () => caixaFosforos(540, 1100, 1.25, -.05)));
    },
  },
  { // 10 — perto: o vizinho acende no fósforo e sorri
    de: [7, 0], trans: 'chicote', tarja: ['1932–1968', 'SEU VIZINHO'], chave: ['VIZINHO', 'FÓSFORO', 'SORRI'],
    cam: [[0, -30, 20, 1.0, -.02], ['fim', 20, -20, 1.09, .01]],
    sons: p => [['vila', 0, .3, null, true], ['isqueiro', wA(p, 7, 'acende'), .45]],
    desenha(t, p, pl) {
      const ka = seg(t, wA(pl, 7, 'acende'), wA(pl, 7, 'acende') + .15);
      camada(.3, () => { ruaLisboa(t, 1150); }, 4);
      camada(1, () => { pessoa({ ...VIZINHO, x: 520, y: 1700, s: 1.8, t, expr: t > wA(pl, 7, 'sorri') ? 'alegre' : 'sorriso', bracoD: 2.3, bracoE: .15, naMaoD: tt => fosforo(-10, -100, .9, .2, ka, tt) }); cigarro(520 - 40, 1700 - 1.8 * 356, .55, .15, ka > .9, t); });
    },
  },
  { // 11 — médio: o vizinho e a caixa de fósforos; "EM DIA"
    de: [7, 7], trans: 'zoom', tarja: ['1932–1968', 'ESSE ESTÁ EM DIA'], chave: ['DIA'],
    cam: [[0, 0, 20, 1.0, 0], ['fim', 0, -10, 1.07, 0]], impactos: p => [[wA(p, 7, 'dia'), .6]],
    sons: p => [['vila', 0, .3, null, true], ['carimbo', wA(p, 7, 'dia') - .03, .7]],
    desenha(t, p, pl) {
      camada(.3, () => ruaLisboa(t, 1180), 3);
      camada(1, () => pessoa({ ...VIZINHO, x: 420, y: 1380, s: 1.15, t, expr: 'alegre', bracoD: 1.9, bracoE: .15, naMaoD: tt => caixaFosforos(40, -60, .4, -.1) }));
    },
    frente(t, p, pl) { carimbo('EM DIA', 760, 700, t, wA(pl, 7, 'dia'), { size: 120, rot: -.08 }); },
  },
  { // 12 — aberto: o jornal chega à mesa do censor
    de: [8, 0], trans: 'chicoteV', tarja: ['1933–1974', 'A CENSURA'], chave: ['JORNAL', 'CENSOR'], vinheta: .55,
    cam: [[0, 0, -30, 1.0, -.01], ['fim', 0, 20, 1.08, .01]],
    sons: p => [['jornal', .05, .5], ['relogio', 0, .25, null, true]],
    desenha(t, p, pl) {
      camada(.25, () => { paredeTabuas('#B8A888'); pisoMadeira('#6A4A34', 1300); lampada(540, 300, t, 1); }, 2);
      camada(1, () => { pessoa({ ...CENSOR, x: 540, y: 1250, s: 1.05, t, semPernas: true, expr: t > wA(pl, 8, 'censor') ? 'mal' : 'neutro', bracoE: .9, bracoD: .9 }); mesaLonga(1150, '#5A3A26'); jornalPT(lerp(-200, 540, eOut(seg(t, 0, .5))), 1080, .42, -.12); });
    },
  },
);
