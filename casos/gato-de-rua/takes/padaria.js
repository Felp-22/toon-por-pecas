/* Take "padaria": trecho v2, falas 1 a 8 do ROTEIRO_PT.md v2 ("Seu Zé da padaria").
   Um cenário (calçada da padaria do Seu Zé, 6 da manhã) e os planos escolhidos pelo tempo da voz real
   (narracao/v2/falas.json e palavras_trecho.txt, medidos na gravação). Nada fora do repositório é lido. */
import { THREE, aplicarEstilo, lerp, clamp, ease, easeOut, seg } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { blocosDeLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import * as P from '../pecas2.js';
import { TOON2, LEGENDA, FONTE } from '../estilo.js';

await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
const FALAS = await (await fetch('../narracao/v2/falas.json')).json();
const PAL = (await (await fetch('../narracao/v2/palavras_trecho.txt')).text()).trim();
const BOCA = await (await fetch('../narracao/v2/boca.json')).json();
aplicarEstilo(TOON2);
const { W, H, camera, quadro } = criarPalco({ fov: 30 });
/* área segura: o assunto sobe e vai um pouco para a esquerda (centro x≈505), igual para todos os planos */
camera.setViewOffset(W, H, Math.round(35 * W / 1080), Math.round(90 * H / 1920), W, H);

const scene = new THREE.Scene();
const hemi = new THREE.HemisphereLight('#fff1de', '#8c7a64', 1.55); scene.add(hemi);
const sol = new THREE.DirectionalLight('#ffd9a8', 2.5); sol.position.set(3, 3.2, 3.4); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 3.5, bottom: -1, near: 0.5, far: 14 }); sol.shadow.bias = -0.0003; sol.shadow.normalBias = 0.012; scene.add(sol, sol.target);
const recorte = new THREE.DirectionalLight('#cfe0ff', 1.1); recorte.position.set(-2.5, 2.2, -3); scene.add(recorte);
const R = P.padaria(scene);
const gato = P.gato(); scene.add(gato);
const ze = P.seuZe(); scene.add(ze);
const fatia1 = P.fatiaMortadela(0.06), fatia2 = P.fatiaMortadela(0.065); scene.add(fatia1, fatia2);

/* ---------- tempos (todos tirados da voz) ---------- */
const F = Object.fromEntries(FALAS.falas.map(f => [f.n, f])); const DUR = FALAS.duracao;
const PALS = PAL.split(';').map(s => { const [w, a, b] = s.split('|'); return { w, a: +a, b: +b }; });
const pal = (txt, depois = 0) => PALS.find(p => p.a >= depois && p.w.toLowerCase().replace(/[^a-zà-ú]/g, '').startsWith(txt)).a;
const T = {
  mortadela: pal('mortadela', F[2].a), sento: pal('sento', F[4].a), sai: pal('sai', F[5].a), praga: pal('praga', F[5].a), cair: pal('cair', F[6].a), anos: pal('anos', F[8].a),
};
T.queda1 = T.mortadela - 0.45;   /* a fatia cai enquanto ele diz "mortadela" e encosta no chão na palavra */
T.solta2 = T.cair - 0.12;        /* a mão do Seu Zé "escorrega" em "cair" */
T.porta = F[3].a + 0.55;         /* porta de aço sobe em "ele abre a porta" */
T.pisca = F[8].b + 0.1;          /* piscada lenta do punch final */
window.EVENTOS = { porta: T.porta, queda1: T.queda1 + 0.33, queda2: T.solta2 + 0.42, ...T, DUR };

/* lugares (metro) */
const GATO = new THREE.Vector3(-0.28, 0, 0.05), ZE_DENTRO = new THREE.Vector3(0.6, 0, -1.75), ZE_PORTA = new THREE.Vector3(0.22, 0, -0.62);
const CHAO1 = new THREE.Vector3(GATO.x + 0.02, 0.005, GATO.z + 0.16), CHAO2 = new THREE.Vector3(GATO.x - 0.04, 0.008, GATO.z + 0.2);
gato.position.copy(GATO);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const bocaEnv = (t) => BOCA.v[Math.max(0, Math.min(BOCA.v.length - 1, Math.round(t * BOCA.fps)))] || 0;
const yawPara = (de, para) => Math.atan2(para.x - de.x, para.z - de.z);

