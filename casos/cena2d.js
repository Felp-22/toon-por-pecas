/* Núcleo dos casos em tela cheia (canvas 2D 1080x1920): tempo pela narração, formas, legenda e quadro. */
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../nucleo/legenda.js';
import * as G from './pescador-cenote/graficos.js';
import { LEGENDA as LEG0, FONTES, C } from './pescador-cenote/estilo.js';
export { G, C };
const Q = new URLSearchParams(location.search); const W = +(Q.get('w') || 1080), H = +(Q.get('h') || 1920);
const tela = document.createElement('canvas'); tela.width = W; tela.height = H; document.body.appendChild(tela);
export const c = tela.getContext('2d');
const TEMPO = await (await fetch('../narracao/tempo.json')).json();
export const S = await (await fetch('../narracao/encaixe.json')).json();
export const DUR = TEMPO.dur;
let PAL = [];
export const ini = n => n === 1 ? 0 : S[n - 1][0] - 0.12;
export const fim = n => n === S.length ? DUR : S[n][0] - 0.12;
export const mei = (n, f) => ini(n) + (fim(n) - ini(n)) * f;
export const pal = (alvo, n) => (PAL.find(p => p.a >= ini(n) - 0.05 && p.w.toLowerCase().startsWith(alvo)) || { a: ini(n) + 1 }).a;
export const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, u) => a + (b - a) * u;
export const ease = u => { u = cl(u); return u * u * (3 - 2 * u); };
export const seg = (t, a, b) => ease((t - a) / (b - a));
export const J = G.janela;
export const ESC = '#0b0c12', CREME = '#f2efe2';
/* ---------- formas ---------- */
export function pinta(cor, lw = 8) { if (cor) { c.fillStyle = cor; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = ESC; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } }
export function poli(p, cor, lw) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); pinta(cor, lw); }
export function ret(x, y, w, h, r, cor, lw) { c.beginPath(); c.roundRect(x, y, w, h, r); pinta(cor, lw); }
export function circ(x, y, r, cor, lw) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); pinta(cor, lw); }
export function elip(x, y, rx, ry, cor, lw, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, 7); pinta(cor, lw); }
export function linha(p, cor, lw) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = lw; c.strokeStyle = cor; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
export function membro(p, cor, lw) { linha(p, ESC, lw + 14); linha(p, cor, lw); }
export function com(x, y, s, rot, f, flip = 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * flip, s); f(); c.restore(); }
export function txt(s, x, y, fs, cor = '#fff', borda = 0.24) { c.font = `800 ${fs}px Poppins`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (borda) { c.strokeStyle = ESC; c.lineWidth = fs * borda; c.strokeText(s, x, y); } c.fillStyle = cor; c.fillText(s, x, y); }
export function fundo(a, b) { const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-200, -200, 1480, 2320); }
export function lampada(x, y, r, a = 0.5) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,242,190,${a})`); g.addColorStop(1, 'rgba(255,242,190,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
export function facho(x, y, ang, L, ab = 0.28, a = 0.2) { c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(ang); for (let k = 0; k < 3; k++) { const h = L * Math.tan(ab * (1 - k * 0.28)); const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, `rgba(255,240,180,${a})`); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -8); c.lineTo(L, -h); c.lineTo(L, h); c.lineTo(0, 8); c.fill(); } c.restore(); }
export function bolhas(x, y, t, n = 10, alt = 500, larg = 90) { for (let i = 0; i < n; i++) { const f = (t * 0.55 + i * 0.173) % 1; const r = 7 + (i % 4) * 5; c.globalAlpha = 1 - f * 0.6; c.beginPath(); c.arc(x + Math.sin(i * 5.1 + t * 2) * larg * (0.3 + f), y - f * alt, r, 0, 7); c.lineWidth = 4; c.strokeStyle = '#e8fbff'; c.stroke(); } c.globalAlpha = 1; }
export function particulas(t, n = 60, a = 0.35) { c.fillStyle = `rgba(214,240,232,${a})`; for (let i = 0; i < n; i++) { const x = (i * 197 + Math.sin(t * 0.6 + i) * 30) % 1080, y = (i * 331 + t * (14 + i % 5 * 6)) % 1920; c.beginPath(); c.arc(x, y, 2 + i % 4, 0, 7); c.fill(); } }

export function titulo(partes, vis, tam = 92, y = 292) { if (vis > 0) G.titulo(c, 1080, 1920, partes, vis, y / 1920, tam); }
export function zoom(k, a, b, cx = 505, cy = 1000) { const z = lerp(a, b, ease(k)); c.translate(cx, cy); c.scale(z, z); c.translate(-cx, -cy); }
export async function iniciar(destaques, planos) {
  const LEGENDA = { ...LEG0, destaques }; let blocos = [], P = null;
  for (const f of FONTES) await carregarFonte(f.nome, f.url, f.peso);
  const TXT = await (await fetch('../narracao/palavras.txt')).text();
  PAL = TXT.split(';').map(x => { const [w, a] = x.split('|'); return { w: w.replace(/["“”'.,:]/g, ''), a: +a }; });
  blocos = blocosDeLegenda(TXT, DUR, { ...LEGENDA }); P = planos();
  window.planos = P.map(p => p[0]);
  window.frame = t => {
    c.setTransform(W / 1080, 0, 0, H / 1920, 0, 0); c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(0, 0, 1080, 1920);
    let i = 0; while (i < P.length - 1 && t >= P[i + 1][0]) i++;
    const [a, f] = P[i], b = i < P.length - 1 ? P[i + 1][0] : DUR;
    c.save(); f(t - a, cl((t - a) / (b - a)), t); c.restore();
    c.setTransform(1, 0, 0, 1, 0, 0); desenharLegenda(c, W, H, blocos, t, LEGENDA);
    return tela.toDataURL('image/jpeg', 0.92);
  };
  window.READY = true;
}
