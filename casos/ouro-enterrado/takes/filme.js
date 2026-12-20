/* Filme inteiro numa linha do tempo só: um mundo, uma tabela de planos (PLANO.md), cortes em chicote.
   window.frame(t) devolve o quadro do instante t (segundos do filme). */
import { THREE, K, ease, easeIn, easeOut, back, clamp, lerp } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { carregarFonte } from '../../../nucleo/legenda.js';
import { estilo, montarMundo, luzes, pessoa, bode, toupeira, poteDeOuro, pa, buraco, POTE_LUGAR, C } from '../pecas.js';
import { FONTE } from '../estilo.js';
import { blocos, desenhar } from '../legenda.js';

estilo();
const P = criarPalco({ fov: 40 }); const { W, H, renderer, ctx, camera } = P;
const scene = new THREE.Scene(); const L = luzes(scene); const M = montarMundo(scene);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const wp = (o, off = [0, 0, 0]) => o.localToWorld(V(...off));

/* ---------------- elenco ---------------- */
const h = pessoa('homem'); scene.add(h.root); const paMao = pa(h.maoD); h.ferramenta = paMao;
const paSolta = pa(scene); paSolta.visible = false;
const viz = pessoa('vizinho'); scene.add(viz.root);
const bd = bode(); scene.add(bd.root);
const tp = toupeira(); scene.add(tp.root);
const pote = poteDeOuro(scene);
/* torrões de terra que voam da pá para o monte */
const torroes = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + (i % 3) * 0.015, 10, 8), new THREE.MeshToonMaterial({ color: C.monte })); m.castShadow = true; scene.add(m); return m; });

/* ---------------- buracos (estado do mundo; nunca somem) ---------------- */
const BURACO_POTE = buraco(scene, POTE_LUGAR.x, 0.9, 0.3, -1);
const H1 = buraco(scene, -2.9, -1.0, 0.55, -1);  /* perto do poço */
const H2 = buraco(scene, -0.75, -1.65, 0.55, 1); /* embaixo do bode */
const outros = [[-5.2, -3.6], [-4.4, -1.3], [-1.9, -4.4], [0.4, -3.6], [1.6, -4.7], [3.9, -3.2], [4.8, -1.4], [-0.4, -0.2], [0.9, -1.9], [-3.2, -3.0], [5.2, -4.6], [-5.6, -0.4], [2.2, -2.6], [-1.2, -2.8], [3.9, -0.1], [-2.6, -4.9]]
  .map(([x, z], i) => buraco(scene, x, z, 0.42 + (i % 3) * 0.06, i % 2 ? 1 : -1));
const H19 = buraco(scene, -1.8, -3.4, 0.5, 1);
const remendo = new THREE.Mesh(new THREE.CircleGeometry(0.34, 28), new THREE.MeshToonMaterial({ color: '#c99d68' })); remendo.rotation.x = -Math.PI / 2; remendo.position.set(POTE_LUGAR.x, 0.008, 0.9); scene.add(remendo);
let HORA = 'manha';
function estadoDoMundo(t) {
  /* buraco do pote: aberto, o pote cai, a terra volta (empurrada pelo pé) */
  const fecha = clamp((t - 1.5) / 0.6);
  BURACO_POTE.tam(1 - fecha); remendo.visible = fecha > 0.5;
  M.vala.visible = t < 2.1; M.aterro.scale.y = Math.max(0.001, ease(fecha)); M.aterro.visible = fecha > 0;
  H1.tam(t < 5.62 ? 0 : 0.3 + 0.7 * clamp((t - 5.62) / 1.5));
  H2.tam(t < 7.7 ? 0 : clamp((t - 7.7) / 0.6));
  outros.forEach(b => b.tam(t >= 10.5 ? 1 : 0));
  H19.tam(t < 10.5 ? 0 : 0.45 + 0.45 * clamp((t - 10.5) / 2.5));
  HORA = t >= 10.5 ? 'meiodia' : 'manha'; L.hora(HORA);
}

