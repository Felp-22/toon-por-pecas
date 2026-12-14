/* Take 17 do caso mina-diamante: "Põe a pedra no motor do caminhão" (2,917 s). Papel Atuação.
   Frente do caminhão gigante: o ladrão está de pé no caixote, de costas para a câmera, com a luva -x encostada na
   grade do radiador e o diamante pinçado na luva +x (pegada da biblioteca) [I-07].
   0,2 a 0,3 s: ele empurra a grade para cima pela parte de baixo (a mão acompanha a grade até onde alcança) e ela
   segue girando pela borda de cima até abrir (regra da grade: gira pela dobradiça de cima; quem a põe em movimento é
   a mão). A grade tem 1,75 m e varre um arco que passa pela cabeça dele: ele se abaixa e recua o tronco enquanto a
   grade passa (0,2 a 0,4 s) e volta.
   0,3 a 1,8 s: inclina o tronco para dentro e estica o braço +x até a saliência do bloco do motor, embaixo do arco da
   mangueira (pontoDiamante); 1,8 s: o diamante encosta na saliência; 1,8 a 2,1 s: a mão solta (o diamante passa a ser
   filho do caminhão, pousado na saliência); 2,1 a 2,6 s: o braço sai vazio.
   2,55 a 2,7 s: a mão -x bate na lateral da abertura do capô (ao alcance) e solta a trava: a grade desce pelo próprio
   peso (aceleração constante) de 2,7 a 2,9 s; ele se abaixa de novo enquanto ela passa.
   ATENÇÃO (decisão da Atuação, para o Revisor/orquestrador): a ficha marca o fechamento como "incerto se ele empurra"
   e a grade aberta fica a 3,7 m de altura, fora do alcance dele; por isso a batida na lateral do capô.
   Mundo: ambientePatioCaminhao (Elementos), marca ladraoNoCaixote. Câmera: t17_camera.js; provisória enquanto não existe. */
