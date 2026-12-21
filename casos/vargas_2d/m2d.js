/* Motor 2D do Vargas (código nosso, canvas 2D): câmera por quadros-chave, camadas com paralaxe,
   foco (camada desfocada), transições chicote/zoom/flash, tremida nos impactos, tarja em todo plano,
   título do gancho, legenda pela voz e CTA de seguir. Tudo em coordenadas de tela 1080 x 1920. */
import { carregarFonte } from '../../nucleo/legenda.js';
import { FONTE, FONTE2, blocosLegenda, desenharLegenda } from '../heroi_vargas/legenda.js';
import { PALAVRAS } from '../heroi_vargas/narracao.js';

export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const saida = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const lerp = (a, b, u) => a + (b - a) * u;
export const entre = (t, a, b) => suave((t - a) / (b - a));
/* pulo: 0 antes de t0, sobe rápido com um quique */
export const pulo = (t, t0, d = 0.22) => { const u = clamp((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + Math.sin(u * Math.PI) * 0.18 * (1 - u) + (saida(u) - 1); };
export const tela = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* câmera: lista [t, x, y, zoom, giro] (t local ao plano). Interpolação suave entre chaves (um movimento por plano). */
export function camera(chaves, tl) {
  if (!chaves || !chaves.length) return { x: 0, y: 0, z: 1, r: 0 };
  if (tl <= chaves[0][0]) { const [, x, y, z = 1, r = 0] = chaves[0]; return { x, y, z, r }; }
  for (let i = 1; i < chaves.length; i++) {
    const a = chaves[i - 1], b = chaves[i];
    if (tl <= b[0]) { const u = ease((tl - a[0]) / (b[0] - a[0])); return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), z: lerp(a[3] ?? 1, b[3] ?? 1, u), r: lerp(a[4] ?? 0, b[4] ?? 0, u) }; }
  }
  const [, x, y, z = 1, r = 0] = chaves[chaves.length - 1]; return { x, y, z, r };
}

const PIVO = [540, 1250]; /* o zoom é centrado na altura do chão (área segura) */
let _foco = null;

/* contexto de desenho de um plano: camada(d, fn, {foco}) desenha fn com a paralaxe da profundidade d */
function palco(ctx, cam) {
  return {
    ctx, cam,
    camada(d, fn, { foco = 0 } = {}) {
      const alvo = foco ? (_foco ||= tela()).getContext('2d') : ctx;
      if (foco) { alvo.setTransform(1, 0, 0, 1, 0, 0); alvo.clearRect(0, 0, W, H); }
      alvo.save();
      const s = 1 + (cam.z - 1) * d;
      alvo.translate(PIVO[0], PIVO[1]); alvo.rotate(cam.r * Math.min(1, d)); alvo.scale(s, s); alvo.translate(-PIVO[0] - cam.x * d, -PIVO[1] - cam.y * d);
      fn(alvo);
      alvo.restore();
      if (foco) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = `blur(${foco}px)`; ctx.drawImage(_foco, 0, 0); ctx.filter = 'none'; ctx.restore(); }
    },
    /* tela inteira, sem câmera (céu, lavadas de luz) */
    fixo(fn) { ctx.save(); fn(ctx); ctx.restore(); },
  };
}

