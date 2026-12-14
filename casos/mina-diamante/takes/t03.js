/* Take 3 do caso mina-diamante (2,867 s): posto de segurança. O guarda revista o ladrão de braços abertos (apalpa
   o tronco de 0,6 a 1,7 s, depois se abaixa e desce as mãos até a lateral da perna, perto do joelho, em 2,8 s);
   o trabalhador de camisa marrom apoia as mãos na mesa de inspeção; o de capacete branco espera na fila.
   Atuação [papel 5]. Câmera: t03_camera.js (papel 4). Ambiente: ambientePostoSeguranca (Elementos).

   Mundo (marcas de ambientePostoSeguranca, com estes ajustes de Atuação):
   - ladrão em (-3,2; 0; 3,7), de frente para +z; abre os braços em T de 0 a 0,45 s (fora do quadro) e fica assim.
   - guarda em (-3,15; 0; 4,35), de frente para -z (a marca dizia z = 4,45: 10 cm mais perto para as mãos
     alcançarem o tronco sem esticar o braço); pés abertos e um pouco para trás, para os joelhos passarem por fora
     das pernas do ladrão quando ele se abaixa (quadril desce 0,42 m de 1,7 a 2,8 s).
   - camisa marrom em (0,75; 0; 2,3), de frente para -z (marca: z = 2,45; 15 cm mais perto da mesa para as palmas
     chegarem no tampo), palmas no tampo da mesaBandeja (y = 0,92) a partir de 0,5 s.
   - capacete branco em (-0,3; 0; 2,55), de frente para -z, esperando.
   As mãos do guarda encostam na superfície REAL do ladrão: um raio de fora para dentro acha o ponto e a normal do
   colete (tronco) e da calça (pernas) a cada quadro; a palma vai para esse ponto [I-07, I-12]. */
import { THREE, lerp, clamp, aplicarEstilo } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { caminhoDeCamera } from '../../../nucleo/camera.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import { TOON, LEGENDA, FONTE } from '../estilo.js';
import { V, carregarCamera, vistaFixa, malhasDe, superficie, palmaNoPonto, folgaPalma, olharPara, peNoRoot, mix3 } from './t02_t03_atuacao.js';
aplicarEstilo(TOON);
await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso); /* antes das peças: placas desenham texto */
const S = await import('../pecas_cenarios.js'); const P = await import('../pecas_personagens.js');
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const seg = (t, a, b) => sm((t - a) / (b - a));

/* câmera provisória: só para quadros de teste da Atuação enquanto t03_camera.js não existe (marca camT03 do ambiente) */
const PROVISORIA = { DURACAO: 2.867, FOV: [58, 58], TECLAS: [
  [0.0, [2.2, 2.1, 5.6], [-0.5, 1.5, 0.9]], [1.2, [-2.4, 1.75, 5.6], [-3.2, 1.4, 3.7]], [2.867, [-2.55, 1.45, 5.3], [-3.2, 1.1, 3.7]]] };
const CAMD = await carregarCamera(new URL('./t03_camera.js', import.meta.url).href, PROVISORIA);
const DUR = CAMD.DURACAO;
const { W, H, ctx, camera, quadro } = criarPalco({ fov: CAMD.FOV[0] });
const CAM = vistaFixa() || caminhoDeCamera(CAMD.TECLAS, { duracao: DUR, fov: CAMD.FOV });

const scene = new THREE.Scene();
const amb = S.ambientePostoSeguranca(scene); const pc = amb.pecas;

