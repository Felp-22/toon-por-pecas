/* Camada 2D por cima do 3D: nomes das peças (núcleo arruma, fora da faixa da legenda), ✗ e ✓ nos sons de erro e acerto,
   linha tracejada do corte, manômetro (pressão), anéis amarelos nas peças, seta de girar a tampa.
   Tudo em função do tempo do vídeo T. Pontos: [x, y, z] fixo ou nome de uma âncora da tampa (segue quando ela gira e sobe). */
import { THREE, clamp, back, ease } from '../../../nucleo/core.js';
import { PALETA as P } from '../estilo.js';
import { ROTULO_PADRAO, desenharRotulos } from '../../../nucleo/rotulos.js';
import * as G from './geo.js';
import { PRESSAO } from './atuacao.js';
const ESTILO_ROT = { ...ROTULO_PADRAO, traco: P.rotTraco, topo: 0.08, base: 0.6 };
const A = P.rotAmarelo, Z = P.rotAzul, L = P.rotLaranja, R = P.rotVermelho, C = P.rotCinza, BR = '#ffffff';

/* [t0, t1, texto, subtítulo, cor, ponto] */
const ROT = [
  [1.9, 3.4, 'PRESSÃO', 'quase 2x o ar', BR, [0, 0.12, 0]],
  [9.3, 10.2, 'TAMPA', 'fechada', BR, 'tampa'],
  [10.3, 12.4, 'VAPOR', '', BR, G.PT.vapor],
  [18.15, 19.9, '117 °C', 'ferve aqui', R, G.PT.agua],
  [20.07, 20.95, '100 °C', 'panela comum', C, G.PT.agua],
  [21.11, 22.7, 'FEIJÃO', 'cozinha rápido', L, G.PT.feijao],
  [25.09, 27.5, 'VÁLVULA', 'de trabalho', C, 'peso'],
  [27.65, 29.0, 'FURINHO', '', BR, 'furo'],
  [34.4, 35.9, 'VAPOR', 'escapa', BR, [0.05, 0.2, 0]],
  [38.2, 39.4, 'PESO', 'decide a pressão', C, 'peso'],
  [42.14, 43.2, 'ESPUMA', '', BR, [0, 0.125, 0]],
  [43.3, 44.6, 'CHEIA', 'demais', L, [0.05, 0.12, 0]],
  [47.53, 49.2, 'SEGURANÇA', 'válvula', R, 'seg'],
  [49.29, 51.0, 'PINO', '', R, 'seg'],
  [53.37, 54.7, 'OUTRO CAMINHO', '', BR, [G.XS + 0.025, 0.2, 0]],
  [57.91, 59.1, 'BORRACHA', 'vedação', L, 'borracha'],
  [60.23, 61.4, 'JANELA', '', BR, 'janela'],
  [63.67, 64.9, 'VAPOR', 'pelo lado', BR, [0.17, 0.162, 0]],
  [66.71, 68.5, 'TRAVA', '', A, 'trava'],
  [68.79, 70.4, 'VÁLVULA', 'interna', A, 'trava'],
  [75.84, 76.9, 'VAPOR', 'saindo', BR, [0, 0.235, 0]],
  [79.51, 82.4, 'PESO', '', C, 'peso'],
  [80.15, 82.4, 'PINO', '', R, 'seg'],
  [80.71, 82.4, 'BORRACHA', '', L, 'borracha'],
  [81.55, 82.4, 'TRAVA', '', A, 'trava'],
  [84.03, 86.0, 'ALMOÇO', '', L, G.PT.feijao],
];
const ERRO = [[40.74, 'furo'], [55.8, 'furo'], [56.05, 'seg'], [71.27, [-0.02, 0.215, 0]], [74.25, [0.18, 0.215, 0]]];
const CERTO = [[34.45, [0.035, 0.225, 0]], [52.2, [G.XS - 0.03, 0.195, 0]], [64.67, [0.175, 0.15, 0]], [77.81, [0.0, 0.26, 0]]];
/* anéis amarelos: [t0, t1, ponto, raio em m] */
const ANEIS = [[3.6, 5.8, 'peso', 0.03], [3.85, 5.8, 'seg', 0.022], [4.1, 5.8, 'borracha', 0.022], [60.2, 61.6, 'janela', 0.016], [66.7, 68.2, 'trava', 0.016]];

