/* Take 2 do caso mina-diamante (3,0 s): o ladrão anda até o caixote com o diamante na mão, sobe a bota no caixote,
   abre a boca da bota com uma mão e enfia o diamante com a outra, tira o pé, olha para a câmera e sai.
   Atuação [papel 5]. Câmera: t02_camera.js (papel 4). Ambiente: ambientePatio (Elementos).

   Mundo (1 = 1 m; caixote AMOSTRAS na origem, tampo em y = 0,42):
   - ladrão: anda de (0,14; 0; -1,54) para +z até P_CAIXOTE = (0,19; 0; -0,49) entre 0 e 0,85 s, girando até
     ficar com o rosto para -x/+z (rotation.y = -0,6); bota +x (esquerda dele) no tampo de 0,6 a 0,95 s; mão -x abre a
     boca da bota de 1,05 a 1,9 s; mão +x leva o diamante até a boca (0,95 a 1,45 s) e empurra para dentro (1,45 a
     1,8 s); solta em 1,8 s e o diamante cai até o fundo (some em 1,9 s); bota volta ao chão de 1,9 a 2,2 s; olha
     para a câmera com meio sorriso de 2,1 a 2,3 s; de 2,25 s vira para +z (saída, pórtico em z = 11) e anda,
     chegando a cerca de (0,26; 0; 0,35) em 3,0 s.
   - trabalhador de camisa marrom: anda para +x a 1,35 m/s a partir de (1,5; 0; -8,6).
   - esteira: transportador a 1 m/s (padrão do caso) de (-1,75; 3,2) para (-0,35; -12), pedras grandes e cascalho. */
import { THREE, lerp, clamp, aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { caminhoDeCamera } from '../../../nucleo/camera.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import { transportador } from '../../../nucleo/sistemas.js';
import * as A from '../pecas.js';
import { TOON, LEGENDA, FONTE } from '../estilo.js';
import { V, carregarCamera, vistaFixa, paraTronco, direcaoParaTronco, peNoRoot, olharPara, mix3 } from './t02_t03_atuacao.js';
aplicarEstilo(TOON);
await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso); /* antes das peças: caixote e placas desenham texto */
const S = await import('../pecas_cenarios.js'); const P = await import('../pecas_personagens.js');

/* tempo: sobe-desce suave e trechos */
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const seg = (t, a, b) => sm((t - a) / (b - a));

/* ---------------- ladrão: marcas do mundo ---------------- */
const TH_C = -0.6; /* giro do corpo com o pé no caixote */
const rotY = (v, th) => V(v.x * Math.cos(th) + v.z * Math.sin(th), v.y, -v.x * Math.sin(th) + v.z * Math.cos(th));

/* câmera provisória: só para os quadros de teste da Atuação enquanto t02_camera.js não existe */
const PROVISORIA = { DURACAO: 3.0, FOV: [40, 44], TECLAS: [
  [0.0, [0.3, 0.55, 2.2], [0.15, 1.25, -1.3]], [0.6, [0.3, 0.6, 1.2], [0.15, 1.15, -0.5]], [1.0, [0.45, 0.75, 0.9], [0.1, 0.9, -0.15]],
  [1.6, [0.35, 0.95, 0.45], [-0.05, 0.82, -0.12]], [2.0, [0.5, 1.25, 1.1], [0.15, 1.45, -0.4]], [2.4, [-0.2, 1.0, -1.7], [0.25, 1.0, 1.5]], [3.0, [0.05, 1.0, -1.0], [0.3, 1.3, 8]]] };
const CAMD = await carregarCamera(new URL('./t02_camera.js', import.meta.url).href, PROVISORIA);
const DUR = CAMD.DURACAO;
const { W, H, ctx, camera, quadro } = criarPalco({ fov: CAMD.FOV[0] });
const CAM = vistaFixa() || caminhoDeCamera(CAMD.TECLAS, { duracao: DUR, fov: CAMD.FOV });

const scene = new THREE.Scene();
const amb = S.ambientePatio(scene, { pedras: false }); const pc = amb.pecas;