/* ---------- tarja do topo (todo plano) e título do gancho ---------- */
function chip(ctx, x, y, s, fundo, cor, tam = 34) {
  ctx.font = `900 ${tam}px Poppins`; const w = ctx.measureText(s).width + 30;
  ctx.fillStyle = fundo; ctx.beginPath(); ctx.roundRect(x, y - 28, w, 56, 12); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.stroke();
  ctx.fillStyle = cor; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(s, x + 15, y + 1);
  return x + w + 12;
}
export function tarja(ctx, ano, rotulo, alfa = 1) {
  ctx.save(); ctx.globalAlpha = alfa;
  const pecas = [['VARGAS · ESTADO NOVO', 'rgba(14,10,8,.82)', '#ffffff'], [ano, '#f5c518', '#1a1206'], [rotulo, 'rgba(14,10,8,.82)', '#ffd23a']].filter(p => p[0]);
  /* mede e centra a linha inteira dentro de x 70..1025 */
  ctx.font = '900 34px Poppins'; let L = pecas.reduce((s, p) => s + ctx.measureText(p[0]).width + 42, -12);
  const esc = Math.min(1, 940 / L); ctx.translate(548, 280); ctx.scale(esc, esc);
  let x = -L / 2; for (const [s, f, c] of pecas) x = chip(ctx, x, 0, s, f, c);
  ctx.restore();
}
export function tituloGancho(ctx, t) {
  const a = pulo(t, 0.05, 0.3);
  ctx.save(); ctx.translate(548, 400); ctx.scale(0.6 + 0.4 * a, 0.6 + 0.4 * a); ctx.globalAlpha = clamp(t / 0.12);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const linha = (s, y, cor, tam) => { ctx.font = `900 ${tam}px Poppins`; ctx.lineWidth = 18; ctx.strokeStyle = '#120806'; ctx.strokeText(s, 0, y, 900); ctx.fillStyle = cor; ctx.fillText(s, 0, y, 900); };
  linha('QUEM MANDA', -62, '#ffffff', 104); linha('NA SUA VIDA?', 58, '#ff3a2f', 104);
  ctx.restore();
}