let M = null; export function ligarTelas(m) { M = m; }
const W3 = new THREE.Vector3(), V = new THREE.Vector3();
const ponto = (p) => { if (typeof p !== 'string') return p; M.ancoras ||= M.tampa.ancoras; M.tampa.g.updateMatrixWorld(true); M.tampa.ancoras[p].getWorldPosition(W3); return [W3.x, W3.y, W3.z]; };
const naTela = (camera, p, W, H) => { const q = ponto(p); V.set(q[0], q[1], q[2] || 0).project(camera); return [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H, V.z < 1]; };
const entra = (T, a, b) => (T < a || T > b ? 0 : Math.max(0, back(clamp((T - a) / 0.22)) * (1 - ease(clamp((T - (b - 0.18)) / 0.18)))));
const some = (T, a, b, f = 0.3) => clamp((T - a) / f) * clamp((b - T) / f);
const escalaTela = (camera, W, H, p, m) => { const q = ponto(p); const [x0, y0] = naTela(camera, q, W, H), [x1, y1] = naTela(camera, [q[0] + m, q[1], q[2] || 0], W, H); return Math.hypot(x1 - x0, y1 - y0); };

let ctx0 = null;
function selo(ctx, W, x, y, s, cor, desenho) {
  if (s <= 0.01) return; /* o 'back' passa de 0 no começo: raio negativo derruba o canvas */
  const r = W * 0.055 * s; ctx.save(); ctx.translate(x, y); ctx.fillStyle = cor; ctx.strokeStyle = P.rotTraco; ctx.lineWidth = r * 0.16;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = r * 0.26; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); desenho(r); ctx.stroke(); ctx.restore();
}
const xis = (r) => { ctx0.moveTo(-r * 0.42, -r * 0.42); ctx0.lineTo(r * 0.42, r * 0.42); ctx0.moveTo(r * 0.42, -r * 0.42); ctx0.lineTo(-r * 0.42, r * 0.42); };
const ok = (r) => { ctx0.moveTo(-r * 0.45, 0); ctx0.lineTo(-r * 0.1, r * 0.38); ctx0.lineTo(r * 0.48, -r * 0.35); };

