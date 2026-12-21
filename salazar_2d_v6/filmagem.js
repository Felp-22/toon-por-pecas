'use strict';
// Filmagem v6 "câmera" (Felipe, 18/12): mesmo motor do molde (personagens, traço, cores, fonte, legenda, tarja, área segura/PALCO),
// filmagem nova: câmera por quadros-chave por plano, camadas com paralaxe, desfoque, transições com movimento, tremida e tranco.
// Carrega depois de motor.js/ajudantes.js e antes de planos_v6.js. Substitui desenhaQuadro, legenda e montarCues do motor.

const ANC = { x: 540, y: 1300 };      // âncora do zoom (perto do chão, regra da área segura)
const TR_A = .12, TR_B = .14;         // transição: 0,26 s em volta do corte
let CAM = { x: 0, y: 0, z: 1, r: 0, sx: 0, sy: 0, sr: 0 };
let PL_ATUAL = null;

// ---------- câmera por quadros-chave: [tempo, x, y, zoom, giro] ----------
// tempo: número (s no plano; negativo = a partir do fim) ou função (pl) => s (ex.: pl => pl.w(5, 16))
function tempoK(v, pl) { if (v === 'fim') return pl.dur; const x = typeof v === 'function' ? v(pl) : v; return x < 0 ? pl.dur + x : x; }
function camEm(pl, t) {
  const ks = (pl.cam || [[0, 0, 0, 1, 0]]).map(k => [tempoK(k[0], pl), k[1] || 0, k[2] || 0, k[3] ?? 1, k[4] || 0]);
  let a = ks[0], b = ks[0], u = 0;
  if (t >= ks[ks.length - 1][0]) a = b = ks[ks.length - 1];
  else for (let i = 0; i < ks.length - 1; i++) if (t >= ks[i][0] && t < ks[i + 1][0]) { a = ks[i]; b = ks[i + 1]; u = (t - a[0]) / Math.max(.001, b[0] - a[0]); break; }
  const e = (pl.camCurva || eInOut)(clamp(u));
  const z = clamp(lerp(a[3], b[3], e), 1, ZOOM_MAX);
  // tremida/tranco: impactos (tempos do plano) com força que cai em ~0,3 s
  let f = 0; for (const im of (pl.impactos ? pl.impactos(pl) : [])) { const [ti, forca = 1] = Array.isArray(im) ? im : [im, 1]; const dt = t - ti; if (dt >= 0 && dt < .45) f += forca * Math.pow(1 - dt / .45, 2); }
  const T = pl.ini + t;
  return { x: lerp(a[1], b[1], e), y: lerp(a[2], b[2], e), z, r: lerp(a[4], b[4], e),
    sx: ruido(T * 41) * 26 * f, sy: ruido(T * 47 + 3) * 26 * f + (f > 0 ? 10 * f : 0), sr: ruido(T * 33 + 7) * .012 * f };
}
// transformação de uma camada de profundidade d (céu ~0,1; fundo 0,3–0,7; personagens 1; frente 1,3–1,6)
function camT(d) {
  const z = 1 + (CAM.z - 1) * d;
  ctx.translate(ANC.x, ANC.y); ctx.rotate((CAM.r + CAM.sr) * Math.min(d, 1.3)); ctx.scale(z, z);
  ctx.translate(-ANC.x - (CAM.x + CAM.sx) * d, -ANC.y - (CAM.y + CAM.sy) * d);
}
// canvases auxiliares (mesmo tamanho do quadro)
const POOL = {};
function tela(nome) { let c = POOL[nome]; const w = Math.round(W * ESC), h = Math.round(H * ESC); if (!c || c.width !== w) { c = POOL[nome] = document.createElement('canvas'); c.width = w; c.height = h; } return c; }
let NIVEL_DESF = 0;
// desenha uma camada; desf > 0 = fora de foco (px de desfoque na escala 1)
function camada(d, fn, desf = 0) {
  if (!desf || desf < .5) { ctx.save(); camT(d); fn(); ctx.restore(); return; }
  const c = tela('desf' + (NIVEL_DESF++)), g = c.getContext('2d'), velho = ctx;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(velho.getTransform()); g.globalAlpha = 1; g.filter = 'none';
  ctx = g; ctx.save(); camT(d); try { fn(); } finally { ctx.restore(); ctx = velho; NIVEL_DESF--; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${(desf * ESC).toFixed(1)}px)`; ctx.drawImage(c, 0, 0); ctx.restore();
}
// fundo sólido que cobre tudo (independe da câmera)
function fundoCor(c) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = c; ctx.fillRect(0, 0, W * ESC, H * ESC); ctx.restore(); }
// luz colorida por cima do quadro (ex.: vermelho no susto)
function lavada(cor, a) { if (a <= .001) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a); ctx.fillStyle = cor; ctx.fillRect(0, 0, W * ESC, H * ESC); ctx.restore(); }

// ---------- um plano inteiro num contexto ----------
function rendePlano(pl, T, g) {
  const velho = ctx; ctx = g;
  ctx.setTransform(ESC, 0, 0, ESC, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  const t = Math.max(0, T - pl.ini), p = clamp(t / pl.dur);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  CAM = camEm(pl, t); PL_ATUAL = pl;
  ctx.save(); palco(); pl.desenha(t, p, pl); ctx.restore();
  if (pl.frente) { ctx.save(); palco(); pl.frente(t, p, pl); ctx.restore(); } // placas fixas, dentro da área segura
  ctx.setTransform(ESC, 0, 0, ESC, 0, 0); vinheta(pl.vinheta ?? .42);
  ctx = velho;
}
// ---------- transições ----------
function combina(tipo, k, A, B) {
  const w = A.width, h = A.height, e = eInOut(k), pico = Math.sin(k * Math.PI);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
  const borrao = (img, dx, dy, b, vx, vy) => { // borrão de movimento: cópias na direção do movimento
    ctx.filter = b > .5 ? `blur(${b.toFixed(1)}px)` : 'none';
    for (let i = -2; i <= 2; i++) { ctx.globalAlpha = i === 0 ? 1 : .35; ctx.drawImage(img, dx + vx * i, dy + vy * i); }
    ctx.globalAlpha = 1; ctx.filter = 'none';
  };
  if (tipo === 'chicote' || tipo === 'chicoteV') {
    const v = tipo === 'chicoteV', L = v ? h : w, off = e * L, b = pico * 14 * ESC, s = pico * 26 * ESC;
    if (v) { borrao(A, 0, off, b, 0, s); borrao(B, 0, off - L, b, 0, s); } else { borrao(A, -off, 0, b, s, 0); borrao(B, L - off, 0, b, s, 0); }
  } else if (tipo === 'zoom') {
    const sa = 1 + e * .6, sb = .82 + e * .18;
    ctx.save(); ctx.translate(w / 2, h * .55); ctx.scale(sa, sa); ctx.translate(-w / 2, -h * .55); ctx.globalAlpha = 1 - e; ctx.filter = `blur(${(e * 18 * ESC).toFixed(1)}px)`; ctx.drawImage(A, 0, 0); ctx.restore();
    ctx.save(); ctx.translate(w / 2, h * .55); ctx.scale(sb, sb); ctx.translate(-w / 2, -h * .55); ctx.globalAlpha = e; ctx.filter = `blur(${((1 - e) * 12 * ESC).toFixed(1)}px)`; ctx.drawImage(B, 0, 0); ctx.restore();
  } else { // flash (branco) ou flashQuente
    ctx.drawImage(k < .5 ? A : B, 0, 0);
    ctx.globalAlpha = Math.pow(pico, .7) * .92; ctx.fillStyle = tipo === 'flashQuente' ? '#FFE2A8' : '#FFFFFF'; ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

// ---------- quadro ----------
function planoEm(T) { let i = PLANOS_CALC.findIndex(p => T >= p.ini && T < p.fim); if (i < 0) i = PLANOS_CALC.length - 1; return i; }
function desenhaQuadro(T) {
  const i = planoEm(T), pl = PLANOS_CALC[i], nx = PLANOS_CALC[i + 1];
  let a = -1, b = -1;
  if (pl.trans && i > 0 && T < pl.ini + TR_B) { a = i - 1; b = i; } else if (nx && nx.trans && T >= nx.ini - TR_A) { a = i; b = i + 1; }
  if (a >= 0) {
    const PB = PLANOS_CALC[b], k = clamp((T - (PB.ini - TR_A)) / (TR_A + TR_B));
    const A = tela('trA'), B = tela('trB');
    rendePlano(PLANOS_CALC[a], T, A.getContext('2d')); rendePlano(PB, T, B.getContext('2d'));
    combina(PB.trans, k, A, B);
  } else {
    const c = tela('unico'); rendePlano(pl, T, c.getContext('2d'));
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0); ctx.restore();
  }
  ctx.setTransform(ESC, 0, 0, ESC, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  tarjaV6(pl);
  legenda(T, pl);
  if (window.GUIA) guiaArea();
}
// tarja em todo plano: nome • país | ano | rótulo curto que muda com a cena (na roleta, sem o nome para não estragar a surpresa)
function tarjaV6(pl) {
  if (!pl.tarja) return; const [ano, rot] = pl.tarja;
  const itens = [...(pl.tarjaSemNome ? [] : [[TARJA_NOME, 26, 'rgba(24,16,12,.92)', '#fff', OURO]]), ...(ano ? [[ano, 26, OURO, ESCURO]] : []), ...(rot ? [[rot, 22, 'rgba(24,16,12,.88)', '#fff']] : [])];
  const larg = itens.map(([s2, sz]) => larguraTexto(s2, sz, 'Oswald', 700, 1.5) + sz * 1.4), gap = 12, tot = larg.reduce((x, y) => x + y, 0) + gap * (larg.length - 1);
  const k = Math.min(1, (W - AREA.esq - AREA.dir - 20) / tot), cx0 = (AREA.esq + W - AREA.dir) / 2;
  ctx.save(); ctx.translate(cx0, TARJA_Y); ctx.scale(k, k); ctx.translate(-W / 2, -TARJA_Y); let x = W / 2 - tot / 2;
  itens.forEach(([s2, sz, fundo, cor, borda], j) => { const cx = x + larg[j] / 2; ctx.save(); ctx.translate(cx - W / 2, 0); pilula(s2, TARJA_Y, sz, fundo, cor, borda); ctx.restore(); x += larg[j] + gap; });
  ctx.restore();
}
// legenda segue a voz, não o plano (sem o filtro "só a fala deste plano")
function legenda(T, pl) {
  if (pl.semLegenda) return;
  const g = GRUPOS.find(g => T >= g.s - .04 && T < g.fim); if (!g) return;
  const pg = PLANOS_CALC[planoEm(g.s + .01)];
  const chaves = [...(pl.chave || []), ...(pg.chave || [])].map(normalV6), k = seg(T, g.s - .04, g.s + .1), sc = lerp(.82, 1, eBack(k));
  const y = LEG.y, size = LEG.size, lx = LEG.x;
  const fit = legFit(g.ws.map(w => w.w.toUpperCase()), size);
  escalaEm(lx, y, sc * fit, () => linhaCores(g.ws.map(w => ({ s: w.w.toUpperCase(), cor: chaves.includes(normalV6(w.w)) ? LARANJA : '#fff' })), lx, y, { size, contorno: 17, peso: 700 }));
}
function normalV6(w) { return w.toUpperCase().replace(/[.,?!;:…"“”]/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
// sons: [nome, t, vol, dur, amb]; "vupt" automático em cada transição com movimento; amb = ambiente (30–35 dB abaixo da voz no mix)
function montarCues() {
  const cues = [];
  PLANOS_CALC.forEach(p => {
    (p.sons ? p.sons(p) : []).forEach(([nome, t, vol = .7, dur = null, amb = false]) => cues.push({ nome, t: +(p.ini + t).toFixed(3), vol, dur: dur ?? (amb ? +(p.dur - t + .25).toFixed(2) : null), amb }));
    if (p.trans && p.trans !== 'corte' && !p.semVupt) cues.push({ nome: p.trans.startsWith('flash') ? 'flash' : 'vupt', t: +Math.max(0, p.ini - .14).toFixed(3), vol: .5, dur: null, amb: false });
  });
  return cues.sort((a, b) => a.t - b.t);
}

// último plano pode durar além da voz (placa final de comentário)
const _montarPlanosMolde = montarPlanos;
montarPlanos = function () { _montarPlanosMolde(); const u = PLANOS_CALC[PLANOS_CALC.length - 1]; if (u.fimFixo) { u.fim = u.fimFixo; u.dur = u.fim - u.ini; } };

// fundos do molde mais largos: a câmera anda, gira e o palco mostra até y≈2110 da cena
paredeTabuas = function (c, y0 = 0, y1 = H, larg = 70) {
  const a = y0 <= 0 ? -900 : y0, b = y1 >= H ? H + 900 : y1;
  ctx.fillStyle = c; ctx.fillRect(-900, a, W + 1800, b - a);
  for (let x = -900, i = 0; x < W + 900; x += larg, i++) { ctx.fillStyle = i % 2 ? tom(c, .93) : tom(c, 1.03); ctx.fillRect(x, a, larg, b - a); ctx.fillStyle = tom(c, .78); ctx.fillRect(x + larg - 4, a, 4, b - a); }
};
pisoMadeira = function (c, y0, y1 = H + 900) {
  ctx.fillStyle = c; ctx.fillRect(-900, y0, W + 1800, y1 - y0);
  for (let y = y0, i = 0; y < y1; y += 46 + i * 6, i++) { ctx.fillStyle = tom(c, .8); ctx.fillRect(-900, y, W + 1800, 4); }
};
// fundo do mapa largo: com a câmera longe do centro (planos 5 e 41) sobrava faixa preta na borda
fundoMapa = function (t) { fundoCor('#14223B'); ctx.fillStyle = '#14223B'; ctx.fillRect(-1600, -1600, W + 3200, H + 3200); ctx.strokeStyle = 'rgba(120,160,220,.13)'; ctx.lineWidth = 2; for (let x = -1580; x < W + 1600; x += 60) { P(); ctx.moveTo(x, -1600); ctx.lineTo(x, H + 1600); ctx.stroke(); } for (let y = -1580; y < H + 1600; y += 60) { P(); ctx.moveTo(-1600, y); ctx.lineTo(W + 1600, y); ctx.stroke(); } };