/* ---------------- poses ---------------- */
const NEUTRA = { mE: [0.3, 0.5, 0.06], mD: [-0.3, 0.5, 0.06], pE: [0.12, 0.07, 0.02], pD: [-0.12, 0.07, 0.02] };
/* uma pazada: u 0..1 (finca, levanta, joga para o lado direito dele, volta). prof = quanto ele está dentro do buraco */
const kMD = K([[0, [-0.22, 1.05, 0.3]], [0.3, [-0.18, 0.6, 0.48]], [0.55, [-0.24, 0.98, 0.42]], [0.75, [-0.48, 1.05, 0.25]], [1, [-0.22, 1.05, 0.3]]]);
const kDir = K([[0, [0, -1, 0.35]], [0.3, [0, -1, 0.55]], [0.55, [0, -0.55, 1]], [0.75, [-0.9, -0.25, 0.4]], [1, [0, -1, 0.35]]]);
const kBend = K([[0, 0.15], [0.3, 0.5], [0.55, 0.2], [0.75, 0.15], [1, 0.15]]);
const kTwist = K([[0, 0], [0.55, 0], [0.75, -0.45], [1, 0]]);
function pazada(u) { return { mD: kMD(u), paDir: kDir(u), caboE: 0.5, bend: kBend(u), twist: kTwist(u), hip: [0, -0.08 * Math.sin(u * Math.PI), 0], head: [0.25, 0, 0], pupila: [0, -0.6] }; }
function lancarTorroes(t, t0, de, para) { /* parábola da pá até o monte, começa em t0 */
  torroes.forEach((m, i) => { const u = (t - t0 - i * 0.02) / 0.4; m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.lerpVectors(de, para, u); m.position.y += Math.sin(u * Math.PI) * 0.7; m.position.x += (i - 2) * 0.05 * u; });
}
const semTorroes = () => torroes.forEach(m => m.visible = false);

