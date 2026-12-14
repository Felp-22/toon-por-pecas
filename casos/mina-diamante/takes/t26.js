/* Take 26 do caso mina-diamante: "Ninguém mais toca em pedra." (2,15 s). Papel Atuação. Câmera: t26_camera.js.
   Esteira com redoma (ambienteEsteiraRedoma). Sistema [I-12]: todas as pedras em cima da esteira andam juntas a
   0,9 m/s em -x (do fundo à direita para perto da câmera à esquerda), pelo transportador do núcleo; nenhuma anda sozinha.
   Ações:
   - 0 a 0,5 s: o ladrão separa pedras. Mão H (+x) pega em 0,12 s a pedra mais perto do ponto de pega (maisPerto), tira
     do sistema, leva 0,3 m para o lado de cá e devolve à esteira em 0,34 s (volta ao sistema, em outra faixa); a luva
     lg (-x) faz o mesmo em 0,3 s, devolvendo em 0,48 s. O mundo muda: as duas pedras seguem na esteira em outra faixa.
   - 0,45 a 0,72 s: a redoma desce do alto e assenta no corrimão (descer, com o quique da peça).
   - 0,6 a 0,9 s: ele ergue as duas mãos espalmadas até a altura do rosto (susto), longe das pedras; 0,9 s ao fim:
     pose marcada, mãos para cima, boca aberta em "o".
   O ladrão fica 15 cm mais perto da esteira que a marca (z = -0,9), para as mãos alcançarem as pedras por cima do corrimão. */
import { THREE, lerp } from '../../../nucleo/core.js';
import { transportador, maisPerto } from '../../../nucleo/sistemas.js';
import { abrirTake, V, seg, lin, L3, ladraoEmPe, pulsoMao, paraRaiz, maosNoMundo, folga, malhasDe } from './t21_t36_atuacao.js';

const PROV = { FOV: [50, 50], TECLAS: [[0, [-4.2, 2.6, 3.4], [0.2, 1.2, -0.6]], [0.9, [-2.2, 2.0, 2.8], [0.0, 1.4, -0.8]], [2.15, [0, 1.55, 2.4], [0, 1.6, -1.0]]] };
const K = await abrirTake('26', 2.15, PROV);
const { S, P, scene, camera, CAM, quadro, legenda } = K;
const amb = S.ambienteEsteiraRedoma(scene); const pc = amb.pecas;
const lad = P.ladraoFigurino(); const u = lad.userData; lad.position.set(0, 0, -0.9); scene.add(lad);
const ES = u.escala;
const VEL = -0.9, ESTEIRA = transportador({ velocidade: VEL, comprimento: 14, inicio: -7 });
const pedras = pc.pedras.map(m => ({ m, x0: m.position.x, y: m.position.y, z: m.position.z, rot: m.rotation.clone() }));
/* pegas: [lado, instante da pega, instante da devolução, ponto de pega no mundo, deslocamento em z] */
const PEGAS = [['E', 0.12, 0.34, V(0.35, 1.15, -0.32), 0.3], ['D', 0.3, 0.48, V(-0.4, 1.15, -0.32), 0.28]].map(([lado, tg, tr, alvo, dz]) => {
  const it = maisPerto(pedras, (p) => [ESTEIRA.x(p.x0, tg) - alvo.x, 0, p.z - alvo.z], (p) => p.z < -0.1 && !p.pega);
  it.pega = { lado, tg, tr, dz }; return it.pega && { lado, tg, tr, dz, it }; });
/* devolução: a pedra volta ao sistema na faixa nova, com o x0 que dá a posição da devolução nesse instante */
for (const g of PEGAS) { const xr = ESTEIRA.x(g.it.x0, g.tg) + 0.05; g.xr = xr; g.zNovo = g.it.z + g.dz; g.x0Novo = ESTEIRA.x0Para(xr, g.tr); }
const posPedra = (p, t) => { const g = p.pega && PEGAS.find(k => k.it === p);
  if (!g || t < g.tg) return V(ESTEIRA.x(p.x0, t), p.y, p.z);
  if (t >= g.tr) return V(ESTEIRA.x(g.x0Novo, t), p.y, g.zNovo);
  return null; /* na mão */ };

const REST_E = [0.32, 1.5, 0.45], REST_D = [-0.32, 1.5, 0.45];
function maoAlvo(lado, t) {
  /* mãos trabalhando por cima da esteira; na pega vão até a pedra; até a devolução levam a pedra */
  const g = PEGAS.find(k => k.lado === lado); const base = lado === 'E' ? REST_E : REST_D;
  const vai = seg(t, g.tg - 0.12, g.tg), leva = seg(t, g.tg, g.tr), volta = seg(t, g.tr, g.tr + 0.12);
  const pPega = paraRaiz(lad, V(ESTEIRA.x(g.it.x0, g.tg), g.it.y + 0.09, g.it.z)).toArray();
  const pSolta = paraRaiz(lad, V(ESTEIRA.x(g.x0Novo, g.tr), g.it.y + 0.09, g.zNovo)).toArray();
  const cima = Math.sin(Math.PI * leva) * 0.12;
  let a = L3(base, pPega, vai); a = L3(a, [pSolta[0], pSolta[1] + cima, pSolta[2]], leva); a = L3(a, base, volta);
  return a;
}
function atuar(t) {
  const susto = seg(t, 0.6, 0.78);
  ladraoEmPe(u, t, { inclina: 0.22 * (1 - susto) - 0.05 * susto });
  u.cabeca(0.35 * (1 - susto) - 0.05 * susto, 0, 0); u.olhar(0, -0.6 * (1 - susto)); u.boca(0.6 * seg(t, 0.65, 0.8), 0, 0);
  lad.updateMatrixWorld(true);
  const tremE = 0.01 * Math.sin(t * 31) * susto;
  const aE = L3(maoAlvo('E', t), [0.42, 2.08 + tremE, 0.34], susto), aD = L3(maoAlvo('D', t), [-0.42, 2.06 - tremE, 0.34], susto);
  /* palmas viradas para a câmera no susto */
  u.arms(pulsoMao(u, 'E', aE), pulsoMao(u, 'D', aD), L3([0.6, 0, 0], [-0.2, 0, -0.3], susto), L3([0.6, 0, 0], [-0.2, 0, 0.3], susto));
}

window.contatos = (t) => { window.frame(t, true); scene.updateMatrixWorld(true); const m = maosNoMundo(lad); const out = {};
  for (const g of PEGAS) if (t >= g.tg - 0.01 && t <= g.tg + 0.01 || t >= g.tr - 0.01 && t <= g.tr + 0.01) out[`mao${g.lado}_pedra`] = folga([g.it.m], m[g.lado], 0.07 * ES);
  out.mao_vidro = +(0.8 - Math.max(m.E.z, m.D.z)).toFixed(3); return out; };

window.frame = (t, semDesenho) => {
  CAM(camera, t); atuar(t);
  const m = maosNoMundo(lad);
  for (const p of pedras) { const q = posPedra(p, t);
    if (q) { p.m.position.copy(q); p.m.visible = Math.abs(q.x) < 6.9; }
    else { const g = PEGAS.find(k => k.it === p); p.m.position.copy(m[g.lado]).add(V(0, -0.075, 0.02)); p.m.visible = true; } }
  pc.redoma.userData.descer(lin(t, 0.45, 0.72));
  if (semDesenho) return null;
  return quadro(scene, (c) => legenda(c, t));
};
window.READY = true;