/* ---------- planos: [início, fim, nome] ---------- */
const PLANOS = [
  [0, F[2].a, 'p1_close'],
  [F[2].a, F[2].b, 'p2_fatia'],
  [F[2].b, F[3].a, 'p2_punch'],
  [F[3].a, F[4].a - 0.1, 'p3_porta'],
  [F[4].a - 0.1, F[5].a, 'p4_senta'],
  [F[5].a, T.sai - 0.08, 'p5_grita'],
  [T.sai - 0.08, F[5].b + 0.05, 'p5_zeclose'],
  [F[5].b + 0.05, F[6].a + 0.35, 'p5_nempisca'],
  [F[6].a + 0.35, F[7].a - 0.2, 'p6_cai'],
  [F[7].a - 0.2, F[8].a, 'p7_semquerer'],
  [F[8].a, DUR + 0.01, 'p8_punch'],
];
const planoEm = (t) => PLANOS.find(p => t >= p[0] && t < p[1]) || PLANOS[PLANOS.length - 1];

/* ---------- atuação ---------- */
function atuarGato(t, nome, u) {
  const p = { sentar: 1, malandro: 0.5, olhar: [0, 0], palp: [0, 0], cab: [0, 0, 0], boca: 0, orelhas: [0, 0], rabo: 0.4, pupila: 0.25 };
  const falaGato = !['p5_grita', 'p5_zeclose'].includes(nome);
  if (falaGato) p.boca = bocaEnv(t) * 0.8;
  let yaw = 0.0;
  /* piscadas normais, curtas, fora dos punchs */
  const pisc = (t0) => { const d = t - t0; return d > 0 && d < 0.16 ? Math.sin(d / 0.16 * Math.PI) : 0; };
  let bl = Math.max(pisc(1.25), pisc(6.4), pisc(12.0));
  if (nome === 'p1_close') { p.malandro = 0.55; p.cab = [0.05, -0.04, 0.03]; p.orelhas = [0.1, 0]; }
  if (nome === 'p2_fatia') {
    const caiu = seg(t, T.mortadela + 0.05, T.mortadela + 0.35);
    p.olhar = [0, lerp(0, -0.9, caiu)]; p.cab = [0.05, lerp(-0.02, 0.35, caiu), 0]; p.malandro = lerp(0.5, 0.2, caiu); p.pupila = lerp(0.25, 0.8, caiu); p.orelhas = [-0.1 * caiu, -0.1 * caiu];
  }
  if (nome === 'p2_punch') { p.boca = 0; p.mastiga = 1; p.fatiaBoca = true; p.malandro = 0.75; p.cab = [0.0, -0.06, -0.06]; p.olhar = [0, 0.05]; bl = 0; p.orelhas = [0.15, 0]; }
  if (nome === 'p3_porta') {
    const an = seg(t, F[3].a - 0.2, F[3].a + 1.6); p.sentar = 0; p.rabo = 1; p.cab = [-0.5, -0.15, 0]; p.olhar = [-0.3, 0.2]; p.malandro = 0.3; yaw = -0.6;
    gato.position.set(lerp(-0.9, GATO.x - 0.05, an), Math.abs(Math.sin(t * 9)) * 0.004 * (1 - an), lerp(0.4, GATO.z, an));
  }
  if (nome === 'p4_senta') {
    const s = seg(t, T.sento - 0.05, T.sento + 0.35); p.sentar = s; p.peito = seg(t, T.sento + 0.3, T.sento + 0.7); p.cab = [0.4 * (1 - s), -0.16 * p.peito, 0]; p.malandro = lerp(0.3, 0.85, p.peito); p.olhar = [0, 0];
    p.rabo = 0.2; yaw = lerp(-0.35, 0, s); gato.position.set(lerp(GATO.x - 0.05, GATO.x, s), 0, GATO.z);
  }
  if (nome === 'p5_grita') { p.cab = [0.55, 0.0, 0]; p.olhar = [0.4, 0.5]; p.malandro = 0.7; p.boca = 0; p.peito = 1; p.orelhas = [0, 0.2]; }
  if (nome === 'p5_zeclose') { p.cab = [0.55, -0.1, 0]; p.malandro = 0.8; p.peito = 1; }
  if (nome === 'p5_nempisca') { p.cab = [0, -0.12, 0]; p.malandro = 0.85; p.peito = 1; bl = 0; p.orelhas = [0.05, 0.05]; }
  if (nome === 'p6_cai') { p.cab = [0.1, -0.1, 0]; p.malandro = 0.85; p.peito = 1; bl = 0; }
  if (nome === 'p7_semquerer') { p.cab = [0, -0.05, 0.08]; p.malandro = 0.7; p.olhar = [0, 0]; p.orelhas = [0.2, 0.1]; }
  if (nome === 'p8_punch') {
    p.cab = [0.03, -0.03, lerp(0.05, -0.06, seg(t, F[8].a, F[8].b))]; p.malandro = 0.6; p.olhar = [0, 0];
    /* piscada lenta: fecha 0,35 s, segura 0,22 s, abre 0,3 s */
    const pl = seg(t, T.pisca, T.pisca + 0.35) * (1 - seg(t, T.pisca + 0.57, T.pisca + 0.87)); bl = pl; p.boca *= 1 - seg(t, F[8].b - 0.05, F[8].b + 0.05);
  }
  p.palp = [bl, bl];
  if (!['p3_porta', 'p4_senta'].includes(nome)) gato.position.copy(GATO);
  gato.rotation.y = yaw;
  gato.userData.pose(p, t);
}
const ZE_POSE = { maoD: V(-0.32, 0.05, 0.1), maoE: V(0.32, 0.05, 0.1) };
function atuarZe(t, nome) {
  const p = { ...ZE_POSE, cab: [0, 0, 0], boca: 0, sobr: 0, olhar: [0, 0], olhos: 0 };
  if (t < F[4].a + 0.6) { /* dentro da padaria, porta subindo, espreguiça */
    ze.position.copy(ZE_DENTRO); ze.rotation.y = 0; const es = seg(t, T.porta + 0.7, T.porta + 1.2);
    p.maoD = V(lerp(-0.32, -0.25, es), lerp(0.05, 0.95, es), lerp(0.1, 0.05, es)); p.maoE = V(lerp(0.32, 0.25, es), lerp(0.05, 0.95, es), lerp(0.1, 0.05, es));
    p.boca = 0.7 * es * (1 - seg(t, T.porta + 1.6, T.porta + 1.9)); p.olhos = 0.8 * es; p.cab = [0, -0.2 * es, 0];
  } else {
    ze.position.copy(ZE_PORTA); ze.rotation.y = yawPara(ZE_PORTA, GATO) * 0.85;
    if (nome === 'p5_grita' || nome === 'p5_zeclose') {
      const lev = seg(t, F[5].a, F[5].a + 0.35), ap = seg(t, T.sai - 0.1, T.sai + 0.1);
      p.sobr = -1; p.cab = [0, lerp(0.05, 0.28, lev), 0]; p.olhar = [0, -0.6];
      p.maoD = V(lerp(-0.32, -0.12, lev), lerp(0.05, lerp(0.55, 0.35, ap), lev), lerp(0.1, lerp(0.2, 0.5, ap), lev));
      p.vassoura = [lerp(0.4, lerp(0.2, 1.45, ap), lev), 0, 0.1];
      p.maoE = V(0.36, 0.25, 0.1);
      if (nome === 'p5_zeclose') p.boca = Math.max(0.15, bocaEnv(t)) * (t < F[5].b ? 1 : 0.2);
      p.inclina = 0.12 * ap;
    } else if (t < T.solta2 + 1.2 && t > F[5].b) { /* mão por cima do gato, olhando para o outro lado, assobiando */
      p.cab = [-0.7, -0.25, 0.1]; p.olhos = 0.55; p.sobr = 0.6; p.boca = 0.18 + 0.05 * Math.sin(t * 14);
      const sol = seg(t, T.solta2 - 0.05, T.solta2 + 0.12);
      p.maoE = V(0.14, lerp(0.28, 0.22, sol), 0.5); p.fatia = t < T.solta2; p.maoD = V(-0.33, 0.05, 0.1);
    } else { p.cab = [-0.3, 0.1, 0]; p.olhos = 0.4; }
  }
  ze.userData.pose(p, t);
}
/* fatias: a 1ª cai do alto na frente do gato; a 2ª sai da mão do Seu Zé */
const _m = new THREE.Vector3();
function quedaLivre(obj, de, para, t0, t, giro) {
  const d = t - t0; if (d < 0) { obj.visible = false; return; }
  obj.visible = true; const tq = Math.sqrt(Math.max(0.01, 2 * (de.y - para.y) / 9.8));
  const u = Math.min(1, d / tq);
  obj.position.set(lerp(de.x, para.x, u), u < 1 ? de.y - 0.5 * 9.8 * d * d : para.y + Math.max(0, Math.sin((d - tq) * 18) * 0.012 * Math.exp(-(d - tq) * 10)), lerp(de.z, para.z, u));
  obj.rotation.set(u < 1 ? Math.sin(d * 11) * 0.6 * (1 - u) + giro : 0, giro * 2, u < 1 ? Math.cos(d * 9) * 0.4 * (1 - u) : 0);
}
let maoSolta = null;
function atuarFatias(t, nome) {
  fatia1.visible = false; fatia2.visible = false;
  if (nome === 'p2_fatia') quedaLivre(fatia1, V(CHAO1.x + 0.05, 0.75, CHAO1.z + 0.05), CHAO1, T.queda1, t, 0.3);
  if (['p6_cai', 'p7_semquerer', 'p8_punch'].includes(nome)) {
    if (!maoSolta) { const keep = [ze.position.clone(), ze.rotation.y]; atuarZe(T.solta2, 'p6_cai'); ze.updateMatrixWorld(true); maoSolta = new THREE.Vector3(); ze.userData.bracos[1].mao.getWorldPosition(maoSolta); atuarZe(t, nome); }
    quedaLivre(fatia2, maoSolta, CHAO2, T.solta2, t, -0.4);
  }
}