/* ---------------- planos (PLANO.md) ---------------- */
const pk = (keys) => { const p = K(keys.map(k => [k[0], k[1]])), a = K(keys.map(k => [k[0], k[2]])), f = K(keys.map(k => [k[0], k[3] ?? 40])); return t => [p(t), a(t), f(t)]; };
const PLANOS = [
  { id: 'P01', de: 0, ate: 2.54, cam: pk([[0, [3.0, 1.6, 9.0], [1.9, 0.55, 0.0], 40], [0.9, [2.35, 0.3, 7.2], [2.0, -0.2, 0.6], 40], [1.75, [2.35, 0.28, 7.0], [2.0, -0.22, 0.6], 40], [2.54, [1.4, 1.7, 9.6], [1.0, 0.6, -0.6], 40]]),
    acao(t) {
      h.ferramenta.visible = false;
      const tl = t;
      /* o pote vai nas mãos até 0,9 s; solto, cai no buraco e assenta */
      const kp = K([[0, [2.0, 1.05, 0.68]], [0.9, [2.0, 0.28, 0.86]]]);
      let pp;
      if (tl < 0.9) pp = V(...kp(tl));
      else { const u = clamp((tl - 0.9) / 0.32); pp = V(2.0, lerp(0.28, POTE_LUGAR.y, u * u), lerp(0.86, POTE_LUGAR.z, u)); if (tl > 1.22) pp.y = POTE_LUGAR.y + Math.abs(Math.sin((tl - 1.22) * 14)) * 0.05 * Math.max(0, 1 - (tl - 1.22) * 4); }
      pote.position.copy(pp); pote.cintilar(t, 1);
      const o = V(2.0, 0, 0.22), loc = pp.clone().sub(o);
      const agacha = tl < 0.9 ? ease(tl / 0.9) : 1 - ease((tl - 1.0) / 0.45);
      let pose = { x: o.x, z: o.z, bend: 0.75 * agacha, hip: [0, -0.32 * agacha, -0.06 * agacha], head: [0.45 * agacha, 0, 0], pupila: [0, -0.8], sobr: 0.2 };
      if (tl < 0.95) Object.assign(pose, { mE: [0.27, loc.y + 0.02, loc.z], mD: [-0.27, loc.y + 0.02, loc.z], rE: [0, 0, 0.3], rD: [0, 0, -0.3] });
      else if (tl < 1.5) { const u = ease((tl - 0.95) / 0.4); Object.assign(pose, { mE: [lerp(0.27, 0.42, u), lerp(0.3, 0.85, u), 0.35], mD: [lerp(-0.27, -0.42, u), lerp(0.3, 0.85, u), 0.35], sobr: 0.6, pupila: [0, -0.4] }); }
      else { /* empurra a terra de volta com o pé direito */
        const u = clamp((tl - 1.5) / 0.6), vai = Math.sin(u * Math.PI);
        Object.assign(pose, { mE: [0.3, 0.72, 0.1], mD: [-0.3, 0.72, 0.1], pD: [lerp(-0.45, -0.1, ease(u)), 0.07 + 0.12 * vai, lerp(0.42, 0.6, u)], lean: -0.08 * vai, head: [0.3, 0, 0], pupila: [0, -0.8], sobr: 0.3 });
        if (tl > 2.15) Object.assign(pose, { pD: [-0.12, 0.07, 0.1], mE: [0.26, 0.92, -0.02], mD: [-0.26, 0.92, -0.02], head: [-0.05, 0.25, 0], pupila: [0.3, 0], sobr: 0.5, boca: 0.1 });
      }
      h.pose(pose);
      bd.pose({ x: -1.5, z: -1.4, ry: 0.7, bravo: 0.1 }); tp.root.visible = true; tp.root.position.set(2.85, -1.32, 1.24); tp.root.scale.setScalar(0.8);
    } },
  { id: 'P02', de: 2.54, ate: 3.81, cam: pk([[0, [2.2, 1.6, 3.0], [2.0, 1.42, 0.4], 38], [1.27, [2.18, 1.6, 2.75], [2.0, 1.44, 0.4], 38]]),
    acao(t) { poseCocando(t, 0); } },
  { id: 'P03', de: 3.81, ate: 4.8, cam: pk([[0, [2.05, -0.6, 4.3], [2.05, -0.95, 1.2], 40], [0.99, [2.05, -0.6, 4.0], [2.05, -0.95, 1.2], 40]]),
    acao(t) {
      poseCocando(t, 1); pote.position.copy(POTE_LUGAR); pote.cintilar(t * 1.3, 1.3);
      const u = clamp((t - 3.95) / 0.35); tp.root.position.set(2.85, -1.32, lerp(1.0, 1.27, back(u))); tp.root.scale.setScalar(lerp(0.4, 0.9, back(u))); tp.root.rotation.set(0, -0.35 + Math.sin(t * 6) * 0.15, 0);
    } },
  { id: 'P04', de: 4.8, ate: 5.6, cam: pk([[0, [2.05, -0.6, 4.0], [2.05, -0.95, 1.2], 40], [0.55, [2.3, 0.75, 6.6], [2.05, 0.5, 0.6], 40], [0.8, [2.3, 0.78, 6.7], [2.05, 0.52, 0.6], 40]]),
    acao(t) { poseCocando(t, 1); pote.position.copy(POTE_LUGAR); pote.cintilar(t, 1); } },
  { id: 'P05', de: 5.6, ate: 7.15, cam: pk([[0, [-1.35, 1.35, 2.7], [-3.1, 0.55, -1.3], 40], [1.55, [-1.55, 1.25, 2.3], [-3.1, 0.5, -1.3], 40]]),
    acao(t) {
      h.ferramenta.visible = true; paSolta.visible = false;
      const tl = t - 5.6, u = (tl % 0.72) / 0.72, n = Math.floor(tl / 0.72), afunda = -0.5 * clamp(tl / 1.5);
      h.pose({ x: -2.9, y: afunda, z: -1.0, ry: 0.75, ...pazada(u), sobr: 0.1, bravo: false });
      if (u > 0.62 && n < 2) { const de = wp(paMao, [0, -1.25, 0]); lancarTorroes(t, 5.6 + n * 0.72 + 0.72 * 0.62, de, V(-3.75, 0.25, -0.45)); } else if (u <= 0.62) semTorroes();
      bd.pose({ x: -0.75, z: -1.65, ry: 0.4 });
    } },
  { id: 'P06', de: 7.15, ate: 7.66, cam: pk([[0, [-2.25, 1.3, 1.5], [-2.9, 0.85, -1.0], 38], [0.51, [-2.27, 1.28, 1.4], [-2.9, 0.85, -1.0], 38]]),
    acao(t) {
      semTorroes(); h.ferramenta.visible = false; paSolta.visible = true; paSolta.position.set(-2.35, 0.95, -1.35); paSolta.rotation.set(0.15, 0, -0.18);
      const u = back(clamp((t - 7.17) / 0.2));
      h.pose({ x: -2.9, y: -0.62, z: -1.0, ry: 0.4, mE: [lerp(0.3, 0.5, u), lerp(0.75, 1.15, u), 0.25], mD: [lerp(-0.3, -0.5, u), lerp(0.75, 1.15, u), 0.25], rE: [0, 0, 0.9 * u], rD: [0, 0, -0.9 * u], head: [0, 0, 0.18 * u], sobr: 1 * u, pupila: [0, 0.2], boca: 0.15 });
    } },
  { id: 'P07', de: 7.66, ate: 9.32, cam: pk([[0, [0.6, 1.55, 3.4], [-0.35, 0.75, -1.5], 40], [1.66, [0.5, 1.5, 3.1], [-0.35, 0.72, -1.5], 40]]),
    acao(t) {
      paSolta.visible = false; h.ferramenta.visible = true;
      const tl = t - 7.66;
      const afundaBode = ease((t - 8.15) / 0.35);
      bd.pose({ x: -0.75, y: -0.5 * afundaBode, z: -1.65, ry: 0.45, cabZ: 0.25 * Math.sin(afundaBode * Math.PI), bravo: 0.2 + 0.8 * afundaBode, olho: 0 });
      if (tl < 0.85) { const u = clamp(tl / 0.8); h.pose({ x: 0.1, z: -1.5, ry: -Math.PI / 2 + 0.25, ...pazada(u) }); if (u > 0.62) lancarTorroes(t, 7.66 + 0.8 * 0.62, wp(paMao, [0, -1.25, 0]), V(0.0, 0.25, -2.4)); else semTorroes(); }
      else {
        semTorroes(); const u = back(clamp((t - 8.72) / 0.22));
        h.ferramenta.visible = false; paSolta.visible = true; paSolta.position.set(0.55, 0.95, -1.75); paSolta.rotation.set(0.1, 0, -0.2);
        h.pose({ x: 0.1, z: -1.5, ry: lerp(-Math.PI / 2 + 0.25, -0.5, ease((t - 8.5) / 0.25)), mE: [lerp(0.3, 0.5, u), lerp(0.55, 1.15, u), 0.25], mD: [lerp(-0.3, -0.5, u), lerp(0.55, 1.15, u), 0.25], rE: [0, 0, 0.9 * u], rD: [0, 0, -0.9 * u], head: [0, 0, -0.15 * u], sobr: u, boca: 0.1 });
      }
    } },
  { id: 'P08', de: 9.32, ate: 10.5, cam: null,
    acao(t) {
      const ab = clamp(Math.sin(clamp((t - 9.9) / 0.45) * Math.PI) * 1.3);
      bd.pose({ x: -0.75, y: -0.5, z: -1.65, ry: 0.45, bravo: 1, boca: ab, cab: -0.15 * ab, olho: 0 });
    } },
  { id: 'P09', de: 10.5, ate: 13.0, cam: pk([[0, [1.3, 6.4, 9.6], [0.0, -0.1, -1.6], 40], [2.5, [1.2, 6.0, 9.2], [0.0, -0.1, -1.6], 40]]),
    acao(t) {
      paSolta.visible = false; h.ferramenta.visible = true; pote.position.copy(POTE_LUGAR); pote.cintilar(t, 1.2);
      const tl = t - 10.5, u = (tl % 0.55) / 0.55;
      h.pose({ x: -1.8, y: -0.45, z: -3.4, ry: 0.5, ...pazada(u) });
      if (u > 0.62) lancarTorroes(t, 10.5 + Math.floor(tl / 0.55) * 0.55 + 0.55 * 0.62, wp(paMao, [0, -1.25, 0]), V(-1.0, 0.25, -3.5)); else semTorroes();
      bd.pose({ x: -0.75, y: -0.5, z: -1.65, ry: 0.45, bravo: 1 });
      viz.root.visible = false;
    } },
  { id: 'P10', de: 13.0, ate: 15.0, cam: pk([[0, [4.4, 1.6, 0.3], [6.9, 1.4, -1.4], 40], [2.0, [4.6, 1.6, 0.15], [6.9, 1.42, -1.4], 40]]),
    acao(t) {
      semTorroes(); viz.root.visible = true;
      const u = clamp((t - 13.05) / 0.45), apoia = ease((t - 13.35) / 0.25);
      viz.pose({ x: 7.15, y: lerp(-0.75, 0, easeOut(u)), z: -1.4, ry: -Math.PI / 2, bend: 0.22 * apoia,
        mE: [lerp(0.3, 0.3, apoia), lerp(0.5, 1.45, apoia), lerp(0.06, 0.5, apoia)], mD: [lerp(-0.3, -0.32, apoia), lerp(0.5, 1.45, apoia), lerp(0.06, 0.5, apoia)], rE: [1.5 * apoia, 0, 0], rD: [1.5 * apoia, 0, 0], dE: 0.35 + 0.25 * apoia, dD: 0.35 + 0.25 * apoia,
        head: [0.05, 0.15, 0], sobr: 0.4, pupila: [0.4, -0.2] });
      h.pose({ x: -1.8, y: -0.45, z: -3.4, ry: 0.5, ...pazada((t % 0.55) / 0.55) });
    } },
  { id: 'P11', de: 15.0, ate: 16.3, cam: pk([[0, [5.55, 1.68, -1.05], [7.1, 1.6, -1.4], 36], [1.3, [5.65, 1.68, -1.08], [7.1, 1.6, -1.4], 36]]),
    acao(t) {
      viz.root.visible = true;
      const fala = t > 15.06 && t < 16.12 ? clamp(0.25 + 0.75 * Math.abs(Math.sin((t - 15.06) * 11))) : 0;
      viz.pose({ x: 7.15, z: -1.4, ry: -Math.PI / 2, bend: 0.22, mE: [0.3, 1.45, 0.5], mD: [-0.32, 1.45, 0.5], rE: [1.5, 0, 0], rD: [1.5, 0, 0], dE: 0.6, dD: 0.6,
        head: [0.0, 0.35, 0.18 * Math.min(1, (t - 15) * 4)], sobr: 1.0, pupila: [0.9, 0.1], boca: fala });
    } },
];
/* close do bode: a câmera olha a cabeça de verdade */
PLANOS[7].cam = (tl) => { const c = wp(bd.cabeca); return [[c.x + 0.6, c.y + 0.12, c.z + 1.55 - tl * 0.1], [c.x, c.y - 0.12, c.z], 36]; };
function poseCocando(t, olhaLonge) {
  pote.position.copy(POTE_LUGAR); h.ferramenta.visible = true; paSolta.visible = false; semTorroes();
  const coca = Math.sin(t * 22) * 0.035;
  h.pose({ x: 2.0, z: 0.4, ry: 0.15, mD: [-0.34, 1.18, 0.18], paDir: [0.04, -1, 0.06], mE: [0.2 + coca * 0.3, 1.92 + coca, 0.02], rE: [0, 0, 2.6],
    head: [-0.08, olhaLonge ? -0.45 : 0.1, olhaLonge ? 0.05 : -0.16], pupila: olhaLonge ? [-0.9, 0.2] : [0.6, 0.75], sobr: 0.9, boca: 0.12 });
  bd.pose({ x: -1.5, z: -1.4, ry: 0.7, bravo: 0.1 });
}
/* cortes em chicote: direção do tranco (1 = câmera gira para a direita) */
const CORTES = [[2.54, 1], [3.81, -1], [5.6, 1], [7.15, -1], [7.66, 1], [9.32, -1], [10.5, 1], [13.0, 1], [15.0, -1]];