/* ---------------- sistema: esteira (uma regra: tudo em cima anda a 1 m/s ao longo dela) ---------------- */
const E0 = V(-1.75, 0, 3.2), E1 = V(-0.35, 0, -12), ELEN = E0.distanceTo(E1), ED = E1.clone().sub(E0).normalize(), EN = V(-ED.z, 0, ED.x);
const ESTEIRA = transportador({ velocidade: 1.0, comprimento: ELEN, inicio: 0 }); const BTOP = 1.08;
const belt = []; { let s = 23; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 64; i++) { const rr = 0.07 + r() * 0.07; const k = A.rock(rr, A.C.rock, i + 300); scene.add(k); belt.push({ m: k, s0: i * ELEN / 64 + r() * 0.12, lat: (r() - 0.5) * 0.66, y: BTOP + rr * 0.75, rot: r() * 6 }); }
  for (let i = 0; i < 150; i++) { const rr = 0.03 + r() * 0.03; const k = A.rock(rr, i % 2 ? '#8f5a33' : '#b07a4a', i + 500); k.children.forEach(c => c.visible = false); scene.add(k); belt.push({ m: k, s0: r() * ELEN, lat: (r() - 0.5) * 0.8, y: BTOP + rr * 0.6, rot: r() * 6 }); } }
function placeBelt(t) { for (const it of belt) { const s = ESTEIRA.x(it.s0, t); const p = E0.clone().addScaledVector(ED, s).addScaledVector(EN, it.lat); it.m.position.set(p.x, it.y, p.z); it.m.rotation.set(it.rot, it.rot * 2, 0); it.m.visible = s > 0.12 && s < ELEN - 0.12; } }

/* ---------------- personagens ---------------- */
const man = P.ladrao({ diamond: true }); scene.add(man); const u = man.userData; const ES = u.escala;
const marrom = P.trabalhadorMarrom(); scene.add(marrom); const um = marrom.userData;
const spk = A.sparkle2(0.5); scene.add(spk);
const alta = u.botasAltas[1]; /* bota do lado +x (esquerda dele), a que sobe no caixote */
const dia = u.dia;
const DIA_P = dia.position.clone(), DIA_Q = dia.quaternion.clone();

/* pé no caixote: tornozelo sobre o tampo, pé centrado (o pé vai de -0,12 a +0,30 do tornozelo, no sentido do pé) */
const TOPO = pc.caixote.userData.topo, CX = pc.caixote.position.clone();
const ANK_C = CX.clone().add(rotY(V(0, 0, -0.09), TH_C)); ANK_C.y = TOPO + 0.121 * ES;
const P_C = ANK_C.clone().sub(rotY(V(0.14 * ES, 0, 0.5 * ES), TH_C)); P_C.y = 0; /* corpo com o pé no caixote */
const ANK_R = P_C.clone().add(rotY(V(-0.14 * ES, 0, -0.05 * ES), TH_C)); ANK_R.y = 0.122 * ES; /* pé -x plantado */
const ANK_L2 = P_C.clone().add(rotY(V(0.17 * ES, 0, 0.0), TH_C)); ANK_L2.y = 0.121 * ES; /* pé +x de volta ao chão */
const S0 = V(P_C.x - 0.05, 0, P_C.z - 1.05); const D1 = S0.distanceTo(P_C), T1 = 0.85;
const SAIDA = V(0.3, 0, 11), DIR_S = SAIDA.clone().sub(P_C).setY(0).normalize(), TH_S = Math.atan2(DIR_S.x, DIR_S.z);
const PASSO = 0.3; /* meia passada (unidades do personagem) */
const f1 = (x) => { x = clamp(x); return 1.6 * x - 0.2 * x * x - 0.4 * x * x * x; }; /* chega desacelerando, sem tranco */
/* saída: acelera de 0 a VS em 0,35 s a partir de T2 */
const T2 = 2.28, VS = 1.55, TA = 0.35; const d2 = (t) => { const x = t - T2; if (x <= 0) return 0; if (x < TA) return VS * x * x / (2 * TA); return VS * TA / 2 + VS * (x - TA); };
function corpo(t) {
  if (t < 1.0) { const p = S0.clone().lerp(P_C, f1(t / T1)); return { p, th: TH_C * seg(t, 0.45, 0.95), dist: D1 * f1(t / T1) }; }
  if (t < T2) return { p: P_C.clone(), th: TH_C, dist: D1 };
  /* correção do orquestrador: desvia para +x ao sair, para não atravessar o caixote */
  const d = d2(t); const lado = 0.6 * clamp(d / 0.7); return { p: P_C.clone().addScaledVector(DIR_S, d).add(V(lado, 0, 0)), th: lerp(TH_C, TH_S, seg(t, 2.24, 2.55)) + 0.35 * Math.sin(Math.PI * clamp(d / 0.9)), dist: d };
}
const MAO_BAIXO = [0, 0, Math.PI];
const HROT_PEITO = [0.1, -0.35, 0.12], PULSO_PEITO = [0.27, 1.22, 0.36];
/* -x: luva que segura a boca da bota. Cópia da regra de cotovelo do worker2 para achar o pulso que põe a luva no ponto. */
const cotovelo = (sh, w, side) => { const m = [(sh[0] + w[0]) / 2, (sh[1] + w[1]) / 2, (sh[2] + w[2]) / 2]; const d = Math.hypot(w[0] - sh[0], w[1] - sh[1], w[2] - sh[2]); const b = Math.max(0, 0.5 - d) * 0.6 + 0.03; return [m[0] + side * b, m[1] - b * 0.7, m[2] - b * 0.15]; };
function pulsoDaLuva(alvoTronco, side = -1, k = 0.08) { const SH = [side * 0.28, 1.46, 0]; let w = alvoTronco.clone(); let dir = alvoTronco.clone().sub(V(...SH)).normalize();
  for (let i = 0; i < 6; i++) { w = alvoTronco.clone().addScaledVector(dir, -k); const e = cotovelo(SH, w.toArray(), side); dir = w.clone().sub(V(...e)).normalize(); } return w.toArray(); }
