/* Take 1 (0 a 19,3 s): o pulo, a perseguição, o peixe entra na fenda e Erasto vai atrás. Tomadas 1 a 10 do PLANO.md.
   Tempo absoluto do vídeo (o take começa em 0). */
import { THREE, lerp, clamp, ease } from '../../../nucleo/core.js';
import { criarPalco, enquadrar, paraTela } from '../../../nucleo/palco.js';
import { ajustarTracos, caminho } from '../../../nucleo/plano2d.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import * as A from '../pecas.js';
import { LEGENDA, FONTES } from '../estilo.js';
import { pilula, cracha, rotulo, janela, vinheta } from '../graficos.js';

const INI = 0, DUR = 19.3;
// t01_antes.html = legenda como o núcleo fazia antes deste caso (sem contorno, destaques nem 'segura'), só para o MUDANCA.md
const LEG = window.ANTES ? { ...LEGENDA, contorno: undefined, destaques: undefined, segura: undefined } : LEGENDA;
const { W, H, ctx, camera, quadro } = criarPalco({ orto: 16 });
const scene = new THREE.Scene();
const mundo = A.mundo(); scene.add(mundo);
const seg = (t, a, b) => ease((t - a) / (b - a));

/* ---------- personagens ---------- */
const pai = A.pai(); pai.position.set(-3.9, 0, 6); scene.add(pai);
const emPe = A.erastoEmPe(); emPe.position.set(-3.1, 0, 6.2); scene.add(emPe);
const nad = A.erastoNadando(); nad.position.z = 6.4; scene.add(nad);
const fish = A.peixe(); fish.position.z = 5.5; scene.add(fish);
const luz = A.luzLanterna(); nad.userData.braco.add(luz); luz.position.set(0.42, 0, -0.05);

/* peixe: caminho no tempo [t, x, y] (PLANO, tomadas 1 a 9) */
const F = caminho([[0, 1.3, -5.0], [1.0, 0.6, -5.3], [1.4, 1.4, -5.8], [2.2, 4.0, -7.5], [3.0, 6.5, -9.6], [3.6, 7.6, -10.5], [4.1, 7.1, -9.2], [5.0, 4.5, -7.6], [6.0, 2.0, -6.8], [7.0, -0.5, -6.3], [8.0, -2.6, -6.7], [9.0, -3.7, -8.0], [10.0, -3.1, -9.8], [11.0, -2.7, -11.7], [11.8, -2.4, -12.5],
  [12.3, -1.5, -12.5], [12.8, 0.0, -13.35], [13.3, 1.6, -12.5], [13.8, 3.0, -13.35], [14.4, 4.4, -12.25], [15.0, 5.8, -12.7], [15.6, 7.0, -12.1], [16.1, 8.0, -11.4], [16.5, 8.9, -11.05], [17.0, 10.0, -11.3], [17.6, 12.2, -11.7], [19.3, 16, -12.6]]);
/* Erasto: mergulho, depois o mesmo caminho do peixe com atraso (cada vez mais colado), depois para na fenda e entra */
const atraso = t => t < 9 ? 1.1 : t < 11.8 ? lerp(1.1, 0.75, (t - 9) / 2.8) : 0.75;
const kE = [[0.97, -1.62, -2.75], [1.35, -1.25, -3.5], [1.8, -0.4, -4.4]];
for (let t = 2.3; t <= 15.6; t += 0.25) { const p = F.pos(t - atraso(t)); kE.push([t, p[0] - 0.35, p[1] + 0.08]); }
kE.push([16.3, 7.0, -11.95], [17.0, 7.7, -11.3], [17.6, 7.88, -11.15], [18.25, 7.95, -11.1], [18.75, 8.85, -11.02], [19.3, 10.2, -11.25]);
const E = caminho(kE);
function rumo(P, t, base = 0.25) {
  const a = P.pos(t - base), b = P.pos(t + base); let vx = b[0] - a[0], vy = b[1] - a[1]; const v = Math.hypot(vx, vy) / (2 * base);
  const a2 = P.pos(t - 0.6), b2 = P.pos(t + 0.6); const dir = (b2[0] - a2[0]) < -0.15 ? -1 : 1;
  const ang = v < 0.25 ? 0 : clamp(Math.atan2(vy, Math.abs(vx)), -0.7, 0.7); return { dir, ang: ang * clamp(v / 0.6), v };
}
const cabecaE = t => { const p = E.pos(t), r = rumo(E, t); return [p[0] + Math.cos(r.ang) * 0.62 * r.dir, p[1] + Math.sin(r.ang) * 0.62]; };