/* ---------- câmeras ---------- */
function cam(pos, look, fov) { camera.position.copy(pos); camera.lookAt(look); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } }
const G = (dx, dy, dz) => V(GATO.x + dx, dy, GATO.z + dz);
function camera_(t, nome, u) {
  const tr = Math.sin(t * 1.3) * 0.002; /* leve respiração de câmera na mão */
  switch (nome) {
    case 'p1_close': return cam(G(0.04 + tr, 0.3, lerp(0.66, 0.6, u)), G(0, 0.285, 0), 30);
    case 'p2_fatia': return cam(G(0.12, 0.42, 0.95), G(0, 0.17, 0.05), 32);
    case 'p2_punch': return cam(G(-0.01, 0.31, 0.74), G(0, 0.265, 0), 30);
    case 'p3_porta': return cam(V(0.0, 0.95, lerp(3.7, 3.55, u)), V(0.25, 0.95, -1.2), 46);
    case 'p4_senta': return cam(G(0.38, 0.24, 1.2), G(-0.04, 0.15, 0), 34);
    case 'p5_grita': return cam(G(-0.18, 0.28, -0.32 + 0.55), V(ZE_PORTA.x - 0.05, 1.25, ZE_PORTA.z), 46);
    case 'p5_zeclose': { const sh = Math.sin(t * 47) * 0.004 * (1 - u); return cam(V(ZE_PORTA.x - 0.3 + sh, 1.05, ZE_PORTA.z + 1.05), V(ZE_PORTA.x - 0.05, 1.45, ZE_PORTA.z), 40); }
    case 'p5_nempisca': return cam(G(0.0, 0.3, 0.58), G(0, 0.29, 0), 30);
    case 'p6_cai': return cam(V(-0.6, 0.75, 3.5), V(0.0, 0.66, -0.3), 46);
    case 'p7_semquerer': return cam(G(-0.02, 0.3, lerp(0.66, 0.62, u)), G(0, 0.275, 0), 30);
    case 'p8_punch': return cam(G(0.03, 0.29, lerp(0.75, 0.66, ease(u))), G(0, 0.26, 0), 30);
  }
}