/* aro da boca no ponto de ângulo a (0 = frente, -PI/2 = lado -x), no espaço da boca, com a abertura atual */
function pontoDoAro(a, abre) { const c = A.botaContorno(A.BOTA.boca, abre, 0); const i = Math.round(((a / (Math.PI * 2)) % 1 + 1) % 1 * c.length) % c.length; return V(c[i][0], 0, c[i][1]); }

const qTmp = new THREE.Quaternion(), QD = new THREE.Quaternion().setFromEuler(A.GIRO_NA_BOTA);
let caiu = false; const ARO_A = -1.35; /* onde a luva -x pega o aro: frente-lado de fora da perna, longe do caminho do diamante */
const est = {}; /* medidas do último quadro (para window.medir) */

function atuarLadrao(t) {
  const { p, th, dist } = corpo(t); man.position.copy(p); man.rotation.y = th;
  /* ----- pernas ----- */
  let fase, wWalk; if (t < 1.2) { fase = dist / ES / (4 * PASSO); wWalk = 1 - seg(t, 0.55, 0.9); } else { fase = 0.25 + dist / ES / (4 * PASSO); wWalk = seg(t, T2, T2 + 0.15); }
  const pa = P.passada(fase, { passo: PASSO, sobe: 0.09, quadrilX: 0.15, tornozelo: 0.121, ombroX: 0.28, ombro: 1.46, braco: 0.62, balanco: 0.75 });
  const wBaixa = t < 1.2 ? 1 - seg(t, 0.55, 0.9) : seg(t, T2, T2 + 0.2); /* andando, o quadril desce um pouco (passada longa) */
  const agacha = 0.17 * seg(t, 0.9, 1.4) * (1 - seg(t, 1.85, 2.15)); /* dobra o joelho de apoio para as mãos chegarem na boca da bota */
  u.root.position.y = (-0.045 + pa.dy) * ES * wBaixa - agacha;
  man.updateMatrixWorld(true);
  const mundo = (l) => { const w = u.root.localToWorld(V(...l)); w.y = l[1] * ES; return w; }; /* pé no chão mesmo com o quadril baixo */
  let FL, FR; /* tornozelos no mundo */
  if (t < 1.2) {
    const wl = mundo(pa.pe), wr = mundo(pa.pd);
    const h = seg(t, 0.58, 0.95), v = seg(t, 0.55, 0.8); /* +x: sobe primeiro, depois vai para a frente (passa por cima da quina) */
    FL = V(lerp(wl.x, ANK_C.x, h), lerp(wl.y, ANK_C.y, v) + Math.sin(Math.PI * seg(t, 0.55, 0.95)) * 0.12, lerp(wl.z, ANK_C.z, h));
    const r = seg(t, 0.55, 0.85); FR = wr.clone().lerp(ANK_R, r);
  } else if (t < T2) {
    const h = seg(t, 1.9, 2.15), v = seg(t, 1.95, 2.2); /* +x: primeiro para trás, depois desce */
    FL = V(lerp(ANK_C.x, ANK_L2.x, h), lerp(ANK_C.y, ANK_L2.y, v) + Math.sin(Math.PI * seg(t, 1.9, 2.2)) * 0.06, lerp(ANK_C.z, ANK_L2.z, h));
    FR = ANK_R.clone();
  } else { const wl = mundo(pa.pe), wr = mundo(pa.pd); FL = ANK_L2.clone().lerp(wl, wWalk); FR = ANK_R.clone().lerp(wr, wWalk); }
  const giroL = t < 1.2 ? lerp(th, TH_C, seg(t, 0.55, 0.9)) : t < T2 ? TH_C : lerp(TH_C, th, wWalk);
  const giroR = t < 1.2 ? lerp(th, TH_C, seg(t, 0.55, 0.85)) : t < T2 ? TH_C : lerp(TH_C, th, wWalk);
  const L = peNoRoot(man, FL, giroL), R = peNoRoot(man, FR, giroR);
  u.legs(L.a, R.a, L.r, R.r);
  /* ----- tronco e cabeça ----- */
  const inclina = 0.06 + 0.68 * seg(t, 0.85, 1.45) - 0.68 * seg(t, 1.85, 2.2) - 0.04 * seg(t, 2.0, 2.2);
  const torce = 0.3 * seg(t, 0.9, 1.3) * (1 - seg(t, 1.85, 2.15)); /* ombro -x vem para a frente: a mão -x alcança a boca da bota */
  const respira = 0.012 * Math.sin(t * 5.5);
  u.tronco(inclina + respira, torce, 0.03 * seg(t, 0.9, 1.3) * (1 - seg(t, 1.85, 2.15)));
  man.updateMatrixWorld(true);
  /* ----- boca da bota e mãos ----- */
  const boca = alta.boca; boca.updateMatrixWorld(true);
  const bocaMundo = (v) => boca.localToWorld(v.clone());
  const raiz = (w) => u.root.worldToLocal(w.clone());
  /* diamante: no peito -> entrada da bota -> caminho até k = 0,35 (empurrado pela mão) -> cai até o fundo */
  const kEmp = 0.35 * seg(t, 1.45, 1.8);
  let abre = 0;
  if (t < 1.8) {
    if (caiu) { u.diamanteNaMao(); caiu = false; }
    let alvoW, qW; /* posição e giro do diamante no mundo */
    if (t >= 0.95) {
      const kPath = kEmp; abre = A.aberturaNaBota(kPath) * seg(t, 1.05, 1.3);
      alta.abrir(abre); boca.updateMatrixWorld(true);
      const pPath = bocaMundo(A.caminhoNaBota(kPath)); const qPath = boca.getWorldQuaternion(new THREE.Quaternion()).multiply(QD);
      /* ponto de partida: onde o diamante estaria no peito */
      alvoW = pPath; qW = qPath;
      const b = seg(t, 0.95, 1.45);
      if (b < 1) { /* trazendo do peito: posição no peito calculada com a pose do peito */
        const hPeito = peitoMundo(); alvoW = hPeito.p.clone().lerp(pPath, b); qW = hPeito.q.clone().slerp(qPath, b); }
    } else { const hPeito = peitoMundo(); alvoW = hPeito.p; qW = hPeito.q; }
    /* mão +x: dedos para baixo e para trás (empurra de cima e da frente); a pega fica igual, só o diamante gira na mão */
    const bW = seg(t, 0.95, 1.4);
    const qMaoPeito = new THREE.Quaternion().setFromEuler(new THREE.Euler(...HROT_PEITO));
    /* dedos para baixo (eixo y da mão) e polegar para dentro (-x): a palma em concha fica do lado de fora e o dorso
       da mão fica acima da boca, longe da calça (frente da calça em z ~ 0,11 da boca) e do aro da frente */
    const yDesce = direcaoParaTronco(man, bocaMundo(V(0, -1, 0)).sub(bocaMundo(V(0, 0, 0))).normalize());
    const zMao = direcaoParaTronco(man, bocaMundo(V(-1, 0, 0)).sub(bocaMundo(V(0, 0, 0))).normalize());
    const xMao = V().crossVectors(yDesce, zMao).normalize(); const zOrt = V().crossVectors(xMao, yDesce).normalize();
    const qMaoBota = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xMao, yDesce, zOrt));
    const qMao = qMaoPeito.clone().slerp(qMaoBota, bW); const hrot = new THREE.Euler().setFromQuaternion(qMao).toArray().slice(0, 3);
    let wr;
    if (t < 0.95) wr = PULSO_PEITO;
    else wr = u.pulsoPara(raiz(alvoW).toArray(), hrot, 'diamante');
    /* mão -x: balança andando; depois pega o aro da bota e puxa (é ela que abre a boca) */
    const lBal = [lerp(-0.36, pa.pulsoD[0], wWalk), lerp(0.86, pa.pulsoD[1], wWalk), lerp(0.08, pa.pulsoD[2], wWalk)];
    const gW = seg(t, 1.0, 1.25);
    const aro = bocaMundo(pontoDoAro(ARO_A, abre)); const fora = bocaMundo(pontoDoAro(ARO_A, abre).setY(0).normalize().multiplyScalar(0.05).add(pontoDoAro(ARO_A, abre))).sub(aro);
    const pega = aro.clone().add(fora).add(bocaMundo(V(0, 0.03, 0)).sub(bocaMundo(V())));
    const wlPega = pulsoDaLuva(paraTronco(man, pega));
    const wl = mix3(lBal, wlPega, gW);
    u.arms(t < 0.95 ? PULSO_PEITO : wr, wl, hrot, [lerp(0, 0.2, gW), lerp(0, 0.5, gW), Math.PI]);
    man.updateMatrixWorld(true);
    /* diamante na mão: a posição da pega não muda; o giro vai para o giro do caminho (de lado na boca) */
    dia.position.copy(DIA_P);
    const qPai = dia.parent.getWorldQuaternion(new THREE.Quaternion());
    dia.quaternion.copy(t < 0.95 ? DIA_Q : DIA_Q.clone().slerp(qPai.clone().invert().multiply(qW), seg(t, 0.95, 1.45)));
    est.alvoDiamante = alvoW; est.wr = wr; est.wl = wl;
  } else {
    /* soltou: o diamante cai pelo caminho livre até o fundo (gravidade: acelera) e some em 1,9 s */
    const q = clamp((t - 1.8) / 0.1); u.diamanteNaBota(1, 0.25 + 0.75 * (0.35 + 0.65 * q * q)); caiu = true;
    abre = alta.abertura();
    /* mão -x segura o aro até 1,9 s e solta; a boca fecha quando a mão solta */
    if (t >= 1.9) { abre = alta.abertura() * (1 - seg(t, 1.9, 2.0)); alta.abrir(abre); }
    const sai = seg(t, 1.9, 2.15); boca.updateMatrixWorld(true);
    const aro = bocaMundo(pontoDoAro(ARO_A, abre)); const fora = bocaMundo(pontoDoAro(ARO_A, abre).setY(0).normalize().multiplyScalar(0.05).add(pontoDoAro(ARO_A, abre))).sub(aro);
    const pega = aro.clone().add(fora).add(bocaMundo(V(0, 0.03, 0)).sub(bocaMundo(V())));
    const wlPega = pulsoDaLuva(paraTronco(man, pega));
    const rest = [-0.38, 0.84, 0.06], restR = [0.38, 0.84, 0.06];
    /* mão +x: sobe vazia de volta (1,8 a 2,1 s) */
    const wr0 = est.wrSolta || (est.wrSolta = est.wr || [0.3, 1.0, 0.4]);
    const subir = seg(t, 1.8, 2.15);
    let wr = mix3(wr0, restR, subir), wl = mix3(wlPega, rest, sai);
    if (t >= T2) { wr = mix3(wr, pa.pulsoE, wWalk); wl = mix3(wl, pa.pulsoD, wWalk); }
    u.arms(wr, wl, [lerp(0.2, 0, subir), lerp(-0.4, 0, subir), Math.PI * subir], [lerp(0.2, 0, sai), lerp(0.5, 0, sai), Math.PI]);
  }
  /* olhar: para a frente andando; para a bota trabalhando; para a câmera em 2,1 a 2,3 s; para a saída depois */
  man.updateMatrixWorld(true);
  const camP = camera.position.clone();
  const [pB, yB] = olharPara(man, bocaMundo(V(0, 0, 0.15)), 1, [0.6, 0.6]);
  const [pC, yC] = olharPara(man, camP, 1, [0.9, 0.45]);
  const wB = seg(t, 0.8, 1.1) * (1 - seg(t, 1.9, 2.1)), wC = seg(t, 2.0, 2.15) * (1 - seg(t, 2.32, 2.5));
  u.cabeca(lerp(lerp(0.05, pB, wB), pC, wC), lerp(lerp(0, yB, wB), yC, wC) + Math.sin(t * 7) * 0.015, 0);
  u.boca(0, 0.8 * seg(t, 2.08, 2.2) * (1 - seg(t, 2.4, 2.55)), 1);
  u.olhar(0, -0.6 * wB);
  return { abre };
}
/* onde o diamante fica com a mão no peito (pose do peito aplicada de verdade e lida do diamante) */
function peitoMundo() { u.arms(PULSO_PEITO, [-0.36, 0.86, 0.08], HROT_PEITO); dia.position.copy(DIA_P); dia.quaternion.copy(DIA_Q); man.updateMatrixWorld(true);
  return { p: dia.getWorldPosition(V()), q: dia.getWorldQuaternion(new THREE.Quaternion()) }; }