/* bolhas: nascem em instantes fixos (respingo e respirações) e sobem até a superfície */
const bolhas = []; let sem = 5; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const nascer = (tb, x, y, n, esp = 0.25) => { for (let k = 0; k < n; k++) { const b = A.bolha(0.05 + rnd() * 0.07); b.userData = { tb: tb + k * 0.07, x: x + (rnd() - 0.5) * esp, y: y + (rnd() - 0.5) * esp, v: 0.9 + rnd() * 0.6, f: rnd() * 6 }; b.position.z = 6.6; scene.add(b); bolhas.push(b); } };
nascer(0.98, -1.62, -2.9, 12, 0.7);
for (let tb = 2.0; tb < DUR; tb += 1.55) { const [x, y] = cabecaE(tb); nascer(tb, x, y + 0.15, 5); }
function animarBolhas(t) { for (const b of bolhas) { const u = b.userData, age = t - u.tb; const y = u.y + age * u.v, x = u.x + Math.sin(age * 4 + u.f) * 0.07;
  const noTunel = u.x > 8.6; b.visible = age > 0 && y < A.AGUA_Y - 0.08 && !(noTunel && age > 0.9) && age < 9; b.position.x = x; b.position.y = y; } }
/* respingo do pulo */
const coroa = A.coroa(); coroa.position.set(-1.62, A.AGUA_Y, 6.75); scene.add(coroa);
const gotas = []; for (let k = 0; k < 18; k++) { const g = A.gota(0.07 + rnd() * 0.09); g.userData = { vx: (rnd() - 0.5) * 3.4, vy: 2.8 + rnd() * 2.8 }; g.position.z = 6.7; scene.add(g); gotas.push(g); }
function animarRespingo(t) { const age = t - 0.95; for (const g of gotas) { const u = g.userData; const y = A.AGUA_Y + u.vy * age - 9.8 * age * age / 2; g.visible = age > 0 && y > A.AGUA_Y - 0.05 && age < 1.2; g.position.set(-1.62 + u.vx * age, y, 6.7); }
  const c = clamp(age / 0.35); coroa.visible = age > 0 && age < 0.75; coroa.scale.set(0.4 + 0.9 * c, Math.sin(Math.min(1, age / 0.75) * Math.PI) * 1.1, 1); }

/* câmera: [t, x, y, altura] */
const camK = [[0, -0.6, -2.6, 15], [0.9, -0.7, -2.9, 15], [1.6, -0.4, -4.4, 13], [2.4, 2.4, -6.6, 11.5], [3.3, 6.0, -9.2, 10], [4.4, 8.3, -10.9, 8], [5.4, 5.4, -9.0, 11], [6.7, 2.6, -7.4, 11]];
for (const tt of [7.6, 8.6]) { const p = E.pos(tt); camK.push([tt, p[0] + 0.3, p[1] + 0.9, 9]); }
camK.push([9.6, -2.6, -1.7, 9.5], [10.9, 1.8, -6.6, 22], [11.7, -0.5, -11.4, 10], [13.0, 0.8, -12.0, 9], [14.4, 3.2, -12.0, 9], [15.5, 5.6, -11.6, 8.5], [16.6, 7.3, -11.3, 7.5], [17.6, 7.9, -11.2, 7], [18.6, 8.6, -11.1, 6.5], [19.3, 9.4, -11.1, 6.3]);
const CXY = caminho(camK.map(k => [k[0], k[1], k[2]])), CH = caminho(camK.map(k => [k[0], k[3], 0]));

