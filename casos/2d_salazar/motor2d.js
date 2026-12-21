/* Motor 2D do Salazar (código nosso, ESTILO_V6): câmera por quadros-chave, camadas com paralaxe e foco,
   transições chicote / zoom / flash, tremida nos impactos, tarja em todo plano, legenda que segue a voz e o CTA.
   Tela 1080 x 1920. Área segura: x 70-1025 de y 250 a 1110; x 70-887 de y 1110 a 1500. */
import { desenharPessoa, rng, elipse, retRed, contorno, TINTA } from './pessoa.js';
export { rng, elipse, retRed, contorno, TINTA, desenharPessoa };
export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const sai = (x) => 1 - Math.pow(1 - clamp(x), 3);           /* desacelera */
export const entra = (x) => Math.pow(clamp(x), 3);
export const mola = (x) => { x = clamp(x); return 1 - Math.cos(x * Math.PI * 3.2) * Math.exp(-x * 5.5); }; /* passa e volta */
export const lerp = (a, b, k) => a + (b - a) * k;
/* rampa: 0 antes de a, 1 depois de b, suave no meio */
export const rampa = (t, a, b, f = suave) => f((t - a) / (b - a));
export const FONTE = 'Impact, "Arial Narrow Bold", sans-serif';
export const LARANJA = '#ffa21f';

export function tela(w = W, h = H) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* ---------------- câmera ---------------- */
/* chaves: [[t, x, y, zoom, giro], ...] em tempo local do plano. Entre chaves: suave. */
export function camera(chaves, t) {
  if (!chaves || !chaves.length) return { x: 0, y: 0, z: 1, r: 0 };
  if (t <= chaves[0][0]) return de(chaves[0]);
  for (let i = 0; i < chaves.length - 1; i++) {
    const a = chaves[i], b = chaves[i + 1];
    if (t < b[0]) { const k = suave((t - a[0]) / (b[0] - a[0])); return { x: lerp(a[1], b[1], k), y: lerp(a[2], b[2], k), z: lerp(a[3] ?? 1, b[3] ?? 1, k), r: lerp(a[4] || 0, b[4] || 0, k) }; }
  }
  return de(chaves[chaves.length - 1]);
}
const de = (a) => ({ x: a[1], y: a[2], z: a[3] ?? 1, r: a[4] || 0 });

/* ---------------- camadas ---------------- */
/* ponto do zoom: centro em x, altura do chão (AREA_SEGURA: zoom com o ponto na altura do chão) */
export const ANCORA = { x: 540, y: 1300 };
let _foco = null;
/* desenha fn(ctx) numa camada de profundidade d (céu 0,1 · fundo 0,3-0,7 · personagem 1 · frente 1,3-1,6).
   desfoque em px (0 = nítido). ancora opcional. */
