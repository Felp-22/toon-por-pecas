/* Take 1 do caso cachorro-gira (0 a 15,0 s): o cachorro gira e deita na caminha; o tempo volta; o ancestral desperta no mato e amassa o capim. */
import { THREE, lerp, clamp, ease } from '../../../nucleo/core.js';
import { protagonista, primeira, voltando, repouso, espiral } from '../continuidade.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { blocosDeLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import * as A from '../pecas.js';
import { LEGENDA, FONTE } from '../estilo.js';
import { cameraNoPalco, entrarNoPalco, pintarCamada } from '../../../nucleo/area_segura.js';
if (window.SEMCONTORNO) LEGENDA.contorno = null; // só para o clipe ANTES/DEPOIS
const DUR = 15.0, T0 = 0; // T0: onde este take começa no vídeo (legenda usa o tempo do vídeo)
const { W, H, renderer, ctx, camera } = criarPalco({ fov: 30, perto: 0.1, longe: 50 });
renderer.setClearColor('#000000');
cameraNoPalco(camera, W, H); // área segura: ajuste único do palco
const TAU = Math.PI * 2;
const pulso = (t, a, dur) => { const u = (t - a) / dur; return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0; };

/* ===== Lugar A: quarto do cachorro ===== */
const cenaA = new THREE.Scene();
A.piso(10, 0, cenaA, 0.45);
const cama = A.caminha(10, cenaA, 1.85);
const ator = protagonista(renderer,ctx,camera), { cao } = ator;
const RA = 0.3, RC = 0.166; // raio do passeio e do "C" deitado
const W_A = 2.0; // velocidade angular (rad/s) no passeio
function phiA(t) { // ângulo da cabeça (sentido horário: diminui); freia antes de deitar
  const tt = Math.min(t, 2.6 + W_A / 3.0); const andar = W_A * tt - (tt > 2.6 ? 1.5 * Math.pow(tt - 2.6, 2) : 0);
  const deitar = t > 3.3 ? 0.35 * ease((t - 3.3) / 1.0) : 0;
  return 1.2 - andar - deitar;
}
function cenaAem(t) {
  const deita = ease((t - 3.25) / 1.0);
  const R = lerp(RA, RC, deita), phi = phiA(t);
  const anda = 1 - ease((t - 2.9) / 0.6);
  const esp = A.espDeCirculo(0, 0, R, phi, -1, 1);
  // deitado: a cabeça levanta em "Não é mania" (olha), volta, suspira e dorme
  const ergue = deita * (ease((t - 4.75) / 0.25) - ease((t - 5.26) / 0.31));
  const olhos = t < 5.3 ? 1 : 0;
  const suspiro = pulso(t, 4.92, .65);
  const abana = anda * Math.sin(t * 7.5) * 0.7 + 0.5 * pulso(t, 4.35, 0.5) * Math.sin((t - 4.35) * 20);
  cao.pose({ esp, anda, fase: (1.2 - phi) * RA / 0.3, balanco: anda, abana, olhos, respira: t / 2.3, forcaResp: 0.03 * (1-A.passo(t,5.22,5.6)) + 0.05 * suspiro,
    recolhe: deita*(1-ergue), vira: -0.90 * deita + anda * 0.12 * Math.sin(t * 3.1) + 0.56 * ergue, ergue });
  cama.userData.fundo.material.opacity = 0.32 * deita;
  A.cameraDeCima(camera, 0, 0.0, t < 3.3 ? lerp(3.3, 3.6, ease(t / 3.3)) : lerp(3.6, 3.1, ease((t - 3.3) / 2.3)));
}

/* ===== Lugar B: mato, milhares de anos antes (noite) ===== */
const cenaB = new THREE.Scene();
A.mato(12, 0, cenaB);
const ninho = new A.Ninho({ tam: 1.6, ordem: 20, parent: cenaB, rMeio: 0.33, meiaLarg: 0.21 });
const ESC = 0.87, RB = 0.29;
const vaga = A.vagalumes(7, 90, cenaB, 1.1);
const T_ANDA = 9.4, T_DEITA = 14.1, VOLTAS = 2.05;
const L_ANDA = VOLTAS * TAU * RB;
const caminhoB = A.caminhoEntraGira(0, 0, RB, Math.PI / 2); // chega reto de baixo e gira no sentido horário
function uB(t) { // distância andada pela cabeça
  if (t < T_ANDA) return 0;
  const u = clamp((t - T_ANDA) / (T_DEITA + 0.5 - T_ANDA)); const v = u < 0.12 ? (u * u) / (2 * 0.12) : (u - 0.06);
  return L_ANDA * Math.min(1, v / 0.94);
}
// O mesmo dorso se abre a partir do repouso. Sem nova entrada pela borda.
function despertar(t) {
  const abre=A.passo(t,7.78,9.4), deita=A.passo(t,14.05,14.89);
  const a=lerp(primeira.a,-Math.PI,abre)-uB(t)/RB-.3*deita;
  const r=lerp(primeira.r,RB/ESC,abre-deita);
  const esp=A.espDeCirculo(0,0,r,a,-1);
  const ativo=A.passo(t,7.7,8.16)*(1-deita);
  const anda=ativo*(1-.64*pulso(t,9,0.78));
  cao.pose({esp,anda,balanco:anda,abana:.38*ativo*Math.sin(t*6),fase:(primeira.a-a)*.82,
    olhos:t>7.75 && t<14.65?1:0,respira:t/2.1,forcaResp:.04*ativo,
    vira:primeira.vira*(1-abre)+.29*ativo*Math.sin(t*4)+voltando.vira*deita,recolhe:1-abre+deita});
  return esp;
}
// gafanhotos escondidos na beira do capim: pulam quando a cabeça passa perto
const T_PULO = [13.32, 13.62, 13.9];
const insetos = T_PULO.map((tp, i) => { const q = caminhoB(uB(tp)); const a = Math.atan2(q.y, q.x) - 0.25; const g = A.gafanhoto(60 + i * 3, cenaB);
  return { g, tp, x: Math.cos(a) * 0.5, y: Math.sin(a) * 0.5, a, dir: a + (i - 1) * 0.6 }; });