/* ---------------- personagens ---------------- */
const at = (o, x, z, ry) => { o.position.set(x, 0, z); o.rotation.y = ry; scene.add(o); return o; };
const man = at(P.ladrao(), -3.2, 3.7, 0); const u = man.userData; const ESL = u.escala;
const gd = at(P.guarda(), -3.15, 4.35, Math.PI); const ug = gd.userData; const ESG = ug.escala;
const mr = at(P.trabalhadorMarrom(), 0.75, 2.3, Math.PI); const um = mr.userData; const ESM = um.escala;
const br = at(P.trabalhadorBranco(), -0.3, 2.55, Math.PI); const ub = br.userData;
/* medidas dos braços (as mesmas das fábricas em pecas_personagens.js) */
const BR_GUARDA = { maoK: 1.12, braco1: 0.355, braco2: 0.335 }, BR_TRAB = { maoK: 1.05, braco1: 0.34, braco2: 0.32 };
const corpoLadrao = malhasDe(man);
const tampoMesa = malhasDe(pc.mesaBandeja);
/* caixa do tampo: os raios das palmas partem de dentro dela (correção do orquestrador: o raio com z fixo não achava a mesa) */
const CAIXA_MESA = new THREE.Box3().setFromObject(pc.mesaBandeja);

/* pés do guarda no mundo: abertos (0,36 m do centro) e 0,15 m para trás dele (+z), sola no chão */
const PE_G = [-1, 1].map(s => V(-3.15 - s * 0.36, 0.1 * ESG, 4.5)); /* s = +1: lado E dele (mundo -x, porque ele olha para -z) */

const T_BRACOS = [[0.9, 1.48, 0.03], [-0.9, 1.48, 0.03]], R_BRACOS = [[0, 0, -Math.PI / 2], [0, 0, Math.PI / 2]];
const REST_L = [[0.38, 0.84, 0.06], [-0.38, 0.84, 0.06]], MAO_BAIXO = [0, 0, Math.PI];
const est = {};

function atuarLadrao(t) {
  /* abre os braços (0 a 0,45 s), depois fica em T; respira e acompanha o guarda com a cabeça */
  const k = seg(t, 0.0, 0.45); const resp = Math.sin(t * 4.2);
  u.tronco(0.01 * resp, 0, 0);
  u.arms(mix3(REST_L[0], T_BRACOS[0], k).map((v, i) => i === 1 ? v + 0.012 * resp : v), mix3(REST_L[1], T_BRACOS[1], k).map((v, i) => i === 1 ? v + 0.012 * resp : v),
    mix3(MAO_BAIXO, R_BRACOS[0], k), mix3(MAO_BAIXO, R_BRACOS[1], k));
}

/* ponto de contato no ladrão: altura y (mundo), lado s (+1 = mundo +x), raio vindo de fora */
function noLadrao(y, s, z = 0.0) { man.updateMatrixWorld(true); const o = V(man.position.x + s * 0.7, y, man.position.z + z);
  return superficie(corpoLadrao, o, V(-s, 0, 0)); }

function atuarGuarda(t) {
  /* abaixa: quadril desce 0,42 m de 1,7 a 2,8 s; tronco inclina para a frente */
  const desce = 0.42 * seg(t, 1.7, 2.8);
  ug.root.position.y = -desce;
  ug.tronco(0.28 + 0.32 * seg(t, 1.7, 2.8) + 0.01 * Math.sin(t * 3.7), 0, 0);
  const pe = PE_G.map(p => peNoRoot(gd, p, Math.PI)); ug.legs(pe[1].a, pe[0].a, pe[1].r, pe[0].r);
  gd.updateMatrixWorld(true);
  /* altura das mãos: chega no alto do peito (0 a 0,6 s), apalpa descendo até a cintura (0,6 a 1,7 s, três batidas),
     e desce pela lateral das pernas até perto do joelho (1,7 a 2,8 s) */
  const y = t < 0.6 ? 1.42 : t < 1.7 ? lerp(1.42, 1.15, seg(t, 0.6, 1.7)) : lerp(1.12, 0.6, seg(t, 1.7, 2.8));
  const bate = t >= 0.6 && t < 1.7 ? 0.035 * Math.max(0, Math.sin(Math.PI * 2 * (t - 0.6) / 0.367)) : 0; /* solta e volta: 3 batidas */
  const chega = 0.12 * (1 - seg(t, 0.15, 0.6)); /* mãos chegando antes de 0,6 s */
  const res = {};
  for (const [lado, s] of [['E', -1], ['D', 1]]) { /* E do guarda fica do lado -x do mundo */
    const h = noLadrao(y, s); if (!h) continue;
    const p = palmaNoPonto(gd, lado, h.p, h.n, BR_GUARDA, chega + bate); res[lado] = p; }
  const def = [[0.33, 1.0, 0.1], [-0.33, 1.0, 0.1]];
  ug.arms(res.E ? res.E.pulso : def[0], res.D ? res.D.pulso : def[1], res.E && res.E.palma, res.D && res.D.palma);
  ug.mao('E', 0.12); ug.mao('D', 0.12);
  gd.updateMatrixWorld(true);
  const alvo = man.position.clone().setY(y); const [pc0, yc0] = olharPara(gd, alvo, 1, [0.6, 0.7]); ug.cabeca(pc0, yc0, 0);
  est.guarda = { y, bate, chega };
  return alvo;
}