let blocos = [];
function cena(t) {
  const [cx, cy] = CXY.pos(t), ch = CH.pos(t)[0]; enquadrar(camera, cx, cy, ch); ajustarTracos(W, H, Math.pow(16 / ch, 0.35));
  mundo.userData.animar(t);
  /* pai: olha o filho; depois olha a água; põe a mão na testa ao procurar (9,2) */
  pai.userData.pose({ t, olhar: t < 0.9 ? [1, 0] : [0.6, -1], maoTesta: seg(t, 9.15, 9.6), preocupado: seg(t, 9.2, 9.8) * 0.5 });
  /* Erasto em pé: abaixa a máscara, agacha, pula */
  const tau = t - 0.42; emPe.visible = t < 0.97;
  if (tau < 0) { emPe.position.set(-3.1, 0, 6.2); emPe.rotation.z = 0; emPe.userData.pose({ t, mascara: seg(t, 0.08, 0.3), agacha: seg(t, 0.28, 0.42), olhar: [0.6, -0.6] }); }
  else { emPe.position.set(-3.1 + 1.48 * clamp(tau / 0.55), 6.27 * tau - 39.3 * tau * tau / 2, 6.2); emPe.rotation.z = -0.15 * clamp(tau / 0.4); emPe.userData.pose({ t, mascara: 1, olhar: [0.3, -1], bracos: 1 }); }
  /* Erasto nadando */
  nad.visible = t >= 0.97;
  if (nad.visible) { const p = E.pos(t), r = rumo(E, t); let ang = r.ang, dir = r.dir; if (t < 1.6) { ang = lerp(Math.PI / 2, ang, seg(t, 1.0, 1.6)); dir = 1; }
    nad.position.set(p[0], p[1], 6.4); nad.userData.pose({ t, chute: clamp(0.4 + r.v / 2.2, 0.4, 1.6), mira: Math.max(seg(t, 7.6, 7.9) * (1 - seg(t, 8.9, 9.2)), 0.25), angulo: ang, dir }); }
  /* lanterna: acende em 18,1 (pisca uma vez) */
  const on = t >= 18.1 ? (t < 18.16 ? 1 : t < 18.22 ? 0 : 1) : 0; luz.visible = on > 0; luz.scale.setScalar(on ? 0.85 + 0.15 * seg(t, 18.1, 18.4) : 1);
  /* peixe */
  { const p = F.pos(t), r = rumo(F, t, 0.12); fish.position.set(p[0], p[1], 5.5); fish.userData.pose({ t, nado: clamp(r.v / 2, 0.5, 2), dir: r.dir, angulo: r.ang }); }
  animarBolhas(t); animarRespingo(t);
  return quadro(scene, (c, W, H) => {
    vinheta(c, W, H, clamp((-cy - 3) / 9) * 0.35 + seg(t, 17.5, 19.3) * 0.25);
    pilula(c, W, H, ['UMA HISTÓRIA REAL', 'MÉXICO'], Math.max(janela(t, 0.1, 2.4), janela(t, 10.35, 11.5)), seg(t, 10.55, 10.75) * (1 - seg(t, 11.2, 11.5)));
    cracha(c, W, H, 'PESCADOR SUBMARINO · 31', 'ERASTO VALDEZ', janela(t, 6.7, 9.0, 0.35), 0.17);
    { const alvo = paraTela(camera, 9.55, -10.45, W, H); rotulo(c, W, H, 'UMA FENDA ESTREITA', alvo, [clamp(alvo[0] - W * 0.12, W * 0.3, W * 0.7), alvo[1] - H * 0.2], janela(t, 16.99, 19.6, 0.35)); }
    desenharLegenda(c, W, H, blocos, t, LEG);
  });
}
for (const f of FONTES) await carregarFonte(f.nome, f.url, f.peso);
blocos = blocosDeLegenda(await (await fetch('../narracao/palavras.txt')).text(), DUR + INI, LEG);
window.frame = (t) => cena(t + INI);
window.READY = true;
