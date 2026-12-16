/* Take 1 do caso cachorro-gira (0 a 15,0 s): o cachorro gira e deita na caminha; o tempo volta; o ancestral amassa o capim no mato. */
import { THREE, lerp, clamp, ease } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { blocosDeLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import * as A from '../pecas.js';
import { LEGENDA, FONTE } from '../estilo.js';
if (window.SEMCONTORNO) LEGENDA.contorno = null; // só para o clipe ANTES/DEPOIS
const DUR = 15.0, T0 = 0; // T0: onde este take começa no vídeo (legenda usa o tempo do vídeo)
const { W, H, renderer, ctx, camera } = criarPalco({ fov: 30, perto: 0.1, longe: 50 });
renderer.setClearColor('#000000');
const TAU = Math.PI * 2;

/* ===== Lugar A: quarto do cachorro ===== */
const cenaA = new THREE.Scene();
A.piso(8, 0, cenaA, 0.45);
const cama = A.caminha(10, cenaA);
const cao = new A.Cao({ tipo: 'cao', ordem: 100, parent: cenaA, coleira: true, semente: 5 });
const RA = 0.24, RC = 0.205; // raio do passeio e do "C" deitado
const W_A = 2.35; // velocidade angular (rad/s) no passeio
function phiA(t) { // ângulo da cabeça (sentido horário: diminui)
  const tt = Math.min(t, 2.6 + W_A / 3.2); const andar = W_A * tt - (tt > 2.6 ? 1.6 * Math.pow(tt - 2.6, 2) : 0);
  const deitar = t > 3.3 ? 0.35 * ease((t - 3.3) / 1.0) : 0;
  return 1.2 - andar - deitar;
}
function cenaAem(t) {
  const deita = ease((t - 3.25) / 1.0);
  const R = lerp(RA, RC, deita), phi = phiA(t);
  const anda = 1 - ease((t - 2.9) / 0.6);
  const esp = A.espDeCirculo(0, 0, R, phi, -1, 1);
  const olhos = t < 5.3 ? 1 : (t < 5.45 ? 0 : (t < 5.6 ? 1 : (t < 6.1 ? 1 : 0))); // pisca e depois fecha
  cao.pose({ esp, anda, fase: (1.2 - phi) * RA / 0.3, olhos, respira: t / 2.6, vira: -0.25 * deita });
  cama.userData.fundo.material.opacity = 0.28 * deita;
  A.cameraDeCima(camera, 0, 0.02, lerp(3.55, 3.1, ease(t / 6.6)));
}

/* ===== Lugar B: mato, milhares de anos antes ===== */
const cenaB = new THREE.Scene();
A.mato(9, 0, cenaB);
const ninho = new A.Ninho({ tam: 1.7, ordem: 20, parent: cenaB });
const ESC = 1.12, RB = 0.33, RB_C = 0.215 * ESC;
const lobo = new A.Cao({ tipo: 'lobo', ordem: 100, parent: cenaB, escala: ESC, semente: 8 });
const T_ANDA = 9.4, T_DEITA = 14.1, VOLTAS = 2.05;
const L_ANDA = VOLTAS * TAU * RB;
// caminho do ancestral: reto vindo de baixo até o ponto oeste do círculo, depois voltas no sentido horário em volta do centro
const caminhoB = u => u < 0 ? { x: -RB, y: u, th: Math.PI / 2 } : (() => { const a = Math.PI - u / RB; return { x: Math.cos(a) * RB, y: Math.sin(a) * RB, th: a - Math.PI / 2 }; })();
function uB(t) { // distância andada pela cabeça
  if (t < T_ANDA) return 0;
  const u = clamp((t - T_ANDA) / (T_DEITA + 0.5 - T_ANDA)); const v = u < 0.12 ? (u * u) / (2 * 0.12) : (u - 0.06); // arranca suave
  return L_ANDA * Math.min(1, v / 0.94);
}
const phiFinal = Math.PI - L_ANDA / RB;
function espLobo(t) {
  let esp = A.espDeCaminho(caminhoB, uB(t), ESC);
  const d = ease((t - T_DEITA) / 0.8);
  if (d > 0) esp = A.misturaEsp(esp, A.espDeCirculo(0, 0, RB_C, phiFinal - 0.3, -1, ESC), d);
  return esp;
}
// gafanhotos escondidos na beira do capim: pulam quando a cabeça passa perto
const T_PULO = [13.32, 13.62, 13.9];
const insetos = T_PULO.map((tp, i) => { const q = caminhoB(uB(tp)); const a = Math.atan2(q.y, q.x) - 0.25; const g = A.gafanhoto(60 + i * 3, cenaB);
  return { g, tp, x: Math.cos(a) * 0.47, y: Math.sin(a) * 0.47, a, dir: a + (i - 1) * 0.6 }; });
function cenaBem(t) {
  const esp = espLobo(t);
  const andando = t >= T_ANDA && t < T_DEITA + 0.3 ? 1 - ease((t - T_DEITA) / 0.4) : 0;
  const olhar = t > 7.4 && t < T_ANDA ? Math.sin((t - 7.4) * 2.4) * 0.6 * Math.sin(Math.min(1, (T_ANDA - t) / 0.4) * Math.PI / 2) : 0;
  lobo.pose({ esp, anda: Math.max(andando, t < T_ANDA ? 0.6 : 0), fase: uB(t) / 0.34 + (t < T_ANDA ? 0 : 0), olhos: t > T_DEITA + 0.6 ? 0 : 1, respira: t / 2.2, vira: olhar });
  // ninho: capim deita onde o corpo passou (pegadas acumuladas desde o início da caminhada)
  const peg = [];
  for (let tt = T_ANDA; tt <= Math.min(t, T_DEITA); tt += 0.05) { const uh = uB(tt); for (const s of [0, 0.18, 0.36, 0.54]) { const u = uh - s * ESC; if (u < 0) continue; const q = caminhoB(u); peg.push([q.x, q.y, 0.15 * ESC]); } }
  if (t > T_DEITA) for (const k of [0, 20, 40, 60, 80]) peg.push([esp[k].x, esp[k].y, 0.16 * ESC]);
  ninho.desenhar(peg);
  for (const k of insetos) { const u = (t - k.tp) / 1.1; const vis = u > 0 && u < 1; k.g.visible = vis; if (!vis) continue;
    // dois pulos: um curto quando o bicho passa perto, outro para fora do quadro
    const dist = 0.12 * ease(u / 0.42) + 0.75 * ease((u - 0.42) / 0.58), alt = u < 0.42 ? Math.sin(u / 0.42 * Math.PI) : Math.sin((u - 0.42) / 0.58 * Math.PI);
    k.g.userData.corpo.position.set(k.x + Math.cos(k.dir) * dist, k.y + Math.sin(k.dir) * dist, 0); k.g.userData.corpo.scale.setScalar(1 + alt * 0.7); k.g.userData.corpo.rotation.z = k.dir - Math.PI / 2;
    k.g.userData.sombra.position.set(k.x + Math.cos(k.dir) * dist + 0.02, k.y + Math.sin(k.dir) * dist - 0.03 - alt * 0.06, 0); k.g.userData.sombra.material.opacity = 0.4 * (1 - alt * 0.6); }
  A.cameraDeCima(camera, lerp(-0.2, 0, ease((t - 9.4) / 1.4)), 0.0, lerp(3.1, 3.75, ease((t - 6.6) / 3.6)));
}

/* ===== legenda ===== */
let BLOCOS = [], PALAVRAS = [];
function desenhaCena(cena) { renderer.render(cena, camera); }
window.frame = (t) => {
  const tv = T0 + t;
  ctx.globalAlpha = 1;
  if (t < 7.4) { cenaAem(t); desenhaCena(cenaA); ctx.drawImage(renderer.domElement, 0, 0); }
  if (t >= 6.5) { cenaBem(t); desenhaCena(cenaB); const u = ease((t - 6.5) / 0.9);
    ctx.save(); if (u < 1) { A.leque(ctx, W, H, u); ctx.clip(); } ctx.drawImage(renderer.domElement, 0, 0); ctx.restore();
    if (u > 0 && u < 1) { ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-Math.PI / 2 + u * TAU); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = W * 0.012; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.hypot(W, H), 0); ctx.stroke(); ctx.restore(); } }
  A.vinheta(ctx, W, H, 0.6);
  A.legendaKaraoke(ctx, W, H, BLOCOS, PALAVRAS, tv, LEGENDA);
  return ctx.canvas.toDataURL('image/jpeg', 0.92);
};
(async () => {
  await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
  PALAVRAS = (await (await fetch('../narracao/palavras.json')).json()).palavras;
  BLOCOS = blocosDeLegenda(A.palavrasParaTexto(PALAVRAS), 99, LEGENDA);
  window.READY = true;
})();