function atuarMarrom(t) {
  /* apoia as palmas no tampo da mesa (0 a 0,5 s) e fica apoiado, com o peso indo de um braço para o outro */
  um.tronco(0.32 * seg(t, 0.0, 0.4), 0.04 * Math.sin(t * 2.2), 0); mr.updateMatrixWorld(true);
  const res = {};
  for (const [lado, dx] of [['E', -0.2], ['D', 0.2]]) { /* E do trabalhador = mundo -x */
    const o = V(THREE.MathUtils.clamp(mr.position.x + dx, CAIXA_MESA.min.x + 0.08, CAIXA_MESA.max.x - 0.08), CAIXA_MESA.max.y + 0.5, THREE.MathUtils.clamp(mr.position.z - 0.55, CAIXA_MESA.min.z + 0.08, CAIXA_MESA.max.z - 0.08)); const h = superficie(tampoMesa, o, V(0, -1, 0)); if (!h) continue;
    res[lado] = palmaNoPonto(mr, lado, h.p, V(0, 1, 0), BR_TRAB, 0.1 * (1 - seg(t, 0.05, 0.5))); }
  if (res.E && res.D) um.arms(res.E.pulso, res.D.pulso, res.E.palma, res.D.palma); um.mao('E', 0.1); um.mao('D', 0.1);
  um.cabeca(0.25, 0.1 * Math.sin(t * 1.3), 0);
}

function atuarBranco(t) {
  /* espera na fila: respira, passa o peso de um pé para o outro, olha para a frente da fila */
  ub.tronco(0.01 * Math.sin(t * 4), 0, 0.025 * Math.sin(t * 1.6)); ub.cabeca(0.02, 0.12 * Math.sin(t * 0.9), 0);
}

let CHUNKS = [];
window.frame = (t) => {
  CAM(camera, t);
  atuarLadrao(t); const alvoMaos = atuarGuarda(t); atuarMarrom(t); atuarBranco(t);
  const [pl, yl] = olharPara(man, alvoMaos.clone().setZ(4.1), 1, [0.6, 0.6]); u.cabeca(pl * 0.8, yl * 0.5, 0); u.olhar(0, -0.5);
  return quadro(scene, (c) => { const ur = clamp((t - 1.8) / 0.1); if (t >= 1.8) S.desenharRotulo(c, W, H, 'REVISTA', ur); desenharLegenda(c, W, H, CHUNKS, t, LEGENDA); });
};
/* contatos para o relatório: window.medir('t1;t2') -> folga (m) entre cada palma e a superfície */
window.medir = (ts) => ts.split(';').map(Number).map(t => { window.frame(t); return { t, guardaE: folgaPalma(gd, 'E', corpoLadrao), guardaD: folgaPalma(gd, 'D', corpoLadrao), marromE: folgaPalma(mr, 'E', tampoMesa), marromD: folgaPalma(mr, 'D', tampoMesa), ...est.guarda }; });
CHUNKS = blocosDeLegenda(await (await fetch('../narracao/t03_palavras.txt')).text(), DUR, LEGENDA);
window.READY = true;
