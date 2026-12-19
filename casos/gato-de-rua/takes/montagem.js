/* Montagem do caso gato-de-rua: um só cenário (a calçada de Mainha) e 19 planos escolhidos pelo tempo.
   Tabela de planos = PLANO.md. A página nunca lê nada fora do repositório (nem a referência). */
import { THREE, aplicarEstilo, lerp, clamp, ease, seg, back } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { blocosDeLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import * as A from '../pecas.js';
import { PALETA as C, TOON, LEGENDA, GRITO, FECHO, FONTE } from '../estilo.js';
aplicarEstilo(TOON);
const { W, H, camera, quadro } = criarPalco({ fov: 40 });
const scene = new THREE.Scene();
const hemi = new THREE.HemisphereLight('#ffffff', '#c9b9a0', 1.5); scene.add(hemi);
const sol = new THREE.DirectionalLight('#fff2dc', 2.1); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 40 }); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.015; scene.add(sol, sol.target);
const luzPorta = new THREE.PointLight('#ffc46a', 0, 7, 1.4); luzPorta.position.set(1.25, 1.4, -2.75); scene.add(luzPorta);
const luzPoste = new THREE.SpotLight('#ffe2a0', 0, 10, 0.75, 0.6, 1.0); luzPoste.position.set(-1.7, 4, 1.55); luzPoste.target.position.set(-0.3, 0, 0.3); scene.add(luzPoste, luzPoste.target);
const R = A.rua(scene);
const gato = A.gato(); scene.add(gato);
const mae = A.mainha(); scene.add(mae);
const roda = A.roda(); scene.add(roda);
const casinha = A.casinha(); scene.add(casinha);
const tig = A.tigela(); scene.add(tig);

/* lugares (metro) */
const RODA = new THREE.Vector3(0.34, 0, 0.2), GATO0 = [-0.18, 0, 0.12], DEITADO = [-0.12, 0, 0.4], CAIXA = [-0.64, 0, -0.52];
const M_DIA = [1.0, 0, 0.85], CADEIRA = [0.45, 0.1, -2.42], M_NOITE = [0.55, 0.1, -1.58];
roda.position.copy(RODA); casinha.position.set(...CAIXA); casinha.rotation.y = 0.22; tig.position.set(-0.3, 0, -0.18);
const CENTRO_RODA = new THREE.Vector3(RODA.x, roda.userData.Y, RODA.z);

/* giro da roda: velocidade (rad/s) e ângulo integrado */
const vel = (t) => t < 20.5 ? 0 : t < 26.62 ? lerp(3, 17, ease((t - 20.5) / 3.9)) : 17 * Math.exp(-(t - 26.62) / 1.6) * clamp((33.2 - t) / 1.2);
const DT = 0.002, ANG = [0]; for (let i = 1; i * DT < 43; i++) ANG.push(ANG[i - 1] + vel(i * DT) * DT);
const angulo = (t) => ANG[Math.max(0, Math.min(ANG.length - 1, Math.round(t / DT)))];