export function camada(ctx, cam, d, fn, desfoque = 0, ancora = ANCORA) {
  const alvo = desfoque > 0 ? (_foco || (_foco = tela())).getContext('2d') : ctx;
  if (desfoque > 0) { alvo.setTransform(1, 0, 0, 1, 0, 0); alvo.clearRect(0, 0, W, H); }
  alvo.save();
  if (desfoque > 0) alvo.setTransform(ctx.getTransform());
  const S = 1 + (cam.z - 1) * d;
  alvo.translate(ancora.x, ancora.y); alvo.rotate(cam.r * Math.min(1, d)); alvo.scale(S, S); alvo.translate(-ancora.x - cam.x * d, -ancora.y - cam.y * d);
  fn(alvo);
  alvo.restore();
  if (desfoque > 0) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${desfoque}px)`; ctx.drawImage(_foco, 0, 0); ctx.restore(); }
}

/* pessoa em pé com os pés em (x, y) e altura h px (1000 unidades da figura). flip = olha para o outro lado. */
export function pessoa(c, o, a, x, y, h, { flip = false, rot = 0 } = {}) {
  const k = h / 1000; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(flip ? -k : k, k); c.translate(-250, -975);
  desenharPessoa(c, o, a || {}); c.restore();
}
/* pernas de quem está sentado (de frente): coxas curtas e canelas até o chão em yChao (coordenadas da figura) */
export function pernasSentado(c, cor, yChao = 975) {
  c.fillStyle = cor;
  for (const s of [-1, 1]) { retRed(c, 250 + s * 58 - 50, 600, 100, 110, 24); c.fill(); contorno(c, 3.5); retRed(c, 250 + s * 58 - 44, 680, 88, yChao - 700, 12); c.fill(); contorno(c, 3.5); }
  c.fillStyle = '#16120f'; for (const s of [-1, 1]) { elipse(c, 250 + s * 62, yChao - 10, 54, 26); c.fill(); }
}
/* piscar natural: fecha por 0,12 s a cada ~3 s (semente muda a fase) */
export function piscar(t, seed = 1) { const p = (t + (seed * 0.37) % 3) % 3.1; return p < 0.06 ? p / 0.06 : p < 0.12 ? 1 - (p - 0.06) / 0.06 : 0; }
/* boca falando entre a e b */
export function falar(t, a, b) { if (t < a || t > b) return 0; return 0.25 + 0.55 * Math.abs(Math.sin((t - a) * 17)) * (0.6 + 0.4 * Math.sin((t - a) * 5.3)); }

/* ---------------- desenho comum ---------------- */
export function caixa(c, x, y, w, h, cor, r = 8, lw = 4) { retRed(c, x, y, w, h, r); c.fillStyle = cor; c.fill(); if (lw) contorno(c, lw); }
export function texto(c, s, x, y, tam, cor = '#fff', { fonte = FONTE, alinha = 'center', base = 'middle', borda = 0, corBorda = '#1a0d08', larg = 0, peso = '' } = {}) {
  c.save(); c.font = `${peso} ${tam}px ${fonte}`; c.textAlign = alinha; c.textBaseline = base;
  if (larg) { const m = c.measureText(s).width; if (m > larg) { c.font = `${peso} ${Math.floor(tam * larg / m)}px ${fonte}`; } }
  if (borda) { c.lineJoin = 'round'; c.lineWidth = borda; c.strokeStyle = corBorda; c.strokeText(s, x, y); }
  c.fillStyle = cor; c.fillText(s, x, y); c.restore();
}
/* carimbo inclinado que bate: k = 0..1 do tempo desde a batida */
export function carimbo(c, s, x, y, tam, cor, idade, giro = -0.12, linhas = null) {
  if (idade < 0) return; const e = idade < 0.12 ? 1.8 - 0.8 * (idade / 0.12) : 1;
  c.save(); c.translate(x, y); c.rotate(giro); c.scale(e, e); c.globalAlpha = clamp(idade / 0.05);
  c.font = `${tam}px ${FONTE}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const ls = linhas || [s]; const w = Math.max(...ls.map(l => c.measureText(l).width)) + tam * 0.7, h = ls.length * tam * 1.05 + tam * 0.4;
  c.lineWidth = tam * 0.09; c.strokeStyle = cor; retRed(c, -w / 2, -h / 2, w, h, tam * 0.15); c.stroke();
  retRed(c, -w / 2 + tam * 0.12, -h / 2 + tam * 0.12, w - tam * 0.24, h - tam * 0.24, tam * 0.1); c.lineWidth = tam * 0.035; c.stroke();
  c.fillStyle = cor; ls.forEach((l, i) => c.fillText(l, 0, (i - (ls.length - 1) / 2) * tam * 1.05 + tam * 0.04));
  c.restore();
}
/* chama com halo (isqueiro / fósforo) */
export function chama(c, x, y, s, t, halo = true) {
  if (halo) { const g = c.createRadialGradient(x, y - 20 * s, 2, x, y - 20 * s, 160 * s); g.addColorStop(0, 'rgba(255,220,140,0.55)'); g.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = g; c.fillRect(x - 170 * s, y - 190 * s, 340 * s, 340 * s); }
  const f = 1 + 0.12 * Math.sin(t * 31) + 0.06 * Math.sin(t * 53);
  c.save(); c.translate(x, y); c.scale(s, s * f);
  c.fillStyle = '#ff8a1c'; c.beginPath(); c.moveTo(0, -62); c.bezierCurveTo(22, -30, 20, 0, 0, 4); c.bezierCurveTo(-20, 0, -22, -30, 0, -62); c.fill();
  c.fillStyle = '#ffd34a'; c.beginPath(); c.moveTo(0, -40); c.bezierCurveTo(12, -20, 11, -2, 0, 2); c.bezierCurveTo(-11, -2, -12, -20, 0, -40); c.fill();
  c.fillStyle = '#fff6d0'; elipse(c, 0, -8, 5, 9); c.fill(); c.restore();
}
/* raios de fundo (sol / gancho) */
export function raios(c, cx, cy, n, cor1, cor2, giro = 0, R = 2600) {
  c.fillStyle = cor1; c.fillRect(-300, -300, W + 600, H + 600); c.fillStyle = cor2;
  for (let i = 0; i < n; i++) { const a = giro + i * Math.PI * 2 / n; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.lineTo(cx + Math.cos(a + Math.PI / n) * R, cy + Math.sin(a + Math.PI / n) * R); c.closePath(); c.fill(); }
}
export function vinheta(c, forca = 0.55, cor = '0,0,0') { const g = c.createRadialGradient(W / 2, H * 0.42, H * 0.25, W / 2, H * 0.45, H * 0.78); g.addColorStop(0, `rgba(${cor},0)`); g.addColorStop(1, `rgba(${cor},${forca})`); c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600); }
/* mão (de frente, punho para baixo-direita), em coordenadas próprias: palma em (0,0), tamanho s */
export function mao(c, x, y, s, pele, ang = 0, manga = null, fechada = true) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  if (manga) { caixa(c, -46, 30, 92, 260, manga, 26, 4); c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(-42, 34, 84, 14); }
  c.fillStyle = pele; elipse(c, 0, 0, 48, 46); c.fill(); contorno(c, 4);
  if (fechada) { c.strokeStyle = 'rgba(80,40,30,0.55)'; c.lineWidth = 3; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 15, -24); c.lineTo(i * 15, 6); c.stroke(); } }
  else for (let i = -1; i <= 2; i++) { c.fillStyle = pele; elipse(c, i * 20 - 6, -52, 10, 26, i * 0.12); c.fill(); contorno(c, 3); }
  c.fillStyle = pele; elipse(c, -44, -10, 13, 26, 0.7); c.fill(); contorno(c, 3);
  c.restore();
}
/* isqueiro de metal com tampa (aberto = tampa para trás) */
export function isqueiro(c, x, y, s, aberto = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  caixa(c, -28, -40, 56, 80, '#c9ccd2', 8, 3.5); c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(-20, -34, 8, 66);
  c.save(); c.translate(26, -40); c.rotate(-aberto * 2.2); caixa(c, -54, -34, 56, 34, '#b8bcc4', 7, 3.5); c.restore();
  if (aberto > 0.5) { caixa(c, -12, -58, 24, 20, '#8a8e96', 3, 3); }
  c.restore();
}