/* ---------------- quadro ---------------- */
function montarCena(t) {
  const p = PLANOS.find(k => t >= k.de && t < k.ate) || PLANOS[PLANOS.length - 1];
  viz.root.visible = false; tp.root.visible = true; tp.root.position.set(2.85, -1.32, 1.0); tp.root.scale.setScalar(0.4);
  estadoDoMundo(t);
  if (t >= 1.22) pote.position.copy(POTE_LUGAR);
  pote.cintilar(t, 1);
  p.acao(t);
  const [pos, alvo, fov] = p.cam(t - p.de);
  camera.position.set(...pos); camera.lookAt(...alvo); camera.fov = fov;
  /* tranco do chicote */
  for (const [c, d] of CORTES) {
    const ja = 0.12; let a = 0;
    if (t >= c - ja && t < c) a = d * 1.0 * easeIn((t - (c - ja)) / ja);
    else if (t >= c && t < c + ja) a = -d * 1.0 * (1 - easeOut((t - c) / ja));
    if (a) camera.rotateY(-a * 0.6);
  }
  camera.updateProjectionMatrix();
  L.sol.target.position.set(...alvo); L.sol.position.copy(L.sol.target.position).add(HORA === 'meiodia' ? V(3, 16, 5) : V(6, 12, 9));
}
let BL = [];
window.frame = (t) => {
  const perto = CORTES.some(([c]) => Math.abs(t - c) < 0.15);
  const n = perto ? 7 : 1, obt = 1 / 30;
  for (let i = 0; i < n; i++) {
    const ts = n === 1 ? t : t + (i / (n - 1) - 0.5) * obt;
    montarCena(ts); renderer.render(scene, camera);
    ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(renderer.domElement, 0, 0);
  }
  ctx.globalAlpha = 1;
  ctx.save(); ctx.scale(W / 1080, H / 1920); desenhar(ctx, BL, t); ctx.restore();
  return P.out.toDataURL('image/jpeg', 0.92);
};
(async () => {
  await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
  BL = blocos(await (await fetch('../narracao/palavras.txt')).text());
  window.READY = true;
})();