/* luz do mundo: dia -> fim de tarde (relógio) -> noite (luz apaga em 17,47) */
const cor = (a, b, u) => new THREE.Color(a).lerp(new THREE.Color(b), u);
const NOITE = 17.47;
const portaAberta = (t) => t < 16.2 ? 0 : t < 16.5 ? ease((t - 16.2) / 0.3) : t < 16.8 ? 1 : t < 17.0 ? 1 - ease((t - 16.8) / 0.2) : t < 24.42 ? 0 : ease((t - 24.42) / 0.35);
function luzDoMundo(t) {
  const ta = seg(t, 10.6, 12.6), n = t >= NOITE;
  scene.background = n ? new THREE.Color(C.ceuNoite) : cor(C.ceuDia, C.ceuTarde, ta);
  if (n) { hemi.color.set('#7c84d6'); hemi.groundColor.set('#2a2a55'); hemi.intensity = 1.05; sol.color.set('#a6b4ff'); sol.intensity = 0.7; sol.position.set(-3, 6, 3); }
  else { hemi.color.copy(cor('#ffffff', '#ffd0a8', ta)); hemi.groundColor.copy(cor('#c9b9a0', '#9a7068', ta)); hemi.intensity = lerp(1.5, 1.15, ta); sol.color.copy(cor('#fff2dc', '#ffa265', ta)); sol.intensity = lerp(2.1, 1.6, ta); sol.position.set(lerp(3, 6, ta), lerp(7, 3.2, ta), lerp(5, 4, ta)); }
  sol.target.position.set(0, 0, -0.5);
  const acesa = (t > 11.6 && t < NOITE) ? ease((t - 11.6) / 0.4) : (t > 24.5 ? 1 : 0);
  R.vidro.color.copy(n ? cor(C.vidroApagado, C.vidroAceso, acesa) : cor(cor(C.vidroDia, '#6a7aa0', ta), C.vidroAceso, acesa));
  R.lampMat.color.copy(cor('#d9d3c2', C.lampada, acesa));
  R.posteMat.color.set(n ? C.lampada : '#8a8a80'); luzPoste.intensity = n ? 9 : 0; R.lua.visible = n;
  const pa = portaAberta(t); R.portaPiv.rotation.y = pa * 1.45;
  R.dentroMat.color.copy(cor('#3a2f2a', C.luzPorta, t > 24 ? pa : 0)); luzPorta.intensity = t > 24 ? pa * 5 : 0;
  /* relógio: gira rápido enquanto Mainha encara (10,5 a 12,7) */
  const voltas = 0.15 + 4 * ease((t - 10.5) / 2.2) + t * 0.002;
  R.pM.rotation.z = -voltas * Math.PI * 2; R.pH.rotation.z = -(voltas / 12 + 0.35) * Math.PI * 2;
}

/* ---------- atuação: Mainha ---------- */
const yawPara = (de, para) => Math.atan2(para[0] - de[0], para[2] - de[2]);
function atuarMainha(t) {
  const p = { noite: t >= NOITE }; let pos = M_DIA, yaw = yawPara(M_DIA, GATO0), vis = true;
  if (t < 10.4) {
    p.cab = [0.25, 0.42, 0.06]; p.sobr = [0.35, 0.35]; p.boca = 0.12; p.olhar = [0, -0.6];
    const aponta = seg(t, 2.35, 2.75) * (1 - seg(t, 4.7, 5.1));
    if (aponta > 0.02) p.bracoE = { alvo: new THREE.Vector3(lerp(1.1, 0.2, aponta), lerp(0.4, 1.05, aponta), lerp(0.9, 1.5, aponta)) };
    if (!(aponta > 0.02)) p.bracoE = [0, 0.15, -0.25]; p.bracoD = [0, 0.15, -0.25];
    if (t > 3.15 && t < 4.75) p.boca = 0.18 + 0.3 * Math.abs(Math.sin((t - 3.15) * 13));
    p.cab[2] = 0.06 + 0.1 * Math.sin(t * 2.2);
  } else if (t < 16.3) {
    pos = CADEIRA; yaw = 0; p.sentada = 1 - seg(t, 15.9, 16.3);
    p.cab = [-0.22, 0.28, 0]; p.olhar = [-0.3, -0.7]; p.olhos = [0.8, 0.8]; p.sobr = [-0.4, -0.4];
    p.bracoE = [-0.3, 0.22, -1.85, 1.15]; p.bracoD = [-0.22, 0.22, -1.95, -1.15]; /* braços cruzados */
    /* bocejo grande */
    const boc = seg(t, 14.85, 15.15) * (1 - seg(t, 15.5, 15.8));
    if (boc > 0) { p.boca = boc; p.cab = [-0.22 * (1 - boc), 0.28 - 0.6 * boc, 0]; p.olhos = [0.8 * (1 - boc), 0.8 * (1 - boc)]; p.bracoE = [lerp(-1.25, -2.9, boc), lerp(0.32, 0.25, boc), lerp(-1.75, -0.2, boc)]; p.bracoD = [lerp(-1.1, -2.9, boc), lerp(0.4, 0.25, boc), lerp(-1.85, -0.2, boc)]; p.troncoX = -0.12 * boc; }
    const lev = seg(t, 15.9, 16.3); if (lev > 0) { p.cab = [0, 0.1, 0]; p.bracoE = [0, 0.12, -0.2]; p.bracoD = [0, 0.12, -0.2]; p.olhos = [0.6, 0.6]; }
  } else if (t < 17.0) {
    const u = ease((t - 16.3) / 0.65); pos = [lerp(0.45, 1.25, u), 0.1 + Math.abs(Math.sin(t * 9)) * 0.02, lerp(-2.25, -3.55, u)];
    yaw = yawPara([0.45, 0, -2.25], [1.25, 0, -3.55]); p.bracoE = [Math.sin(t * 9) * 0.3, 0.12, -0.2]; p.bracoD = [-Math.sin(t * 9) * 0.3, 0.12, -0.2]; p.olhos = [0.5, 0.5];
    vis = t < 16.92;
  } else if (t < 27.9) {
    vis = t > 24.6; const u = seg(t, 25.0, 25.8);
    pos = [1.25, 0.1, lerp(-3.45, -2.75, u)]; yaw = 0; p.cab = [0, 0.2, 0]; p.olhos = [0.6, 0.6]; p.bracoE = [0, 0.12, -0.2]; p.bracoD = [0, 0.12, -0.2];
  } else {
    pos = M_NOITE; yaw = yawPara(M_NOITE, [RODA.x, 0, RODA.z]);
    p.bracoE = [0.3, 0.55, -1.7]; p.bracoD = [0.3, 0.55, -1.7]; /* mãos na cintura */
    if (t < 32.4) { p.cab = [0.0, 0.5, 0.12]; p.olhos = [0.5, 0.42]; p.sobr = [0.9, -0.5]; p.olhar = [0, -0.8]; }
    else { const u = seg(t, 32.45, 32.8); p.cab = [lerp(0, -0.42, u), 0.55, lerp(0.12, -0.05, u)]; p.olhos = [lerp(0.5, 0.3, u), lerp(0.42, 0.3, u)]; p.sobr = [lerp(0.9, -0.7, u), lerp(-0.5, -0.7, u)]; p.olhar = [-0.5 * u, -0.8]; }
  }
  mae.visible = vis; mae.rotation.y = yaw; mae.position.set(pos[0], pos[1] - 0.5 * (p.sentada || 0), pos[2]);
  mae.userData.pose(p);
}