/* ---------------- tremida ---------------- */
export function tremida(t, impactos) {
  let dx = 0, dy = 0, r = 0;
  for (const [t0, f] of impactos) { const k = t - t0; if (k < 0 || k > 0.4) continue; const a = f * Math.exp(-k * 11); dx += Math.sin(k * 90) * 26 * a; dy += Math.cos(k * 77) * 20 * a; r += Math.sin(k * 60) * 0.012 * a; }
  return { dx, dy, r };
}

/* ---------------- tarja ---------------- */
/* gancho: título grande em duas linhas (QUEM MANDA / NA SUA VIDA?); depois: três pílulas numa linha em y 280 */
export function tituloGancho(c, alfa = 1, y = 360) {
  c.save(); c.globalAlpha = alfa;
  texto(c, 'QUEM MANDA', 540, y, 132, '#ffffff', { borda: 16, larg: 880 });
  texto(c, 'NA SUA VIDA?', 540, y + 130, 132, LARANJA, { borda: 16, larg: 880 });
  c.restore();
}
export function pilulas(c, itens, y = 280) {
  /* itens: [{ s, estilo: 'contorno' | 'cheia' | 'escura' }] centrados entre x 70 e 1025 */
  c.save(); let tam = 36; c.font = `${tam}px ${FONTE}`;
  const pad = 22, esp = 12; const larg = () => itens.reduce((s, p) => s + c.measureText(p.s).width + pad * 2, 0) + esp * (itens.length - 1);
  let L = larg(); if (L > 930) { tam = Math.floor(tam * 930 / L); c.font = `${tam}px ${FONTE}`; L = larg(); }
  let x = 547.5 - L / 2; const h = tam * 1.5;
  c.textBaseline = 'middle'; c.textAlign = 'center';
  for (const p of itens) {
    const w = c.measureText(p.s).width + pad * 2;
    retRed(c, x, y - h / 2, w, h, h / 2);
    if (p.estilo === 'cheia') { c.fillStyle = LARANJA; c.fill(); c.lineWidth = 4; c.strokeStyle = '#1a0d08'; c.stroke(); c.fillStyle = '#1a0d08'; }
    else if (p.estilo === 'escura') { c.fillStyle = 'rgba(20,12,8,0.88)'; c.fill(); c.fillStyle = '#ffffff'; }
    else { c.fillStyle = 'rgba(20,12,8,0.82)'; c.fill(); c.lineWidth = 4; c.strokeStyle = LARANJA; c.stroke(); c.fillStyle = '#ffffff'; }
    c.fillText(p.s, x + w / 2, y + 2); x += w + esp;
  }
  c.restore();
}

