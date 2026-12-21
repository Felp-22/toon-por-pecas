'use strict';
// Salazar (Portugal): planos 25–37 (sem dormir, Tarrafal, esposa, 36 anos, a cadeira, a licença até 1970, a pergunta, o CTA)
function cruzes(y, n, sem, t, k = 1) { const r = aleat(sem); for (let i = 0; i < n; i++) { const kk = clamp(k * n - i); if (kk <= 0) break; const x = 90 + (i % 8) * 128 + (r() - .5) * 30, yy = y + Math.floor(i / 8) * 110 + (r() - .5) * 16, s = .55 + Math.floor(i / 8) * .12; ctx.save(); ctx.globalAlpha = kk; ctx.translate(x, yy); ctx.scale(s, s); P(); rr(-12, -150, 24, 150, 4); fs('#6A4A2E', 5); P(); rr(-50, -120, 100, 22, 4); fs('#6A4A2E', 5); ctx.restore(); } }

// CTA: cópia do painel do plano 38 do Vargas (2d_vargas/pecas_vargas.js), igual nos 3 vídeos
// botão de seguir do CTA
function botaoSeguir(x, y, s, k, t) {
  if (k <= 0) return; escalaEm(x, y, eBack(clamp(k)) * s * (1 + .04 * Math.sin(t * 6)), () => {
    P(); rr(x - 250 + 8, y - 70 + 12, 500, 140, 70); encher('rgba(0,0,0,.4)'); P(); rr(x - 250, y - 70, 500, 140, 70); fs('#FE2C55', 7);
    P(); ell(x - 165, y, 40, 40); encher('#fff'); P(); ctx.rect(x - 165 - 22, y - 6, 44, 12); ctx.rect(x - 165 - 6, y - 22, 12, 44); encher('#FE2C55');
    texto('SEGUIR', x + 40, y + 4, { size: 76, fonte: 'Anton', cor: '#fff', sombra: false, esp: 4 }); });
}
function setaBaixo(x, y, s, t, k = 1) { if (k <= 0) return; const dy = Math.sin(t * 7) * 18; alfa(clamp(k * 2), () => { ctx.save(); ctx.translate(x, y + dy); ctx.scale(s, s); P(); poly([[-40, -120], [40, -120], [40, 0], [90, 0], [0, 100], [-90, 0], [-40, 0]]); fs(OURO, 8); ctx.restore(); }); }
function cartaMisterio(x, y, t) { ctx.save(); ctx.translate(x, y); P(); rr(-117, -178, 250, 372, 26); encher('rgba(0,0,0,.4)'); P(); rr(-125, -186, 250, 372, 26); fs('#2A0D0B', 6); texto('?', 0, 10, { size: 220, fonte: 'Anton', cor: OURO, sombra: false }); P(); rr(-135, -196, 270, 392, 32); contorno(12, OURO); ctx.restore(); }