/* ---------- atuação: gato ---------- */
function atuarGato(t) {
  const p = { tempo: t, sent: 1 }; let pos = GATO0, yaw = 0.3;
  if (t < 10.4) {
    const paraRoda = 1.05, paraCam = -0.18, paraMae = 0.62;
    let ya = paraCam, pi = 0;
    if (t < 2.2) ya = lerp(paraCam, paraRoda, seg(t, 1.15, 1.55));
    else if (t < 4.8) { ya = paraMae; pi = -0.5; }
    else if (t < 6.7) { ya = lerp(paraMae, paraRoda, seg(t, 4.8, 5.2)); pi = lerp(-0.5, 0.05, seg(t, 4.8, 5.2)); }
    else if (t < 8.6) { ya = lerp(paraRoda, paraMae, seg(t, 6.8, 7.15)); pi = lerp(0.05, -0.55, seg(t, 6.8, 7.15)); p.olhar = [0.4, 0.7]; }
    else { ya = paraCam + 0.05; pi = 0.02; p.olhos = [0.62, 0.62]; const pis = Math.max(0, 1 - Math.abs(t - 9.55) / 0.22); if (pis > 0) p.olhos = [0.62 * (1 - pis), 0.62 * (1 - pis)]; }
    p.cab = [ya, pi, 0];
    if (t < 8.6 && t > 0.3) { const pis = Math.max(0, 1 - Math.abs(t - 3.6) / 0.09) + Math.max(0, 1 - Math.abs(t - 7.9) / 0.09); if (pis > 0) p.olhos = [1 - pis, 1 - pis]; }
  } else if (t < 17.0) {
    yaw = yawPara(GATO0, CADEIRA); p.cab = [0, -0.3, 0]; p.olhar = [0, 0.5];
    if (t > 12.8) { const u = seg(t, 12.95, 13.3); p.olhos = [lerp(1, 0.32, u), lerp(1, 0.32, u)]; p.cab = [0, -0.3, 0.06 * u]; }
    if (t > 14.7) { p.olhos = [0.5, 0.5]; }
  } else if (t < 20.5) {
    pos = [CAIXA[0] + 0.02, 0.016, CAIXA[2] - 0.02]; yaw = 0.22 + Math.PI / 2; p.sent = 0; p.deit = 1; p.lado = -1; p.dobra = 1;
    p.cab = [-0.9, 0.15, 0.9]; p.olhos = [0, 0];
    if (t > 18.95) { const u = seg(t, 18.95, 19.25); p.olhos = [0, u * 1.05]; p.olhar = [0.6 * seg(t, 19.6, 19.9), 0.2]; }
  } else if (t < 26.62) {
    pos = [RODA.x, 0.05, RODA.z]; yaw = Math.PI / 2; p.sent = 0; p.corre = 1; p.fase = angulo(t) * 3.2;
    p.olhos = [0.75, 0.75]; p.boca = 0.35; p.cab = [0, 0.05, 0];
    if (t > 24.3) { const u = seg(t, 24.3, 24.45); p.olhos = [lerp(0.75, 1.3, u), lerp(0.75, 1.3, u)]; p.ericado = u * 0.6; p.boca = lerp(0.35, 0.1, u); p.cab = [-0.5 * u, 0, 0]; }
  } else {
    /* pulo para fora da roda e cai duro (26,62 a 26,95) */
    const u = clamp((t - 26.62) / 0.33), arco = Math.sin(u * Math.PI) * 0.17;
    pos = [lerp(RODA.x, DEITADO[0], u), lerp(0.05, 0, u) + arco, lerp(RODA.z, DEITADO[2], u)];
    yaw = Math.PI / 2; p.sent = 0; p.deit = ease(u); p.lado = -1; p.duro = 1; p.olhos = [0, 0]; p.cab = [0, 0, 0];
    const quica = t > 26.95 && t < 27.15 ? Math.sin((t - 26.95) / 0.2 * Math.PI) * 0.025 : 0; pos = [pos[0], pos[1] + quica, pos[2]];
    if (t > 34.4 && t < 36.7) { const e = seg(t, 35.55, 35.75); p.olhos = [0, e]; p.olhar = [-0.3 * e, 0.8 * e]; }
    if (t >= 36.7) { const e = seg(t, 36.72, 36.85); p.olhos = [lerp(0, 1.35, e), lerp(0, 1.35, e)]; p.boca = 0.9 * e; p.ericado = e; p.cab = [0, -0.1 * e, -0.9 * e]; p.olhar = [0, 0]; }
    if (t >= 39.3) {
      pos = DEITADO; yaw = 0; p.sent = 1; p.deit = 0; p.duro = 0; p.ericado = 0; p.boca = 0.12; p.olhos = [1, 1]; p.cab = [0.12, 0.08, 0.1]; p.olhar = [0, 0];
      p.patinha = seg(t, 40.25, 40.55) * (1 - seg(t, 40.6, 40.78)) + 0.25 * seg(t, 40.78, 41.0);
      const pis = Math.max(0, 1 - Math.abs(t - 41.5) / 0.09); if (pis > 0) p.olhos = [1 - pis, 1 - pis];
    }
  }
  gato.userData.pose(p);
  gato.position.set(...pos); gato.rotation.y = yaw;
}