function linha(ctx, camera, W, H, pts, { cor, larg, alfa = 1, traco = null, ate = 1 }) {
  ctx.save(); ctx.globalAlpha = alfa; ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (traco) ctx.setLineDash(traco);
  const n = Math.max(2, Math.ceil(pts.length * ate)); ctx.beginPath(); pts.slice(0, n).forEach((p, i) => { const [x, y] = naTela(camera, p, W, H); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.restore();
}
/* linha do corte: o contorno da panela no plano z = 0, desenhado de cima para baixo antes da faca */
const CORTE_LINHA = (() => { const base = [[0, 0.245], [0.0085, 0.24], [0.022, 0.213], [0.022, 0.19], [0.136, 0.178], [0.136, 0.149], [0.118, 0.148], [0.118, 0.012], [0.106, 0]];
  const dir = []; for (let i = 0; i < base.length - 1; i++) for (let k = 0; k < 6; k++) { const u = k / 6; dir.push([base[i][0] + (base[i + 1][0] - base[i][0]) * u, base[i][1] + (base[i + 1][1] - base[i][1]) * u, 0]); }
  return [dir, dir.map(([x, y]) => [-x, y, 0])]; })();

/* manômetro no canto: verde até a pressão de trabalho, vermelho acima do limite */
function manometro(ctx, W, H, T) {
  const s = some(T, 8.7, 79.2, 0.35); if (!s) return; const p = PRESSAO(T);
  const r = W * 0.085, x = W * 0.16, y = H * 0.115 + (1 - s) * -H * 0.2, a0 = Math.PI * 0.8, a1 = Math.PI * 2.2, ang = (v) => a0 + (a1 - a0) * clamp(v / 1.6);
  ctx.save(); ctx.globalAlpha = s; ctx.lineWidth = r * 0.08; ctx.strokeStyle = P.rotTraco; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
  for (const [v0, v1, cor] of [[0, 1.05, P.ok], [1.05, 1.2, P.rotAmarelo], [1.2, 1.6, P.erro]]) { ctx.strokeStyle = cor; ctx.lineWidth = r * 0.16; ctx.beginPath(); ctx.arc(x, y, r * 0.74, ang(v0), ang(v1)); ctx.stroke(); }
  const t = ang(p + 0.012 * Math.sin(T * 23) * clamp(p)); ctx.strokeStyle = P.rotTraco; ctx.lineWidth = r * 0.09; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(t) * r * 0.72, y + Math.sin(t) * r * 0.72); ctx.stroke();
  ctx.fillStyle = P.rotTraco; ctx.beginPath(); ctx.arc(x, y, r * 0.1, 0, 7); ctx.fill();
  ctx.font = `800 ${Math.round(r * 0.26)}px Poppins`; ctx.textAlign = 'center'; ctx.fillStyle = P.rotTraco; ctx.fillText('pressão', x, y + r * 0.62);
  ctx.restore();
}
/* seta curva sobre a tampa (girar): vermelha travada, verde solta */
function setaGiro(ctx, camera, W, H, T, a, b, cor, trava) {
  const s = some(T, a, b, 0.2); if (!s) return; const c = ponto('tampa'); const [x, y] = naTela(camera, [0, c[1] + 0.045, 0], W, H), rx = escalaTela(camera, W, H, [0, c[1], 0], 0.12), ry = rx * 0.28;
  const prog = trava ? 0.35 + 0.08 * Math.sin(clamp((T - a) / (b - a)) * Math.PI * 3) : clamp((T - a) / 0.5);
  const t0 = Math.PI * 0.15, t1 = t0 + Math.PI * 0.7 * prog;
  ctx.save(); ctx.globalAlpha = s; ctx.lineCap = 'round';
  for (const [cc, lw] of [[P.rotTraco, rx * 0.11], [cor, rx * 0.065]]) { ctx.strokeStyle = cc; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, t0, t1); ctx.stroke(); }
  const hx = x + rx * Math.cos(t1), hy = y + ry * Math.sin(t1), d = Math.atan2(ry * Math.cos(t1), -rx * Math.sin(t1)), tam = rx * 0.2;
  ctx.translate(hx, hy); ctx.rotate(d); ctx.fillStyle = cor; ctx.strokeStyle = P.rotTraco; ctx.lineWidth = rx * 0.03;
  ctx.beginPath(); ctx.moveTo(tam * 0.9, 0); ctx.lineTo(-tam * 0.3, tam * 0.6); ctx.lineTo(-tam * 0.3, -tam * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}

export function desenharTelas(ctx, W, H, T, camera) {
  camera.updateMatrixWorld(); ctx0 = ctx;
  /* linha do corte */
  { const s = some(T, 5.85, 7.1, 0.2); if (s) { const u = ease((T - 5.9) / 0.7), lw = Math.max(4, escalaTela(camera, W, H, [0, 0.1, 0], 0.003));
    for (const l of CORTE_LINHA) linha(ctx, camera, W, H, l, { cor: P.destaque, larg: lw, alfa: s, traco: [16, 10], ate: u }); } }
  /* anéis amarelos */
  for (const [a, b, p, m] of ANEIS) { const s = entra(T, a, b); if (!s) continue; const [x, y, vis] = naTela(camera, p, W, H); if (!vis) continue;
    const r = escalaTela(camera, W, H, p, m) * (1 + 0.08 * Math.sin(T * 8)); ctx.save(); ctx.globalAlpha = Math.min(1, s);
    ctx.strokeStyle = P.rotTraco; ctx.lineWidth = Math.max(5, r * 0.22); ctx.beginPath(); ctx.arc(x, y, Math.max(1, r * s), 0, 7); ctx.stroke();
    ctx.strokeStyle = P.destaque; ctx.lineWidth = Math.max(3, r * 0.13); ctx.stroke(); ctx.restore(); }
  manometro(ctx, W, H, T);
  setaGiro(ctx, camera, W, H, T, 70.8, 71.95, P.erro, true);
  setaGiro(ctx, camera, W, H, T, 77.25, 78.2, P.ok, false);
  /* nomes */
  const lista = [];
  for (const [a, b, txt, sub, cor, p] of ROT) { const s = entra(T, a, b); if (!s) continue; const [x, y, vis] = naTela(camera, p, W, H); if (vis) lista.push({ x, y, txt, sub, cor, escala: s }); }
  desenharRotulos(ctx, W, H, lista, ESTILO_ROT);
  for (const [t, p] of ERRO) { const s = entra(T, t, t + 1.1); if (!s) continue; const [x, y, vis] = naTela(camera, p, W, H); if (vis) selo(ctx, W, x, y, s, P.erro, xis); }
  for (const [t, p] of CERTO) { const s = entra(T, t, t + 1.1); if (!s) continue; const [x, y, vis] = naTela(camera, p, W, H); if (vis) selo(ctx, W, x, y, s, P.ok, ok); }
}