import { THREE, lerp, clamp, aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { caminhoDeCamera } from '../../../nucleo/camera.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import { TOON, LEGENDA, FONTE } from '../estilo.js';
import { V, sm, seg, L3, carregarCamera, vistaFixa, pulsoW2, pousar, baseDe, relatorio, distSeg } from './t14_t20_atuacao.js';
aplicarEstilo(TOON);
await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
const A = await import('../pecas.js'); const N = await import('../pecas_t06_t20.js'); const P = await import('../pecas_personagens.js');

const scene = new THREE.Scene();
const amb = N.ambientePatioCaminhao(scene); const mk = amb.marcas, pc = amb.pecas; const cam = pc.caminhao, uc = cam.userData;
/* medidas do caminhão (caminhaoMina, na origem e sem giro): dobradiça da grade em y = 3,825, z = 4,37; grade 1,75 */
const GY = 2.95, GH = 1.75, ZF = uc.frenteGrade, HING = V(0, GY + GH / 2, ZF + 0.02), LADO_ABERTURA = 2.7 / 2;

/* ---------- ladrão no caixote, de costas para a câmera (frente para -z) ---------- */
const lad = P.ladraoFigurino({ diamond: true }); const u = lad.userData; const ESC = u.escala, M = u.medidas; scene.add(lad);
lad.position.copy(mk.ladraoNoCaixote.pos); lad.position.y = pc.caixote.userData.topo; lad.rotation.y = Math.PI;
const dia = u.dia; dia.scale.setScalar(0.55); /* pinçado: pequeno (CASO: tamanho do diamante por take) */
const DIA_P = V(0, 0.075, 0.005), DIA_R = new THREE.Euler(0.12, 0.3, 0);

/* ---------- grade: ângulo no tempo ---------- */
const T_EMPURRA = [0.2, 0.3], T_BATE = 2.62, T_FECHA = [2.7, 2.9];
function anguloGrade(t) {
  if (t < T_EMPURRA[0]) return 0;
  if (t < T_FECHA[0]) { const k = clamp((t - T_EMPURRA[0]) / (T_EMPURRA[1] - T_EMPURRA[0])); return 1 - Math.pow(1 - k, 2.2); }
  const k = clamp((t - T_FECHA[0]) / (T_FECHA[1] - T_FECHA[0])); return 1 - k * k; /* cai: aceleração constante */
}
/* ponto da borda de baixo da grade (mundo), na altura x dada */
/* ponto da grade (mundo): a d da dobradiça descendo pelo painel, na altura x, afastado `fora` da face de dentro do painel
   (0,08 = face da frente) */
const pontoGrade = (u_, d, x = 0, fora = 0.08) => { const a = 1.48 * u_; return V(x, HING.y - d * Math.cos(a) + fora * Math.sin(a), HING.z + d * Math.sin(a) + fora * Math.cos(a)); };
const T_LARGA = 0.207; /* até aqui a mão alcança a grade (grade a ~0,22 rad) */

/* ---------- pose ---------- */
const PEG = { e: [0.17, 0.121, 0.05], d: [-0.17, 0.121, -0.05] };
const PONTO = uc.pontoDiamante.clone(); /* na saliência (mundo = local do caminhão, que está na origem) */
let solto = null;
function abaixa(t) { /* abaixa e recua quando a grade passa pela altura da cabeça */
  const a = seg(t, 0.12, 0.22) * (1 - seg(t, 0.36, 0.55)), b = seg(t, 2.6, 2.7) * (1 - seg(t, 2.86, 2.917 + 0.2));
  return Math.max(a, b);
}
function pose(t) {
  const ab = abaixa(t), entra = seg(t, 0.35, 1.2) * (1 - seg(t, 2.15, 2.6));
  /* ponta dos pés enquanto o braço está dentro do motor: o calcanhar sobe PONTA e a bota gira 0,35 rad para a frente,
     o bico continua no caixote (medido: bico encosta no tampo com PONTA = 0,097) */
  const tip = seg(t, 0.5, 1.0) * (1 - seg(t, 2.15, 2.5)), PONTA = 0.097;
  u.root.position.y = -0.3 * ab + PONTA * tip; /* joelhos dobram no abaixar; corpo sobe na ponta dos pés */
  const ya = 0.3 * ab / ESC; /* tornozelo parado no mundo quando o corpo desce (abaixar) */
  u.calcado('bota'); u.legs([PEG.e[0], PEG.e[1] + ya, PEG.e[2]], [PEG.d[0], PEG.d[1] + ya, PEG.d[2]], [0.35 * tip, 0, 0], [0.35 * tip, 0, 0]);
  /* tronco: recua no abaixar; inclina para dentro do motor e gira para o lado do braço +x */
  u.tronco(-0.32 * ab + 0.28 * entra + 0.005 * Math.sin(t * 5), -0.18 * entra, 0.24 * entra); /* rola para subir o ombro +x acima da borda da abertura */
  u.cabeca(0.1 * entra - 0.15 * ab, 0.12 * entra, 0); u.olhar(0.2 * entra, -0.3 * entra); u.boca(0, 0.2 * seg(t, 2.1, 2.3), 1);
  lad.updateMatrixWorld(true);
  /* mão -x: por baixo da borda de baixo da grade; levanta e acompanha a grade até T_LARGA (onde ainda
     alcança); a grade segue sozinha pelo impulso; a mão sobe mais um pouco e desce para o lado do corpo */
  const lado = u.root.localToWorld(V(-0.38, 0.95, 0.12));
  const capo = V(LADO_ABERTURA + 0.05, 2.35, ZF + 0.22);                                     /* lateral da abertura (frente do capô) */
  const naGrade = pontoGrade(anguloGrade(Math.min(t, T_LARGA)), GH + 0.06, 0.55, 0.04); /* luva por baixo da borda, levantando */
  let mL = t < T_LARGA ? naGrade : naGrade.clone().add(V(0, 0.12 * seg(t, T_LARGA, 0.26), 0.05 * seg(t, T_LARGA, 0.26))).lerp(lado, seg(t, 0.26, 0.45));
  if (t > 2.45) { const vai = seg(t, 2.45, T_BATE) * (1 - seg(t, 2.68, 2.85)); mL = lado.clone().lerp(capo, vai); }
  const tL = V(...u.paraTronco(u.root.worldToLocal(mL.clone()).toArray()));
  /* mão +x: diamante no peito, depois dentro do motor, depois volta vazia */
  const peito = u.root.localToWorld(V(0.18, 1.62, 0.32));
  const sobre = PONTO.clone().add(V(0, 0.2, 0.05)), encosta = PONTO.clone().add(V(0, 0.025, 0));
  let mH = peito.clone().lerp(sobre, seg(t, 0.35, 1.5)); mH.lerp(encosta, seg(t, 1.55, 1.8));
  if (t > 2.1) mH = encosta.clone().lerp(sobre, seg(t, 2.1, 2.25)).lerp(peito.clone().add(V(0, -0.35, 0)), seg(t, 2.2, 2.6));
  const rotH = [-0.4 * entra, 0.2, 0.1];
  const offDia = DIA_P.clone().applyEuler(new THREE.Euler(...rotH)); /* a mão leva o ponto da pegada (onde o diamante fica) ao alvo, com ou sem diamante */
  const tH = V(...u.paraTronco(u.root.worldToLocal(mH.clone()).toArray()));
  u.arms(pulsoW2(tH.toArray(), 'H', offDia), pulsoW2(tL.toArray(), 'L'), rotH, [-1.3, 0, 0.2]);
}
function diamante(t) {
  if (t < 1.9) { if (dia.parent !== u.H) { u.H.add(dia); } dia.position.copy(DIA_P); dia.rotation.copy(DIA_R); solto = null; return; }
  /* solta em 1,9 s: passa a ser do caminhão, pousado na saliência */
  if (!solto) { if (dia.parent !== u.H) u.H.add(dia); dia.position.copy(DIA_P); dia.rotation.copy(DIA_R); pose(1.9); lad.updateMatrixWorld(true); cam.attach(dia); pousar(dia, 2.34); solto = dia.position.clone(); pose(t); }
}
uc.ventilador.rotation.z = 0.25;

const PROVISORIA = { DURACAO: 2.917, FOV: [50, 44], TECLAS: [
  [0.0, [-1.6, 2.0, 8.8], [0.3, 2.6, 4.2]], [0.6, [-1.2, 2.3, 7.6], [0.2, 2.6, 4.0]], [1.0, [-0.9, 2.6, 6.7], [0.1, 2.5, 3.6]],
  [1.8, [-0.6, 2.7, 6.0], [0.1, 2.45, 3.5]], [2.3, [-1.0, 2.4, 7.2], [0.2, 2.5, 3.9]], [2.917, [-1.6, 2.0, 8.7], [0.3, 2.6, 4.2]]] };
const CAMD = await carregarCamera(new URL('./t17_camera.js', import.meta.url).href, PROVISORIA);
const DUR = CAMD.DURACAO;
const { W, H, camera, quadro } = criarPalco({ fov: CAMD.FOV[0] });
const CAM = vistaFixa() || caminhoDeCamera(CAMD.TECLAS, { duracao: DUR, fov: CAMD.FOV });

/* ---------- contatos ---------- */
const R = relatorio(); const WP = (o) => { lad.updateMatrixWorld(true); return o.getWorldPosition(V()); };
const LUVA_L = u.luvas[0];
R.medir('luva -x: centro − borda de baixo da grade (m, até T_LARGA; raio da luva ~0,06)', (t) => { if (t > T_LARGA) return null; const th = 1.48 * anguloGrade(t); const baixo = V(0, -Math.cos(th), Math.sin(th)); return WP(LUVA_L).sub(HING).dot(baixo) - GH; });
R.medir('capacete × grade (m, folga mínima no arco)', (t) => { const a = 1.48 * anguloGrade(t); const ponta = V(0, HING.y - GH * Math.cos(a), HING.z + 0.08 + GH * Math.sin(a)); const c = WP(u.head); c.x = 0; return distSeg(c, V(0, HING.y, HING.z + 0.08), ponta) - 0.33 * ESC; });
R.medir('diamante: base − saliência (m, depois de 1,8 s)', (t) => t >= 1.8 ? baseDe(dia) - 2.34 : null);
R.medir('luva +x × diamante solto (m, 1,9 a 2,1 s)', (t) => t >= 1.9 && t <= 2.1 ? WP(u.H).distanceTo(dia.getWorldPosition(V())) : null);
R.medir('braço +x: folga sobre a borda de baixo da abertura (m, frente e fundo da borda)', (t) => { if (t < 0.5 || t > 2.4) return null; lad.updateMatrixWorld(true); const ui = u.upper.children[0]; const sh = ui.localToWorld(V(0.28, 1.46, 0)), w = WP(u.H); let mn = null; for (const z of [ZF, ZF - 0.2]) { if ((sh.z - z) * (w.z - z) > 0) continue; const k = (sh.z - z) / (sh.z - w.z); const v = lerp(sh.y, w.y, k) - 0.02 - (GY - GH / 2) - 0.078 * ESC; mn = mn == null ? v : Math.min(mn, v); } return mn; });
R.medir('bota +x: bico − tampo do caixote (m, na ponta dos pés)', (t) => { lad.updateMatrixWorld(true); const b = u.botas[1]; const bb = new THREE.Box3().setFromObject(b, true); return bb.min.y - pc.caixote.userData.topo; });
R.medir('ombro +x: altura (m)', () => { lad.updateMatrixWorld(true); return u.upper.children[0].localToWorld(V(0.28, 1.46, 0)).y; });
R.medir('luva -x × lateral do capô (m, na batida)', (t) => Math.abs(t - T_BATE) < 0.03 ? WP(LUVA_L).distanceTo(V(LADO_ABERTURA + 0.05, 2.35, ZF + 0.22)) : null);
R.medir('tronco: frente do peito × frente do capô (m)', () => { lad.updateMatrixWorld(true); const ui = u.upper.children[0]; const peito = ui.localToWorld(V(0, 1.35, 0.27)); return peito.z - (ZF + 0.0); });

let CHUNKS = [];
const frame = (t) => { CAM(camera, t); uc.grade(anguloGrade(t)); pose(t); diamante(t); return quadro(scene, (c) => desenharLegenda(c, W, H, CHUNKS, t, LEGENDA)); };
window.frame = frame; window.contatos = R.rodar(frame);
CHUNKS = blocosDeLegenda(await (await fetch('../narracao/t17_palavras.txt')).text(), DUR, LEGENDA);
window.READY = true;