/* ---------- câmera: um plano por fala (tabela do PLANO.md) ---------- */
const PLANOS = [
  [0.0, 2.2, [0.1, 0.36, 2.45], [0.1, 0.36, 2.3], [0.1, 0.3, 0.15], 44],
  [2.2, 4.8, [-0.2, 0.38, 0.15], [-0.17, 0.4, 0.19], [0.85, 1.2, 0.85], 40],
  [4.8, 6.7, [-0.8, 0.6, -0.32], [-0.76, 0.58, -0.3], [0.3, 0.28, 0.25], 40],
  [6.7, 8.6, [-0.45, 0.72, 0.95], [-0.44, 0.7, 0.9], [-0.16, 0.24, 0.12], 36],
  [8.6, 10.4, [-0.12, 0.38, 1.12], [-0.12, 0.38, 1.04], [-0.17, 0.32, 0.12], 34],
  [10.4, 12.8, [0.42, 0.34, -0.3], [0.42, 0.34, -0.38], [0.45, 1.2, -2.5], 42],
  [12.8, 14.7, [-0.03, 0.4, -0.58], [-0.04, 0.4, -0.52], [-0.16, 0.38, 0.0], 26],
  [14.7, 17.0, [0.43, 0.42, -0.7], [0.43, 0.42, -0.76], [0.47, 1.12, -2.4], 38],
  [17.0, 18.6, [0.0, 0.55, 3.4], [0.0, 0.55, 3.3], [-0.1, 0.7, -0.8], 46],
  [18.6, 20.5, [-0.5, 0.2, 0.3], [-0.5, 0.2, 0.25], [-0.62, 0.12, -0.5], 30],
  [20.5, 24.4, [0.72, 0.32, 0.82], [0.66, 0.3, 0.74], [0.34, 0.3, 0.2], 34, 0.004],
  [24.4, 26.5, [1.0, 0.3, -0.3], [1.02, 0.3, -0.4], [1.25, 1.1, -3.0], 40],
  [26.5, 27.9, [0.04, 0.24, 1.9], [0.04, 0.24, 1.8], [0.04, 0.22, 0.2], 44],
  [27.9, 30.0, [0.3, 0.3, -0.1], [0.3, 0.3, -0.15], [0.55, 1.5, -1.58], 34],
  [30.0, 32.4, [0.42, 0.32, 0.75], [0.4, 0.31, 0.68], [0.34, 0.3, 0.2], 30],
  [32.4, 34.4, [-0.05, 0.3, 0.05], [-0.05, 0.3, 0.0], [0.55, 1.5, -1.58], 34],
  [34.4, 36.7, [-0.05, 0.42, 0.85], [-0.06, 0.4, 0.78], [-0.1, 0.1, 0.4], 30],
  [36.7, 39.3, [-0.07, 0.2, 0.85], [-0.07, 0.2, 0.85], [-0.1, 0.12, 0.4], [26, 23.6], 0.006],
  [39.3, 42.4, [-0.12, 0.32, 1.25], [-0.12, 0.32, 1.18], [-0.12, 0.24, 0.4], 36],
];
const planoEm = (t) => PLANOS.find(p => t >= p[0] && t < p[1]) || PLANOS[PLANOS.length - 1];
/* palco da área segura: o centro de interesse sobe para y≈820 e vai para x≈505 */
camera.setViewOffset(W, H, Math.round(W * 35 / 1080), Math.round(H * 0.075), W, H);
function filmar(t) {
  const [a, b, p0, p1, alvo, fov, tremor = 0] = planoEm(t); const u = clamp((t - a) / (b - a));
  const pos = p0.map((v, i) => lerp(v, p1[i], u));
  camera.position.set(pos[0] + Math.sin(t * 37) * tremor, pos[1] + Math.sin(t * 29 + 1) * tremor, pos[2]);
  /* P8: quando Mainha levanta, a câmera acompanha ela até a porta */
  const segue = a === 14.7 ? seg(t, 15.95, 16.7) : 0;
  camera.lookAt(lerp(alvo[0], 1.05, segue), lerp(alvo[1], 1.3, segue), lerp(alvo[2], -3.0, segue));
  camera.fov = Array.isArray(fov) ? lerp(fov[0], fov[1], ease(u)) : fov; camera.updateProjectionMatrix();
}