function atuarMarrom(t) {
  const x = 1.5 + 1.35 * t; marrom.position.set(x, 0, -8.6); marrom.rotation.y = Math.PI / 2;
  const e = um.escala || 1; const pa = P.passada((x - 1.5) / e / (4 * 0.28) + 0.1, { passo: 0.28, sobe: 0.08, quadrilX: 0.12, tornozelo: 0.122, ombroX: 0.28, ombro: 1.46, braco: 0.62, balanco: 0.75 });
  um.legs(pa.pe, pa.pd); um.root.position.y = (-0.035 + pa.dy) * e; um.arms(pa.pulsoE, pa.pulsoD); um.cabeca(0.05, -0.1, 0);
}

let CHUNKS = [];
window.frame = (t) => {
  placeBelt(t); CAM(camera, t);
  atuarMarrom(t);
  atuarLadrao(t);
  /* brilho no diamante de 1,6 a 1,7 s (ficha) */
  const sv = Math.max(0, 1 - Math.abs(t - 1.65) / 0.07); spk.visible = sv > 0.01 && dia.visible;
  if (spk.visible) { dia.getWorldPosition(spk.position); spk.position.add(V(0.02, 0.05, 0.03)); spk.scale.setScalar(0.25 + 0.75 * sv); spk.quaternion.copy(camera.quaternion); spk.rotateZ(t * 2); }
  return quadro(scene, (c) => desenharLegenda(c, W, H, CHUNKS, t, LEGENDA));
};
/* medidas de contato para o relatório: window.medir('t1,t2,...') */
window.medir = (ts) => ts.split(';').map(Number).map(t => { window.frame(t); man.updateMatrixWorld(true);
  const sh = u.upper.children[0].localToWorld(V(0.28, 1.46, 0)), shL = u.upper.children[0].localToWorld(V(-0.28, 1.46, 0));
  const H = u.H.getWorldPosition(V()), G = u.luvas[0].getWorldPosition(V());
  const sola = new THREE.Box3().setFromObject(alta.pe).min.y, solaR = new THREE.Box3().setFromObject(u.botasAltas[0].pe).min.y;
  return { t, alcanceMaoDiamante: +(sh.distanceTo(H) / ES).toFixed(3), alcanceLuva: +(shL.distanceTo(G) / ES).toFixed(3), solaBotaX: +sola.toFixed(3), solaBotaMenosX: +solaR.toFixed(3), tampo: TOPO, abertura: +alta.abertura().toFixed(2), diamanteVisivel: dia.visible, boca: alta.boca.getWorldPosition(V()).toArray().map(v => +v.toFixed(3)), frente: rotY(V(0, 0, 1), man.rotation.y).toArray().map(v => +v.toFixed(2)) }; });
CHUNKS = blocosDeLegenda(await (await fetch('../narracao/t02_palavras.txt')).text(), DUR, LEGENDA);
window.READY = true;