/* ---------- CTA de seguir: texto, seta e botão na área segura até o último quadro ---------- */
export function cta(ctx, t) {
  const a = pulo(t, 0, 0.3);
  ctx.save(); ctx.fillStyle = `rgba(0,0,0,${0.45 * clamp(t / 0.25)})`; ctx.fillRect(0, 0, W, H);
  ctx.translate(548, 0); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.save(); ctx.translate(0, 560); ctx.scale(a, a);
  const linha = (s, y, cor) => { ctx.font = '900 100px Poppins'; ctx.lineWidth = 18; ctx.strokeStyle = '#0b0606'; ctx.strokeText(s, 0, y, 900); ctx.fillStyle = cor; ctx.fillText(s, 0, y, 900); };
  linha('SEGUE PRA VER', -60, '#ffffff'); linha('O PRÓXIMO', 64, '#ff3a2f'); ctx.restore();
  /* seta descendo */
  const sy = 760 + 18 * Math.sin(t * 7); ctx.globalAlpha = clamp((t - 0.15) / 0.2);
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0b0606'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-16, sy); ctx.lineTo(16, sy); ctx.lineTo(16, sy + 60); ctx.lineTo(46, sy + 60); ctx.lineTo(0, sy + 110); ctx.lineTo(-46, sy + 60); ctx.lineTo(-16, sy + 60); ctx.closePath(); ctx.stroke(); ctx.fill();
  /* botão + SEGUIR pulsando */
  const p = 1 + 0.06 * Math.max(0, Math.sin(t * 8)); const bw = 470 * p, bh = 130 * p, by = 990;
  ctx.globalAlpha = clamp((t - 0.25) / 0.2);
  ctx.fillStyle = '#0b0606'; ctx.beginPath(); ctx.roundRect(-bw / 2 - 7, by - bh / 2 - 7, bw + 14, bh + 14, bh / 2 + 7); ctx.fill();
  ctx.fillStyle = '#fe2c55'; ctx.beginPath(); ctx.roundRect(-bw / 2, by - bh / 2, bw, bh, bh / 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `900 ${68 * p}px Poppins`; ctx.fillText('+ SEGUIR', 0, by + 3);
  ctx.restore();
}

/* ---------- vinheta e grão leves ---------- */
let _vin = null;
function vinheta(ctx) {
  if (!_vin) { _vin = tela(); const c = _vin.getContext('2d'); const g = c.createRadialGradient(540, 900, 380, 540, 960, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,4,2,0.55)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  ctx.drawImage(_vin, 0, 0);
}

/* força de tremida: impactos em segundos absolutos, cai em ~0,3 s */
function tremida(impactos, t) {
  let f = 0; for (const i of impactos) { const d = t - i; if (d >= 0 && d < 0.45) f += Math.exp(-d / 0.11); }
  return Math.min(1.4, f);
}

const DT = 0.24; /* duração das transições com movimento */

export async function iniciar(PLANOS, { fimVoz, ctaIni, total, extra = [] }) {
  await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso); await carregarFonte(FONTE2.nome, FONTE2.url, FONTE2.peso);
  const out = tela(); document.body.appendChild(out); const ctx = out.getContext('2d');
  const cA = tela(), cB = tela();
  const blocos = blocosLegenda([...PALAVRAS, ...extra]);
  const impactos = PLANOS.flatMap(p => (p.impactos || []));
  for (let i = 1; i < PLANOS.length; i++) if (Math.abs(PLANOS[i].ini - PLANOS[i - 1].fim) > 1e-6) console.error('buraco', PLANOS[i - 1].nome, PLANOS[i].nome);

  const desenharPlano = (c, p, t) => {
    const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none'; g.globalAlpha = 1;
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    const tl = t - p.ini; const cam = camera(p.cam, tl);
    p.desenhar(palco(g, cam), tl, t);
  };

  window.PLANOS = PLANOS.map(p => ({ nome: p.nome, ini: p.ini, fim: p.fim }));
  window.frame = async (t) => {
    const i = Math.max(0, PLANOS.findIndex(p => t >= p.ini && t < p.fim)), k = i < 0 ? PLANOS.length - 1 : i;
    const P = PLANOS[k] || PLANOS[PLANOS.length - 1];
    /* transição? janela [corte - 0,1; corte + 0,14] */
    let trans = null;
    const prox = PLANOS[k + 1], este = P;
    if (prox && prox.entrada && t >= prox.ini - 0.1) trans = { A: este, B: prox, p: (t - (prox.ini - 0.1)) / DT, tipo: prox.entrada };
    else if (este.entrada && k > 0 && t < este.ini + DT - 0.1) trans = { A: PLANOS[k - 1], B: este, p: (t - (este.ini - 0.1)) / DT, tipo: este.entrada };
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const f = tremida(impactos, t);
    ctx.save();
    if (f > 0.01) { ctx.translate(540, 960); ctx.rotate(f * 0.012 * Math.sin(t * 61)); ctx.translate(-540 + f * 20 * Math.sin(t * 93), -960 + f * 16 * Math.cos(t * 71)); ctx.translate(540, 960); ctx.scale(1 + f * 0.02, 1 + f * 0.02); ctx.translate(-540, -960); }
    let atual = P;
    if (!trans) { desenharPlano(cA, P, t); ctx.drawImage(cA, 0, 0); }
    else {
      const e = ease(clamp(trans.p)), s = Math.sin(Math.PI * clamp(trans.p));
      desenharPlano(cA, trans.A, t); desenharPlano(cB, trans.B, t);
      atual = e < 0.5 ? trans.A : trans.B;
      if (trans.tipo === 'chicote' || trans.tipo === 'chicoteV') {
        const v = trans.tipo === 'chicoteV'; const d = v ? H : W; ctx.filter = `blur(${(26 * s) | 0}px)`;
        for (const [c, o] of [[cA, -e * d], [cB, (1 - e) * d]]) ctx.drawImage(c, v ? 0 : o, v ? -o : 0);
        ctx.filter = 'none';
      } else if (trans.tipo === 'zoom') {
        ctx.save(); ctx.filter = `blur(${(22 * s) | 0}px)`;
        if (e < 0.5) { const z = 1 + e * 1.2; ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900); ctx.drawImage(cA, 0, 0); }
        else { const z = 1.35 - 0.35 * saida((e - 0.5) * 2); ctx.translate(540, 900); ctx.scale(z, z); ctx.translate(-540, -900); ctx.drawImage(cB, 0, 0); }
        ctx.restore(); ctx.filter = 'none';
      } else { /* flash e flash quente */
        ctx.drawImage(e < 0.5 ? cA : cB, 0, 0);
        ctx.fillStyle = trans.tipo === 'flashQuente' ? `rgba(255,214,150,${0.92 * s})` : `rgba(255,255,255,${0.92 * s})`; ctx.fillRect(0, 0, W, H);
      }
    }
    ctx.restore();
    vinheta(ctx);
    /* tarja, título, legenda e CTA ficam por cima, fora da câmera */
    if (atual.gancho) tituloGancho(ctx, t); else tarja(ctx, atual.ano, atual.rotulo);
    if (t < fimVoz) desenharLegenda(ctx, blocos, t);
    if (t >= ctaIni) cta(ctx, t - ctaIni);
    return out.toDataURL('image/jpeg', 0.92);
  };
  window.READY = true;
}