/* ---------- textos na tela ---------- */
let BLOCOS = [];
function sombraTexto(c, fs) { c.shadowColor = LEGENDA.sombra; c.shadowBlur = fs * 0.22; c.shadowOffsetY = fs * 0.07; }
function legenda(c, t) {
  const k = BLOCOS.find(x => t >= x.a - 0.02 && t < x.next); if (!k || t > k.b + 1.0) return;
  if (t > 38.8 && t < 39.3) return;
  const age = t - k.a, s = age < 0.1 ? 0.85 + 1.5 * age : 1, fs = Math.round(W * LEGENDA.tamanho);
  c.save(); c.translate(W * LEGENDA.cx, H * LEGENDA.cy); c.scale(s, s);
  c.font = `${LEGENDA.peso} ${fs}px ${LEGENDA.fonte}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const m = c.measureText(k.text).width, mx = W * LEGENDA.largMax; if (m > mx) c.scale(mx / m, mx / m);
  sombraTexto(c, fs); c.fillStyle = LEGENDA.cor; c.fillText(k.text, 0, 0); c.restore();
}
function grito(c, t) {
  if (t < 36.72 || t >= 39.3) return;
  const u = back((t - 36.72) / 0.25), fs = Math.round(W * GRITO.tamanho), tr = W * 0.006;
  c.save(); c.translate(W * GRITO.cx + Math.sin(t * 61) * tr, H * GRITO.cy + Math.sin(t * 47) * tr); c.scale(u, u); c.rotate(-0.04);
  c.font = `800 ${fs}px ${FONTE.nome}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const m = c.measureText(GRITO.texto).width, mx = W * GRITO.largMax; if (m > mx) c.scale(mx / m, mx / m);
  c.lineJoin = 'round'; c.lineWidth = fs * 0.16; c.strokeStyle = GRITO.borda; c.strokeText(GRITO.texto, 0, 0);
  sombraTexto(c, fs); c.fillStyle = GRITO.cor; c.fillText(GRITO.texto, 0, 0); c.restore();
}
const _p = new THREE.Vector3();
function fecho(c, t) {
  if (t < 39.35) return;
  const a = back((t - 39.4) / 0.3), fs = Math.round(W * 0.064);
  c.save(); c.translate(W * 0.5, H * FECHO.cyTopo); c.scale(a, a); c.font = `800 ${fs}px ${FONTE.nome}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const m = c.measureText(FECHO.topo).width, mx = W * 0.84; if (m > mx) c.scale(mx / m, mx / m);
  c.lineJoin = 'round'; c.lineWidth = fs * 0.14; c.strokeStyle = '#1b1530'; c.strokeText(FECHO.topo, 0, 0);
  sombraTexto(c, fs); c.fillStyle = '#ffffff'; c.fillText(FECHO.topo, 0, 0); c.restore();
  /* botão de seguir no chão, onde a pata do gato pisa */
  _p.set(DEITADO[0] + 0.05, 0.005, DEITADO[2] + 0.17).project(camera);
  const bx = (_p.x * 0.5 + 0.5) * W, by = (-_p.y * 0.5 + 0.5) * H;
  const b = back((t - 39.6) / 0.3), aperta = 1 - 0.12 * Math.max(0, 1 - Math.abs(t - 40.8) / 0.12), bw = W * 0.3, bh = W * 0.095;
  c.save(); c.translate(bx, by); c.scale(b * aperta, b * aperta);
  c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = bh * 0.3; c.shadowOffsetY = bh * 0.08;
  c.fillStyle = FECHO.corBotao; c.beginPath(); c.roundRect(-bw / 2, -bh / 2, bw, bh, bh / 2); c.fill();
  c.shadowColor = 'transparent'; c.fillStyle = '#fff'; c.font = `800 ${Math.round(bh * 0.5)}px ${FONTE.nome}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('+ ' + FECHO.botao, 0, bh * 0.03);
  if (t > 40.8) { const r = (t - 40.8) / 0.45; if (r < 1) { c.globalAlpha = 1 - r; c.strokeStyle = '#ffffff'; c.lineWidth = bh * 0.08; c.beginPath(); c.roundRect(-bw / 2 - r * bh, -bh / 2 - r * bh, bw + 2 * r * bh, bh + 2 * r * bh, bh); c.stroke(); } }
  c.restore();
}
function escuro(c, t) {
  let a = 0; if (t > 38.8 && t < 39.3) a = seg(t, 38.8, 39.25); else if (t >= 39.3) a = 1 - seg(t, 39.3, 39.6);
  if (a > 0) { c.fillStyle = `rgba(0,0,0,${a})`; c.fillRect(0, 0, W, H); }
}

window.DBG = { THREE, gato, mae, roda, camera, scene };
window.frame = (t) => {
  luzDoMundo(t); roda.userData.giro.rotation.z = -angulo(t); roda.userData.laco.visible = t < NOITE;
  atuarMainha(t); atuarGato(t); filmar(t);
  return quadro(scene, (c) => { if (t < 38.8 || t >= 39.3) { grito(c, t); fecho(c, t); } legenda(c, t); escuro(c, t); });
};
(async () => {
  await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
  BLOCOS = blocosDeLegenda((await (await fetch('../narracao/palavras.txt')).text()).replace(/"/g, ''), 43, LEGENDA);
  window.READY = true;
})();