PLANOS.push(
  { // 25 — perto: não deixam você dormir; o relógio corre, o guarda bate na grade
    de: [15, 2], tarja: ['PRISÃO DA PIDE', 'SEM DORMIR'], chave: ['DORMIR', 'DIAS'], vinheta: .7,
    cam: [[0, 0, 20, 1.04, .01], ['fim', 0, -10, 1.1, -.02]], impactos: p => [[wA(p, 15, 'dormir'), .7]],
    sons: p => [['relogio', 0, .45, null, true], ['grade', wA(p, 15, 'dormir'), .75]],
    desenha(t, p, pl) {
      const kd = wA(pl, 15, 'dormir');
      camada(.3, () => celaPT(t, .6), 3);
      camada(.7, () => relogio(820, 620, 120, 2 + t * 6));
      camada(1, () => pessoa({ ...PRESO_PT, x: 440, y: 1660, s: 1.7, t, semPernas: true, expr: t > kd && t < kd + .5 ? 'assustado' : 'dormindo', inclina: t > kd && t < kd + .5 ? 0 : .12 }));
      camada(1.2, () => grades(1, 260));
    },
    frente(t, p, pl) { const td = wA(pl, 15, 'dias'); if (t > td - .1) { const n = Math.min(7, 1 + Math.floor((t - td + .1) * 6)); faixaTitulo('DIA ' + n, 540, 520, 1, '#2A2C34'); } },
  },
  { // 26 — muito aberto: o navio leva os presos para longe, no mar
    de: [16, 0], trans: 'chicote', tarja: ['1936–1954', 'OS MAIS PERIGOSOS'], chave: ['PERIGOSOS'],
    cam: [[0, -80, -30, 1.0, -.01], ['fim', 60, 10, 1.06, .01]],
    sons: p => [['vento', 0, .4, null, true]],
    desenha(t, p, pl) {
      camada(.1, () => ceuG('#7A8EA8', '#D8C8A8', -300, 1150));
      camada(.3, () => nuvens(t, [[100, 450, 1.1, 20], [760, 330, .9, 16]]));
      camada(.6, () => mar(1150, t, '#2E5A88'));
      camada(1, () => navio(lerp(300, 720, t / pl.dur), 1170, 1.1, t));
    },
    frente(t, p, pl) { faixaTitulo('PARA CABO VERDE', 540, 520, seg(t, .1, .4), '#2A3A6A'); },
  },
  { // 27 — muito aberto: o campo do Tarrafal no sol
    de: [16, 6], trans: 'zoom', tarja: ['1936–1954', 'TARRAFAL'], chave: ['TARRAFAL'],
    cam: [[0, 0, -60, 1.0, 0], ['fim', 0, 10, 1.07, .01]], impactos: p => [[.05, .6]],
    sons: p => [['vento', 0, .45, null, true], ['impacto', .05, .5]],
    desenha(t, p, pl) {
      camada(.2, () => tarrafal(t, 1200));
      camada(1, () => { for (const [x, f] of [[300, 0], [520, 2]]) pessoa({ ...PRESO_PT, x, y: 1360, s: .75, t, fase: f, semSombra: false }); pessoa({ ...GUARDA_PT, x: 820, y: 1380, s: .85, t }); });
    },
    frente(t, p, pl) { faixaTitulo('TARRAFAL', 540, 520, seg(t, .05, .35), '#B8202C'); },
  },
  { // 28 — perto: a "frigideira", cela de cimento no sol: o campo da morte lenta
    de: [16, 8], tarja: ['1936–1954', 'CAMPO DA MORTE LENTA'], chave: ['MORTE', 'LENTA'], vinheta: .7,
    cam: [[0, 0, 20, 1.02, 0], ['fim', 0, -10, 1.1, .01]],
    sons: p => [['vento', 0, .4, null, true], ['porta', .2, .5]],
    desenha(t, p, pl) {
      camada(.2, () => { ceuG('#F2C87A', '#F6E2B0', -300, 1250); sol(860, 380, 100, t); ctx.fillStyle = '#C9A266'; ctx.fillRect(-800, 1250, W + 1600, 900); });
      camada(1, () => { frigideira(540, 1300, 1.2, t); lavada('#D8742A', .12 + .06 * Math.sin(t * 3)); });
    },
    frente(t, p, pl) { carimbo('MORTE LENTA', 540, 560, t, wA(pl, 16, 'morte'), { size: 100, rot: -.05 }); },
  },
  { // 29 — sóbrio: as cruzes na areia; mais de 30 presos morrem lá
    de: [17, 0], trans: 'flash', tarja: ['1936–1954', 'MORTOS NO TARRAFAL'], chave: ['30', 'MORREM'], vinheta: .6,
    cam: [[0, 0, -20, 1.0, 0], ['fim', 0, 10, 1.05, 0]],
    sons: p => [['vento', 0, .4, null, true], ['sino', wA(p, 17, 'morrem'), .45]],
    desenha(t, p, pl) {
      camada(.15, () => { ceuG('#9A8A78', '#D8C4A0', -300, 1100); });
      camada(.6, () => { ctx.fillStyle = '#B89A68'; ctx.fillRect(-800, 1000, W + 1600, 1000); });
      camada(1, () => cruzes(1060, 32, 9, t, seg(t, 0, 1.2)));
    },
    frente(t, p, pl) { escalaEm(540, 560, pulo(t, wA(pl, 17, '30') - .05, .35), () => placaN(540, 560, 700, [['MAIS DE', 60, false, '#fff'], ['30 PRESOS', 110, true, OURO]])); },
  },
  { // 30 — médio: sua esposa na fronteira, o guarda pede o papel
    de: [18, 0], trans: 'chicote', tarja: ['PORTUGAL', 'SUA ESPOSA'], chave: ['ESPOSA', 'PAÍS'],
    cam: [[0, -30, 10, 1.0, -.01], ['fim', 20, -10, 1.07, .01]],
    sons: p => [['vila', 0, .3, null, true], ['passos', .1, .35], ['papel', wA(p, 18, 'país'), .5]],
    desenha(t, p, pl) {
      camada(.2, () => { ceuG('#9CC8E4', '#F4E7C6', -300, 1200); chao(1200, '#B9A58A'); });
      camada(.6, () => { cancela(760, 1260, 0); placaEstrada(220, 1260, .8, 'FRONTEIRA', t); });
      camada(1, () => { pessoa({ ...ESPOSA_PT, x: 420, y: 1380, s: 1.15, t, expr: 'triste', bracoD: .9, naMaoD: tt => mala(0, 60, .5) }); pessoa({ ...GUARDA_PT, x: 800, y: 1380, s: 1.15, t, vira: -1, bracoD: 1.6, expr: 'bravo' }); });
    },
  },
  { // 31 — detalhe: a autorização do marido, assinada
    de: [18, 9], tarja: ['ESTADO NOVO', 'AUTORIZAÇÃO DO MARIDO'], chave: ['AUTORIZAÇÃO'],
    cam: [[0, 0, 30, 1.0, .02], ['fim', 0, -20, 1.08, -.01]],
    sons: p => [['papel', 0, .5], ['giz', .25, .45]],
    desenha(t, p, pl) {
      camada(.2, () => mesaCima('#7A5034'));
      camada(1, () => { autorizacao(540, 820, 1.2, -.04, seg(t, .2, .9)); lapis(560 + lerp(-200, 160, seg(t, .2, .9)), 1080, 1.1, .5); });
    },
  },
  { // 32 — médio: Salazar no gabinete; o calendário corre de 1932 até 1968
    de: [19, 0], trans: 'zoom', tarja: ['1932–1968', '36 ANOS NO PODER'], chave: ['36', 'ANOS', 'MANDA'], vinheta: .55,
    cam: [[0, 0, 30, 1.0, 0], ['fim', 0, -10, 1.07, 0]], impactos: p => [[wA(p, 19, 'anos'), .5]],
    sons: p => [['relogio', 0, .4, wA(p, 19, 'anos') + .2], ['pop', wA(p, 19, 'anos'), .6]],
    desenha(t, p, pl) {
      const ano = Math.round(lerp(1932, 1968, seg(t, 0, wA(pl, 19, 'anos') + .2))), vir = ano < 1968 ? (t * 9) % 1 : 0;
      camada(.25, () => { paredeTabuas('#8A6A4A'); pisoMadeira('#5A3A26', 1300); bandeiraPT(110, 360, 260, 170, t); }, 2);
      camada(.7, () => calendario(800, 640, .95, ano, vir));
      camada(1, () => { pessoa({ ...SALAZAR, x: 400, y: 1380, s: 1.2, t, expr: 'mal', bracoE: .15, bracoD: .15 }); });
    },
  },
  { // 33 — a cadeira desmonta: 1968
    de: [19, 5], tarja: ['1968', 'A CADEIRA'], chave: ['CAIR', 'CADEIRA', '68'],
    cam: [[0, 0, 20, 1.02, 0], ['fim', 0, -10, 1.1, .02]], impactos: p => [[wA(p, 19, 'cadeira'), 1.1]],
    sons: p => [['madeira', wA(p, 19, 'cadeira') - .05, .85], ['impacto', wA(p, 19, 'cadeira'), .6]],
    desenha(t, p, pl) {
      const kc = seg(t, wA(pl, 19, 'cair'), wA(pl, 19, 'cadeira'));
      camada(.2, () => { ceuG('#9CC8E4', '#F4E7C6', -300, 1150); chao(1150, '#8FAE6A'); }, 2);
      camada(1, () => { cadeiraLona(540, 1320, 1.4, kc); pessoa({ ...SALAZAR_VELHO, x: 500 + kc * 20, y: 1320 - 120 * (1 - kc) + kc * 40, s: 1.0, t, semPernas: kc > .5, rot: kc * .9, expr: kc > .3 ? 'assustado' : 'neutro', bracoE: lerp(.4, 2.4, kc), bracoD: lerp(.4, 2.4, kc), semSombra: true }); });
    },
    frente(t, p, pl) { caixaAno('1968', t, wA(pl, 19, '68') - .05, 520); },
  },
  { // 34 — médio: você, mais velho, ainda com a licença do isqueiro
    de: [20, 0], trans: 'chicote', tarja: ['1970', 'E O ISQUEIRO?'], chave: ['LICENÇA', 'ISQUEIRO'],
    cam: [[0, 20, 20, 1.0, .01], ['fim', -20, -10, 1.07, -.01]],
    sons: p => [['vila', 0, .3, null, true], ['papel', .2, .45]],
    desenha(t, p, pl) {
      camada(.3, () => ruaLisboa(t, 1180), 3);
      camada(1, () => { pessoa({ ...VOCE_VELHO, x: 380, y: 1380, s: 1.1, t, expr: 'neutro', bracoD: 1.4, bracoE: .15 }); licenca(760, 900, .6, .08, 1, t, 1); });
    },
    frente(t, p, pl) { interrogacao(760, 600, t, wA(pl, 20, 'isqueiro') - .1, .7); },
  },
  { // 35 — o ano bate: 1970
    de: [20, 5], tarja: ['1970', 'ATÉ 1970'], chave: ['1970', 'DURA'], vinheta: .55,
    cam: [[0, 0, 30, 1.0, -.02], ['fim', 0, -10, 1.08, .01]], impactos: p => [[wA(p, 20, '1970'), .9]],
    sons: p => [['relogio', 0, .35, wA(p, 20, '1970')], ['impacto', wA(p, 20, '1970'), .7]],
    desenha(t, p, pl) {
      const ano = Math.round(lerp(1940, 1970, seg(t, 0, wA(pl, 20, '1970')))), vir = ano < 1970 ? (t * 9) % 1 : 0;
      camada(.15, () => raiosG(540, 820, t * .12, 18, '#0A4A2A', '#046A38'));
      camada(1, () => calendario(540, 760, 1.3, ano, vir));
    },
    frente(t, p, pl) { faixaTitulo('A LICENÇA DUROU ATÉ 1970', 540, 1180, seg(t, wA(pl, 20, '1970') - .05, wA(pl, 20, '1970') + .25), '#B8202C'); },
  },
  { // 36 — perto: você, de frente, e a pergunta
    de: [21, 0], trans: 'zoom', tarja: ['', 'VOCÊ SOBREVIVERIA?'], chave: ['SOBREVIVERIA'], vinheta: .6,
    cam: [[0, 0, 20, 1.02, 0], ['fim', 0, -20, 1.1, 0]],
    sons: p => [['vupt', wA(p, 21, 'sobreviveria?') - .1, .4]],
    desenha(t, p, pl) {
      camada(.2, () => { raiosG(540, 800, t * .15, 18, '#86170F', '#9E2216'); brilho(540, 760, 620, 'rgba(255,160,80,1)', .35); });
      camada(1, () => pessoa({ ...VOCE_PT, x: 540, y: 1700, s: 1.8, t, expr: 'assustado', olhar: [0, 0], bracoE: .15, bracoD: .15 }));
    },
    frente(t, p, pl) { interrogacao(850, 560, t, wA(pl, 21, 'sobreviveria?'), 1); interrogacao(230, 640, t, wA(pl, 21, 'sobreviveria?') + .15, .7); },
  },
  { // 37 — CTA: SEGUE PRA VER O PRÓXIMO, seta e botão de seguir até o último quadro (dentro da área segura)
    de: [22, 0], fimFixo: TEMPOS.duracao, trans: 'chicote', tarja: ['', 'PRÓXIMO VÍDEO'], tarjaSemNome: true, chave: ['SEGUE', 'PRÓXIMO'], vinheta: .55,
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