/* ---------------- legenda ---------------- */
export const LEG = { x: 478.5, y: 1440, larg: 780, size: 88, maxChars: 15, maxPalavras: 3, ligacao: ['de', 'do', 'da', 'um', 'uma', 'a', 'o', 'e', 'em', 'na', 'no', 'com', 'se', 'que', 'pela', 'para', 'pelo', 'os', 'ao'] };
export function blocosLegenda(pal) {
  const out = []; let cur = null;
  for (const [w0, a, b] of pal) {
    const w = w0.toUpperCase(); const limpa = w.replace(/[.,:!]/g, '');
    if (cur && ([...cur.w, limpa].join(' ').length > LEG.maxChars || cur.w.length >= LEG.maxPalavras)) {
      const leva = []; while (cur.w.length > 1 && LEG.ligacao.includes(cur.w[cur.w.length - 1].toLowerCase())) { leva.unshift(cur.w.pop()); cur.ini.pop(); }
      out.push(cur); cur = { w: leva, ini: leva.map(() => a), a: leva.length ? cur.fimLiga : a, b };
    }
    if (!cur) cur = { w: [], ini: [], a, b };
    cur.w.push(limpa); cur.ini.push(a); cur.b = b; cur.fimLiga = a;
    if (/[.,:!?]$/.test(w0)) { out.push(cur); cur = null; }
  }
  if (cur) out.push(cur);
  for (let i = 0; i < out.length; i++) out[i].ate = i + 1 < out.length ? Math.min(out[i + 1].a, out[i].b + 0.6) : out[i].b + 5;
  return out;
}
export function desenharLegenda(c, blocos, t, chave) {
  const b = blocos.find(x => t >= x.a - 0.03 && t < x.ate); if (!b) return;
  const age = t - b.a; const pop = age < 0.1 ? 0.82 + 0.18 * sai(age / 0.1) : 1;
  let fs = LEG.size; c.save(); c.font = `${fs}px ${FONTE}`;
  const esp = fs * 0.24; const medir = () => b.w.reduce((s, w) => s + c.measureText(w).width, 0) + esp * (b.w.length - 1);
  let L = medir(); if (L > LEG.larg) { fs = Math.floor(fs * LEG.larg / L); c.font = `${fs}px ${FONTE}`; L = medir(); }
  c.translate(LEG.x, LEG.y); c.scale(pop, pop); c.textBaseline = 'middle'; c.textAlign = 'left';
  let x = -L / 2;
  b.w.forEach((w) => {
    const k = chave(w);
    c.lineJoin = 'round'; c.lineWidth = fs * 0.2; c.strokeStyle = '#140a06'; c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = fs * 0.25; c.shadowOffsetY = fs * 0.06;
    c.strokeText(w, x, 0); c.shadowBlur = 0; c.shadowOffsetY = 0; c.fillStyle = k ? LARANJA : '#ffffff'; c.fillText(w, x, 0);
    x += c.measureText(w).width + esp;
  });
  c.restore();
}

/* ---------------- CTA ---------------- */
export function cta(c, t) {
  /* t = tempo desde o começo do CTA */
  const a = sai(t / 0.25);
  c.save(); c.fillStyle = `rgba(0,0,0,${0.6 * a})`; c.fillRect(0, 0, W, H);
  const y0 = 560 + (1 - a) * 40; c.globalAlpha = a;
  texto(c, 'SEGUE PRA VER', 547, y0, 118, '#ffffff', { borda: 16, larg: 900 });
  texto(c, 'O PRÓXIMO', 547, y0 + 132, 118, LARANJA, { borda: 16, larg: 900 });
  const sy = 800 + Math.sin(t * 6) * 10; c.fillStyle = '#ffffff'; c.strokeStyle = '#140a06'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(527, sy); c.lineTo(567, sy); c.lineTo(567, sy + 52); c.lineTo(597, sy + 52); c.lineTo(547, sy + 104); c.lineTo(497, sy + 52); c.lineTo(527, sy + 52); c.closePath(); c.stroke(); c.fill();
  const e = 1 + 0.06 * Math.max(0, Math.sin(t * Math.PI * 2.4)); const bw = 500 * e, bh = 140 * e, by = 1000;
  c.fillStyle = '#140a06'; retRed(c, 547 - bw / 2 - 7, by - bh / 2 - 7, bw + 14, bh + 14, bh / 2 + 7); c.fill();
  c.fillStyle = '#fe2c55'; retRed(c, 547 - bw / 2, by - bh / 2, bw, bh, bh / 2); c.fill();
  texto(c, '+ SEGUIR', 547, by + 3, 76 * e, '#ffffff');
  c.restore();
}

