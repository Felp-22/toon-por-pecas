/* Caso catapulta-namorada: o vídeo inteiro (24,635 s, 16 takes) num mundo só.
   Cortes nos mesmos instantes da referência; tudo o que aparece é feito aqui (nenhum arquivo da pasta referencia). */
import { THREE, T, B, box, cyl, sph, grp, plane, ctex, lerp, clamp, ease, easeOut, easeIn, K, poseTrack, camKeys, aplicarEstilo, setSeed, rnd } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import * as A from '../pecas.js';
import { PALETA as C, TOON, LEGENDA, FONTE, FONTE_PLACA, CORTES } from '../estilo.js';

aplicarEstilo(TOON);
await carregarFonte(FONTE_PLACA.nome, FONTE_PLACA.url, FONTE_PLACA.peso);
await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
const DUR = 24.635;
const { W, H, renderer, camera, quadro } = criarPalco({ fov: 42, perto: 0.04, longe: 1200 });
const legendaTxt = await (await fetch('../narracao/legenda.txt')).text();
const ENV = await (await fetch('../narracao/envelope.json')).json();
const voz = (t) => { const k = Math.floor(t * ENV.fps); return ENV.env[Math.max(0, Math.min(ENV.env.length - 1, k))] || 0; };
const BLOCOS = blocosDeLegenda(legendaTxt, DUR, LEGENDA);
for (const b of BLOCOS) b.text = b.text.replace('7500', '7.500'); /* o núcleo tira o ponto do número */