/* ---------- mundo: porta de aço e luz de dentro ---------- */
function mundo(t) {
  const ab = seg(t, T.porta, T.porta + 1.1);
  R.porta.position.y = 1.33 + ab * 2.4; R.porta.scale.y = 1 - ab * 0.88; R.porta.position.y = 1.33 + ab * 1.17 + ab * 0.0;
  R.luzDentro.intensity = 6 * ab;
}

/* ---------- legenda (área segura: centro 478,1440; até 88 px; largura até 780) ---------- */
const BLOCOS = blocosDeLegenda(PAL, DUR, LEGENDA);
function legenda(ctx, t) {
  const c = BLOCOS.find(k => t >= k.a - 0.02 && t < Math.min(k.next, k.b + 0.6)); if (!c) return;
  const fs = Math.round(W * LEGENDA.tamanho), age = t - c.a, s = age < 0.08 ? 0.88 + 0.12 * age / 0.08 : 1;
  ctx.save(); ctx.translate(W * LEGENDA.cx, H * LEGENDA.cy); ctx.scale(s, s);
  ctx.font = `${LEGENDA.peso} ${fs}px ${LEGENDA.fonte}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const m = ctx.measureText(c.text).width, lim = W * LEGENDA.largMax; if (m > lim) ctx.scale(lim / m, lim / m);
  ctx.lineJoin = 'round'; ctx.lineWidth = fs * 0.16; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.strokeText(c.text, 0, 0);
  ctx.shadowColor = LEGENDA.sombra; ctx.shadowBlur = fs * 0.2; ctx.shadowOffsetY = fs * 0.06; ctx.fillStyle = LEGENDA.cor; ctx.fillText(c.text, 0, 0); ctx.restore();
}

window.DBG = { THREE, gato, ze, camera, scene, T, PLANOS, BLOCOS };
window.frame = (t) => {
  const pl = planoEm(t), u = clamp((t - pl[0]) / (pl[1] - pl[0])), nome = pl[2];
  mundo(t); atuarZe(t, nome); atuarGato(t, nome, u); atuarFatias(t, nome);
  sol.target.position.set(0, 0, -0.5);
  camera_(t, nome, u);
  return quadro(scene, (ctx) => legenda(ctx, t));
};
window.READY = true;