/* ---------------- montagem do filme ---------------- */
/* planos: [{ n, ini, fim, trans, rotulo, desenhar(c, tl, tg) }]; opções: palavras, chave(w), impactos, ctaIni, pilulasFixas, ganchoAte */
export function montar(planos, op) {
  const cv = tela(), ctx = cv.getContext('2d'); document.body.appendChild(cv);
  const A = tela(), B = tela(), SC = tela();
  const blocos = blocosLegenda(op.palavras);
  const DT = 0.25;
  function cena(p, c, t) { c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.save(); p.desenhar(c, t - p.ini, t); c.restore(); }
  function quadro(t) {
    const i = Math.max(0, planos.findIndex(p => t >= p.ini && t < p.fim) === -1 ? planos.length - 1 : planos.findIndex(p => t >= p.ini && t < p.fim));
    const p = planos[i], prev = planos[i - 1], k = (t - p.ini) / DT;
    const s = SC.getContext('2d');
    if (p.trans && prev && k < 1) {
      cena(prev, A.getContext('2d'), t); cena(p, B.getContext('2d'), t);
      s.setTransform(1, 0, 0, 1, 0, 0); s.filter = 'none'; s.globalAlpha = 1; s.fillStyle = '#000'; s.fillRect(0, 0, W, H);
      if (p.trans === 'chicote' || p.trans === 'chicoteV') {
        const v = p.trans === 'chicoteV', e = suave(k), d = (v ? H : W) * 1.0, borrao = 40 * Math.sin(Math.PI * k);
        s.filter = `blur(${borrao}px)`;
        s.drawImage(A, v ? 0 : -e * d, v ? -e * d : 0); s.drawImage(B, v ? 0 : (1 - e) * d, v ? (1 - e) * d : 0);
        s.filter = 'none';
      } else if (p.trans === 'zoom') {
        const e = suave(k);
        if (k < 0.5) { const z = 1 + e * 0.9; s.filter = `blur(${24 * e}px)`; s.globalAlpha = 1; s.drawImage(A, W / 2 - W * z / 2, H * 0.45 - H * z / 2, W * z, H * z); }
        s.globalAlpha = clamp((k - 0.3) / 0.4); const z2 = 1.25 - 0.25 * e; s.filter = `blur(${14 * (1 - e)}px)`; s.drawImage(B, W / 2 - W * z2 / 2, H * 0.45 - H * z2 / 2, W * z2, H * z2);
        s.globalAlpha = 1; s.filter = 'none';
      } else { /* flash */
        s.drawImage(k < 0.35 ? A : B, 0, 0);
        const f = k < 0.35 ? k / 0.35 : 1 - (k - 0.35) / 0.65; s.fillStyle = p.corFlash || 'rgba(255,248,232,1)'; s.globalAlpha = clamp(f) * 0.95; s.fillRect(0, 0, W, H); s.globalAlpha = 1;
      }
    } else cena(p, s, t);
    /* tela final com tremida */
    const tr = tremida(t, op.impactos || []);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    if (tr.dx || tr.dy || tr.r) { const z = 1.04; ctx.translate(W / 2 + tr.dx, H / 2 + tr.dy); ctx.rotate(tr.r); ctx.scale(z, z); ctx.drawImage(SC, -W / 2, -H / 2); ctx.setTransform(1, 0, 0, 1, 0, 0); }
    else ctx.drawImage(SC, 0, 0);
    /* tarja */
    if (t < op.ganchoAte) tituloGancho(ctx, 1);
    else if (!(op.ctaIni && t >= op.ctaIni)) pilulas(ctx, [...op.pilulasFixas, { s: p.rotulo || '', estilo: 'escura' }].filter(x => x.s));
    /* legenda e CTA */
    if (op.ctaIni && t >= op.ctaIni) cta(ctx, t - op.ctaIni);
    desenharLegenda(ctx, blocos, t, op.chave);
    return cv;
  }
  window.frame = (t) => { quadro(t); return cv.toDataURL('image/jpeg', 0.93); };
  window.quadro = quadro;
  window.PLANOS = planos.map(p => [p.n, p.ini, p.fim, p.trans || '', p.rotulo || '']);
  window.READY = true;
}