/* ---------------- mundo ---------------- */
setSeed(11);
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#cfe3f5', 70, 330);
scene.add(A.ceu());
scene.add(new THREE.HemisphereLight('#eaf4ff', '#6b7a45', 1.45));
const sol = new THREE.DirectionalLight('#fff3df', 2.3); sol.position.set(16, 30, 22); sol.target.position.set(3, 0, -3); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096);
Object.assign(sol.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 110 }); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.02; scene.add(sol, sol.target);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
/* chão, laje e caminho */
const grama = A.chao(700, C.grama, C.gramaPinta, 120, { n: 2600, rmax: 4 }); scene.add(grama);
const laje = box(24, 0.15, 12, C.concreto, { pos: [4, 0.075, -8.6], r: 0.02 }); scene.add(laje);
const cam1 = ctex(256, 256, (x, w, h) => { x.fillStyle = C.caminho; x.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { x.fillStyle = C.caminhoPinta[i % 2]; x.fillRect(rnd() * w, rnd() * h, 3, 3); } }, { rep: [20, 1] });
const caminho = plane(60, 1.8, T('#ffffff', { map: cam1 }), { pos: [0, 0.012, 7.9], rot: [-Math.PI / 2, 0, 0] }); scene.add(caminho);
const ramal = plane(1.6, 2.2, T('#ffffff', { map: cam1 }), { pos: [3, 0.011, 6.0], rot: [-Math.PI / 2, 0, 0] }); scene.add(ramal);
/* parque */
const bancoG = A.banco(); bancoG.position.set(3, 0, 4.9); scene.add(bancoG);
const poste = A.poste(); poste.position.set(4.4, 0, 5.2); scene.add(poste);
for (const [x, z, h, s] of [[-1.5, 4, 3, 1.1], [7.5, 4.5, 3.4, 1.2], [9, 10, 3, 1], [-4, 11, 3.3, 1.2], [1, 13, 3, 1], [6, 15, 3.6, 1.3], [-7, 5, 3, 1.1], [12, 2, 3.2, 1.2], [14, -2, 3, 1], [-9, -2, 3.2, 1.2], [-11, -10, 3.4, 1.3], [4, -17, 3.4, 1.3], [-4, -18, 3, 1.1], [13, -16, 3.6, 1.3], [17, 8, 3.2, 1.1], [-10, 14, 3.2, 1.2]]) { const a = A.arvore(h, s); a.position.set(x, 0, z); a.rotation.y = rnd() * 6; scene.add(a); }
scene.add(A.floresta(260, 30, 95, (x, z) => false));
setSeed(5);
for (let i = 0; i < 14; i++) { const n = A.nuvem(6 + Math.floor(rnd() * 5), 1 + rnd() * 0.8); const a = rnd() * Math.PI * 2, r = 180 + rnd() * 150; n.position.set(Math.cos(a) * r, 45 + rnd() * 70, Math.sin(a) * r); n.lookAt(0, n.position.y, 0); scene.add(n); }
for (let i = 0; i < 8; i++) { const n = A.nuvem(7, 1.6); const a = -0.2 + i * 0.22 + rnd() * 0.1, r = 230 + rnd() * 80; n.position.set(Math.cos(a) * r * 0.6 + 40, 90 + rnd() * 80, -Math.sin(a) * r); n.lookAt(0, n.position.y, 0); scene.add(n); }
/* máquina */
const KAT = A.catapulta(); scene.add(KAT.g);
const mesa = A.mesaControle(); mesa.g.position.set(1.2, 0.15, -4.3); scene.add(mesa.g);
const plc = A.placar(); plc.g.position.set(8, 0.15, -6.3); plc.g.rotation.y = -0.25; scene.add(plc.g);
scene.updateMatrixWorld(true);
const RL = (x, y, z) => KAT.tri.localToWorld(V(x, y, z));
/* personagens */
const caio = A.caio(); scene.add(caio);
const bia = A.bia(); scene.add(bia);
const biaDentro = A.bia(); const INT = A.interiorCapsula(renderer, biaDentro);
KAT.vidro.material.map = INT.rt.texture; KAT.vidro.material.needsUpdate = true;
/* fumaça das chaminés e rastro */
const fumaca = []; for (let c = 0; c < 4; c++) for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), new THREE.MeshLambertMaterial({ color: C.fumaca, transparent: true, opacity: 0.9, depthWrite: false })); m.visible = false; scene.add(m); fumaca.push({ m, c, k, dx: rnd() - 0.5, dz: rnd() - 0.5 }); }
const rastro = []; for (let k = 0; k < 70; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#c8d4e6', transparent: true, opacity: 0.85, depthWrite: false })); m.visible = false; scene.add(m); rastro.push(m); }
const brilhoTex = ctex(256, 256, (x, w, h) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.15, 'rgba(255,250,220,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(128, 0); x.lineTo(138, 118); x.lineTo(256, 128); x.lineTo(138, 138); x.lineTo(128, 256); x.lineTo(118, 138); x.lineTo(0, 128); x.lineTo(118, 118); x.fill(); });
const estrela = new THREE.Sprite(new THREE.SpriteMaterial({ map: brilhoTex, transparent: true, depthWrite: false, fog: false })); estrela.visible = false; scene.add(estrela);

/* ---------------- física da cena ---------------- */
const M = A.MAQ, T_SOLTA = 16.55, ACEL = 9.2, S_FIM = 16.8;
const sVirt = (t) => t < T_SOLTA ? null : M.sRec + 0.5 * ACEL * (t - T_SOLTA) ** 2 * (1 + Math.max(0, t - 18.3) * 0.6);
function lancador(t) {
  let s, pl;
  if (t < T_SOLTA) { const u = ease((t - 11.7) / 1.5); s = lerp(M.sRep, M.sRec, u); pl = s - 1.25; }
  else { const sv = sVirt(t); s = Math.min(sv, S_FIM); pl = Math.min(s - 1.25, 2.3); }
  A.poseLancador(KAT, s, pl);
  const sv = sVirt(t); const dx = sv ? Math.max(0, sv - S_FIM) : 0;
  KAT.cap.position.set(dx, 0.95 + 0.0009 * dx * dx, 0);
  return s;
}
const capMundo = (t) => { const sv = sVirt(t); const s = sv ? Math.min(sv, S_FIM) : M.sRec; const dx = sv ? Math.max(0, sv - S_FIM) : 0; return RL(s + dx, 0.95 + 0.0009 * dx * dx, 0); };
const dirTri = RL(1, 0, 0).sub(RL(0, 0, 0)).normalize();

/* ---------------- atuação ---------------- */
const P0 = A.POSE_EM_PE, PS = A.POSE_SENTADO;
const passo = (t, f = 1.9, amp = 0.42) => { const s = Math.sin(t * Math.PI * 2 * f); return { ll: [s * amp, Math.max(0, -s) * 0.5 + 0.1], rl: [-s * amp, Math.max(0, s) * 0.5 + 0.1], la: [-s * 0.35, 0.12, 0.25], ra: [s * 0.35, 0.12, 0.25] }; };
const BIA_A = V(-0.9, 0, 8.1), BIA_B = V(3.0, 0, 6.05);
function atuarBia(t) {
  const u = clamp(t / 1.45); const p = BIA_A.clone().lerp(BIA_B, easeOut(Math.min(1, u * 1.05)));
  bia.position.copy(p);
  const rumo = Math.atan2(BIA_B.x - BIA_A.x, BIA_B.z - BIA_A.z);
  bia.rotation.y = lerp(rumo, Math.PI, ease((t - 1.1) / 0.55));
  let pose = { ...P0, sob: -0.6 };
  if (t < 1.5) Object.assign(pose, passo(t, 1.9, 0.42 * (1 - ease((t - 1.2) / 0.3))));
  /* mãos na cintura ao parar */
  const mc = ease((t - 1.35) / 0.4); pose.la = [lerp(0.05, -0.1, mc), lerp(0.12, 0.75, mc), lerp(0.2, 1.2, mc), 1.5 * mc]; pose.ra = pose.la.slice();
  if (t < 1.4) { const pp = passo(t, 1.9, 0.42); pose.la = pp.la; pose.ra = pp.ra; }
  /* fala "temos que conversar": boca pela voz, dedo apontando */
  if (t > 1.9) {
    const ap = ease((t - 1.95) / 0.3) * (1 - ease((t - 3.3) / 0.3));
    pose.ra = [lerp(pose.ra[0], 1.25, ap), lerp(pose.ra[1], 0.1, ap), lerp(pose.ra[2], 0.35, ap) + Math.sin(t * 14) * 0.08 * ap, lerp(pose.ra[3] || 0, 0, ap)];
    pose.sob = -1; pose.boca = 'neutra'; pose.abre = t > 1.98 && t < 3.15 ? voz(t) : 0;
    pose.cab = [0, -0.05 + Math.sin(t * 9) * 0.04 * ap, Math.sin(t * 5) * 0.05];
  }
  if (t > 3.2) { pose.boca = 'neutra'; pose.cab = [0.0, 0.05, 0.08]; pose.sob = -0.8; }
  bia.userData.pose(pose);
}
function atuarCaioBanco(t) {
  caio.position.set(3, 0.02, 4.98); caio.rotation.y = 0;
  const pose = { ...PS };
  /* olha para a Bia chegando */
  pose.cab = [lerp(-0.6, 0, ease((t - 0.6) / 1.0)), lerp(0.05, -0.18, ease((t - 1.0) / 0.6)), 0];
  pose.olhar = [lerp(-0.6, 0, ease((t - 0.6) / 1.0)), 0.3];
  if (t > 3.4) { const k = ease((t - 3.47) / 0.25); pose.boca = 'sorriso'; pose.sob = 0.25 * k; pose.cab = [0, -0.18 + 0.13 * Math.sin((t - 3.5) * Math.PI * 2 * 1.3) * ease((t - 3.6) / 0.3), 0.04]; pose.olhos = 1 - 0.85 * Math.max(0, Math.sin((t - 4.6) * 20)) * (t > 4.6 && t < 4.76 ? 1 : 0); }
  else if (t > 1.9) { pose.boca = 'neutra'; pose.sob = 0.15; }
  caio.userData.pose(pose);
}
const CAIO_MESA = V(1.25, 0.15, -3.85);
function atuarCaioMesa(t) {
  caio.position.copy(CAIO_MESA); caio.rotation.y = Math.PI;
  const pose = { ...P0, boca: 'sorriso', sob: 0.1, cab: [0, -0.35, 0], olhar: [0, 0.8] };
  if (t >= 16.3 && t < 17.95) {
    /* bate no botão vermelho em 16,55 s */
    const sobe = ease((t - 16.3) / 0.15), desce = easeIn((t - 16.47) / 0.08);
    pose.ra = [lerp(lerp(0.1, 2.3, sobe), 1.42, desce), 0.05, lerp(lerp(0.15, 0.9, sobe), 0.08, desce)];
    pose.tronco = [0.12 * desce, 0]; pose.cab = [0, -0.1 - 0.2 * ease((t - 16.7) / 0.6), 0]; pose.boca = t > 16.55 ? 'aberta' : 'sorriso'; pose.abre = 0.4; pose.sob = 0.4;
    if (t > 17.2) { pose.ra = [lerp(1.42, 0.2, ease((t - 17.2) / 0.4)), 0.1, 0.2]; pose.cab = [0.25, -0.45, 0]; }
  }
  if (t >= 17.95 && t < 21.5) { pose.cab = [0.35, -0.5, 0]; pose.boca = 'aberta'; pose.abre = 0.3; pose.sob = 0.5; pose.la = [0.1, 0.2, 0.2]; }
  if (t >= 20.37 && t < 21.5) { const k = ease((t - 20.6) / 0.6); pose.cab = [0.3, -0.5, 0]; pose.boca = k > 0.5 ? 'neutra' : 'aberta'; pose.abre = 0.3 * (1 - k); pose.sob = lerp(0.5, 0.9, k); }
  if (t >= 21.5 && t < 22.733) { pose.cab = [0, lerp(-0.25, 0.08, ease((t - 21.6) / 0.6)), 0.06]; pose.boca = 'triste'; pose.sob = 1; pose.olhar = [0, lerp(0.7, 0, ease((t - 21.6) / 0.6))]; pose.lagrima = clamp((t - 21.75) / 0.9); pose.la = pose.ra = [0.05, 0.08, 0.1]; }
  if (t >= 22.733) {
    pose.cab = [0, 0, 0]; pose.olhar = [0, 0]; pose.sob = 0.3; pose.boca = 'sorriso'; pose.lagrima = 0;
    const om = ease((t - 22.8) / 0.25) * (1 - ease((t - 23.25) / 0.25));
    pose.la = [0.4 * om, 0.15 + 0.5 * om, 1.6 * om + 0.15]; pose.ra = pose.la.slice(); pose.cab = [0, 0, 0.12 * om];
    const ac = ease((t - 23.35) / 0.3);
    if (t > 23.3) pose.ra = [lerp(0.05, 0.25, ac), lerp(0.12, 2.5, ac), lerp(0.15, 0.6, ac) + Math.sin((t - 23.6) * 13) * 0.35 * ac];
  }
  caio.userData.pose(pose);
}
function atuarBiaDentro(t) {
  const pose = { ...P0, sob: -1, boca: 'neutra', cab: [0, -0.05, 0] };
  /* bate no vidro */
  if (t < 9) { const b = Math.max(0, Math.sin((t - 5.9) * 15)); pose.ra = [0.9 + 0.15 * b, 0.45, 1.9 - 0.4 * b]; pose.la = [0.4, 0.2, 1.2]; pose.boca = 'aberta'; pose.abre = 0.35 + 0.25 * b; }
  else if (t < 16.4) { pose.la = [0.55, 0.15, 2.3]; pose.ra = [0.55, 0.15, 2.3]; pose.boca = 'triste'; pose.cab = [0.25, 0.05, 0.1]; pose.olhar = [-0.6, 0]; }
  else { pose.sob = 0.9; pose.boca = 'aberta'; pose.abre = 0.9; pose.la = [2.4, 0.4, 0.3]; pose.ra = [2.4, 0.4, 0.3]; pose.olhar = [0, 0.3]; }
  biaDentro.userData.pose(pose);
}

/* ---------------- takes: câmera por plano ---------------- */
const ck = (a, b, p0, l0, p1, l1, f0 = 42, f1 = f0) => camKeys([[a, p0, l0, f0], [b, p1, l1, f1]]);
const arr = (v) => [v.x, v.y, v.z];
const portinhola = (s, dx, dy, dz) => arr(RL(s + dx, 0.97 + dy, 0.6 + dz));
const TAKES = [
  /* T1 aérea */ ck(0, 0.8, [15, 15.5, 19], [2.2, 0.5, -1], [13.6, 13.8, 17.2], [2.2, 0.5, -0.6], 44),
  /* T2 banco */ ck(0.8, 1.9, [6.6, 1.25, 9.0], [2.5, 0.95, 4.6], [6.0, 1.2, 8.4], [2.6, 0.95, 4.7], 40),
  /* T3 Bia fala */ ck(1.9, 3.467, [3.62, 0.98, 4.0], [2.95, 1.2, 6.05], [3.59, 0.99, 4.08], [2.96, 1.22, 6.05], 34),
  /* T4 Caio escuta */ ck(3.467, 5.967, [2.4, 1.32, 7.08], [3.04, 0.98, 4.95], [2.43, 1.3, 6.95], [3.04, 0.98, 4.95], 36),
  /* T5 escotilha */ ck(5.967, 6.967, portinhola(M.sRep, 0.45, -0.15, 1.75), portinhola(M.sRep, 0, 0, 0), portinhola(M.sRep, 0.35, -0.12, 1.4), portinhola(M.sRep, 0, 0, 0), 40),
  /* T6 geral */ ck(6.967, 8.2, [9.5, 0.75, 4.6], [1.0, 4.4, -8], [8.3, 0.75, 4.0], [0.6, 4.4, -8], 54),
  /* T7 95 t */ ck(8.2, 9.8, [-1.7, 0.75, -4.2], [-2.1, 1.3, -7.4], [-2.9, 0.75, -4.2], [-2.7, 1.3, -7.4], 50),
  /* T8 trilho */ ck(9.8, 11.2, arr(RL(-1.2, 3.3, 1.3)), arr(RL(7, 0, 0)), arr(RL(0.2, 3.6, 1.3)), arr(RL(11, 0, 0)), 50),
  /* T9 pistões e mola */ ck(11.2, 13.8, arr(RL(1.1, 0.3, 3.6)), arr(RL(1.1, 0.35, 0)), arr(RL(0.9, 0.3, 3.2)), arr(RL(0.95, 0.35, 0)), 40),
  /* T10 cabine */ ck(13.8, 14.867, portinhola(M.sRec, 0.75, 0.35, 1.35), portinhola(M.sRec, 0.3, 0.15, 0), portinhola(M.sRec, 1.0, 0.45, 1.9), portinhola(M.sRec, 0.3, 0.15, 0), 42),
  /* T11 motor */ ck(14.867, 16.433, [-3.1, 2.75, -6.0], [-4.5, 4.6, -9.4], [-3.6, 2.75, -5.8], [-4.5, 4.9, -9.4], 56),
  /* T12 botão */ camKeys([[16.433, [2.3, 1.9, -2.5], [1.3, 0.95, -4.4], 46], [16.7, [2.3, 1.9, -2.5], [1.3, 0.95, -4.4], 46], [17.933, [2.25, 1.6, -2.4], [3.6, 5.6, -9], 54]]),
  /* T13 saída */ ck(17.933, 20.367, [5.6, 0.55, -0.6], [10.4, 10.4, -8], [5.4, 0.55, -0.9], [10.8, 11.4, -8], 56),
  /* T14 céu vazio */ null,
  /* T15 triste */ ck(21.5, 22.733, [1.34, 1.0, -5.55], [1.25, 1.3, -3.9], [1.33, 1.0, -5.4], [1.25, 1.34, -3.9], 38),
  /* T16 tchau */ ck(22.733, DUR, [1.25, 1.5, -5.9], [1.25, 1.0, -3.9], [1.25, 1.8, -7.2], [1.25, 0.95, -3.9], 44, 46),
];
function cam14(t) {
  const alvo = RL(M.comp, 0, 0).lerp(capMundo(20.9), 0.55);
  const k = ease((t - 20.367) / 1.13);
  camera.position.set(-3.27 + 0.1 * k, 1.8, -1.7 + 0.05 * k); camera.lookAt(5.76, 3.93 + 0.5 * k, -6.0); camera.fov = 56; camera.updateProjectionMatrix();
}

/* ---------------- quadro ---------------- */
function atualizar(t) {
  const take = Math.max(0, CORTES.findIndex((c, i) => t >= c && t < (CORTES[i + 1] ?? 99)));
  /* personagens: parque até T4; depois a hipótese da catapulta */
  const noParque = t < CORTES[4];
  bia.visible = noParque;
  if (noParque) { atuarBia(t); atuarCaioBanco(t); } else atuarCaioMesa(t);
  biaDentro.visible = t >= CORTES[4] - 0.05; atuarBiaDentro(t);
  /* trilho magnético acende de baixo para cima */
  for (const im of KAT.ims) { const ta = 9.85 + (im.x / M.comp) * 1.15; const on = t >= ta; im.m.material.color.set(on ? C.magnetoAceso : C.magnetoApagado); im.m.material.emissive.set(on ? '#2fb8e6' : '#000000'); }
  /* lançador */
  lancador(t);
  /* válvula gira (pressurização) */
  KAT.volante.rotation.z = -Math.PI * 2.2 * ease((t - 13.85) / 0.95);
  /* botão afunda no tapa */
  mesa.botao.position.y = 0.81 - 0.035 * (t > T_SOLTA && t < 17.4 ? 1 : 0);
  /* placar */
  const vel = Math.round(420 * easeOut((t - 18.0) / 2.1)); plc.set(t < 18.0 ? 0 : vel);
  /* fumaça das chaminés a partir de 15,9 s */
  for (const f of fumaca) {
    const t0 = 15.9 + f.k * 0.09 + f.c * 0.02, a = t - t0; if (a < 0 || a > 3.2) { f.m.visible = false; continue; }
    const base = KAT.chamines[f.c]; const s = 0.5 + a * 1.4; f.m.visible = true; f.m.position.set(base.x + f.dx * a * 1.2 + a * 0.5, base.y + 0.2 + a * 2.6 * (1 - a * 0.12), base.z + f.dz * a * 1.2); f.m.scale.setScalar(s); f.m.material.opacity = 0.85 * (1 - a / 3.2);
  }
  /* rastro branco atrás da cápsula */
  for (let k = 0; k < rastro.length; k++) {
    const tk = t - k * 0.045, m = rastro[k]; const sv = sVirt(tk);
    if (!sv || sv < 4 || t < T_SOLTA) { m.visible = false; continue; }
    const p = capMundo(tk).addScaledVector(dirTri, -1.5); const idade = t - tk;
    m.visible = true; m.position.copy(p); m.scale.setScalar(0.5 + idade * 1.3 + Math.min(1, (sv - S_FIM) / 40)); m.material.opacity = 0.8 * Math.max(0, 1 - idade / 3.1);
  }
  /* brilho da cápsula longe (T14) */
  estrela.visible = t > 20.6 && t < 21.5; if (estrela.visible) { estrela.position.copy(capMundo(t)); const pz = Math.sin(clamp((t - 20.7) / 0.6) * Math.PI); estrela.scale.setScalar(4 + 14 * pz); }
  /* câmera */
  if (take === 13) cam14(t); else TAKES[take](camera, t);
  scene.updateMatrixWorld(true);
}
window.frame = (t) => {
  atualizar(t);
  if (biaDentro.visible) INT.desenhar();
  return quadro(scene, (ctx, w, h) => desenharLegenda(ctx, w, h, BLOCOS, t, LEGENDA));
};
window.READY = true;