function cenaBem(t) {
  const esp=t>7.6 ? despertar(t) : null;
  // ninho: capim deita onde o corpo passou (pegadas acumuladas desde o início das voltas)
  const peg = [];
  for (let tt = T_ANDA; tt <= Math.min(t, T_DEITA); tt += 0.05) { const uh = uB(tt); for (const s of [0, 0.18, 0.36, 0.54]) { const u = uh - s * ESC; if (u < 0) continue; const q = caminhoB(u); peg.push([q.x, q.y, 0.195 * ESC]); } }
  if (t > T_DEITA) for (const k of [0, 20, 40, 60, 80]) peg.push([esp[k].x*ESC, esp[k].y*ESC, 0.195 * ESC]);
  ninho.desenhar(peg);
  for (const k of insetos) { const u = (t - k.tp) / 1.1; const vis = u > 0 && u < 1; k.g.visible = vis; if (!vis) continue;
    const dist = 0.12 * ease(u / 0.42) + 0.75 * ease((u - 0.42) / 0.58), alt = u < 0.42 ? Math.sin(u / 0.42 * Math.PI) : Math.sin((u - 0.42) / 0.58 * Math.PI);
    k.g.userData.corpo.position.set(k.x + Math.cos(k.dir) * dist, k.y + Math.sin(k.dir) * dist, 0); k.g.userData.corpo.scale.setScalar(1 + alt * 0.7); k.g.userData.corpo.rotation.z = k.dir - Math.PI / 2;
    k.g.userData.sombra.position.set(k.x + Math.cos(k.dir) * dist + 0.02, k.y + Math.sin(k.dir) * dist - 0.03 - alt * 0.06, 0); k.g.userData.sombra.material.opacity = 0.4 * (1 - alt * 0.6); }
  vaga(t);
  const altura=lerp(3.1*ESC,4.4,A.passo(t,7.61,9.45));
  A.cameraDeCima(camera,0,0,altura);
  return altura*2*Math.tan(Math.PI/12)*W/H/ESC;
}

/* ===== legenda e montagem ===== */
let BLOCOS = [], PALAVRAS = [];
const frente = A.primeiroPlano(W * 1.2 | 0, H * 1.2 | 0);
window.frame = (t) => {
  const tv = T0 + t;
  ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save(); entrarNoPalco(ctx, W);
  const u=A.passo(t,5.6,7.6);
  let largura=primeira.largura;
  if (u<1) {
    cenaAem(Math.min(t,5.6));
    largura=camera.position.z*2*Math.tan(Math.PI/12)*W/H;
    renderer.render(cenaA,camera);pintarCamada(ctx,renderer.domElement);
    A.luzSuave(ctx,W,H,'255,226,180',.14);
  }
  if (u>0) {
    largura=cenaBem(t);renderer.render(cenaB,camera);
    ctx.save();
    if (u<1) espiral(ctx,W,H,u);
    pintarCamada(ctx,renderer.domElement);
    A.luzSuave(ctx,W,H,'150,225,215',.13);
    ctx.globalAlpha=.9;ctx.drawImage(frente,-W*.1,-H*.1);
    ctx.restore();
  }
  if (t>=5.6 && t<=7.6) repouso(cao,primeira);
  if (t>=14.9) repouso(cao,voltando);
  ator.desenhar(largura,A.passo(t,6.1,7.28));
  ctx.restore();
  A.vinheta(ctx,W,H,.45+.19*u,'12,8,9');
  A.legendaKaraoke(ctx, W, H, BLOCOS, PALAVRAS, tv, LEGENDA);
  return ctx.canvas.toDataURL('image/jpeg', 0.92);
};
(async () => {
  await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
  PALAVRAS = (await (await fetch('../narracao/palavras.json')).json()).palavras;
  BLOCOS = blocosDeLegenda(A.palavrasParaTexto(PALAVRAS), 99, LEGENDA);
  window.READY = true;
})();
