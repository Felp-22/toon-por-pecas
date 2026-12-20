/* Peças do caso ouro-enterrado: mundo (quintal com corte, casa, poço, figueira, rua) e personagens.
   Tudo feito do zero com as primitivas do núcleo. Medidas em metros; personagens olham para +z. */
import { THREE, T, B, box, cyl, sph, capsule, cone, lathe, torus, grp, plane, ctex, rnd, setSeed, speckle, Tube, RAMP, aplicarEstilo, clamp, lerp } from '../../nucleo/core.js';
import { PALETA as C, TOON } from './estilo.js';
export { C };

export function estilo() {
  aplicarEstilo(TOON);
  RAMP.minFilter = RAMP.magFilter = THREE.LinearFilter; RAMP.needsUpdate = true; /* tons macios, sem degrau */
}
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TX = (color, map, o = {}) => new THREE.MeshToonMaterial({ color: color || '#ffffff', map, gradientMap: RAMP, ...o });

/* ---------------- texturas ---------------- */
function texTerra() { setSeed(11); return ctex(1024, 1024, speckle(C.terra, C.terraPinta, 5200, 1024, 5), { rep: [9, 3] }); }
function texCorte(W, H, x0, larg, prof) { /* face de corte do chão: camadas, pedras, raízes */
  setSeed(23);
  return ctex(W, H, (x) => {
    const yb = [0, 0.07, 0.28, 0.5, 0.72, 1.01];
    for (let i = 0; i < 5; i++) {
      x.fillStyle = C.corte[i]; x.beginPath(); x.moveTo(0, yb[i] * H);
      for (let k = 0; k <= 64; k++) x.lineTo(k / 64 * W, (yb[i] + (i ? 0.025 * Math.sin(k * 0.9 + i * 2) + 0.012 * Math.sin(k * 2.7) : 0)) * H);
      x.lineTo(W, H); x.lineTo(0, H); x.fill();
    }
    for (let i = 0; i < 2600; i++) { x.fillStyle = ['#c9965f', '#966236', '#7d5130', '#b07a47'][i % 4]; x.globalAlpha = 0.5; x.beginPath(); x.ellipse(rnd() * W, rnd() * H, 1 + rnd() * 3, 1 + rnd() * 2, 0, 0, 7); x.fill(); }
    x.globalAlpha = 1;
    for (let i = 0; i < 140; i++) { const px = rnd() * W, py = (0.15 + rnd() * 0.85) * H, r = 4 + rnd() * 12; x.fillStyle = ['#9c7b5c', '#8a6a4c', '#a8896a'][i % 3]; x.beginPath(); x.ellipse(px, py, r * 1.4, r, rnd() * 3, 0, 7); x.fill(); x.fillStyle = 'rgba(255,230,200,0.12)'; x.beginPath(); x.ellipse(px - r * 0.3, py - r * 0.35, r * 0.5, r * 0.3, 0, 0, 7); x.fill(); }
    const u = (wx) => (wx - x0) / larg * W, v = (wy) => -wy / prof * H;
    const raiz = (pts, w) => { x.strokeStyle = C.raiz; x.lineCap = 'round'; x.lineWidth = w; x.beginPath(); x.moveTo(u(pts[0][0]), v(pts[0][1])); for (let i = 1; i < pts.length - 1; i += 2) x.quadraticCurveTo(u(pts[i][0]), v(pts[i][1]), u(pts[i + 1][0]), v(pts[i + 1][1])); x.stroke(); x.strokeStyle = 'rgba(255,220,180,0.25)'; x.lineWidth = w * 0.3; x.stroke(); };
    /* raízes da figueira (x 2,9) descendo pelo corte */
    raiz([[2.9, 0], [3.1, -0.5], [3.4, -0.9], [3.8, -1.4], [3.7, -2.0]], 16); raiz([[2.9, 0], [2.6, -0.4], [2.65, -0.7], [2.9, -1.2], [3.2, -1.5]], 11);
    raiz([[3.0, 0], [3.6, -0.3], [4.2, -0.5], [4.8, -0.9], [5.0, -1.6]], 9); raiz([[3.3, -0.9], [3.0, -1.6], [2.5, -1.9], [2.2, -2.3], [1.8, -2.5]], 7);
    raiz([[-1.6, 0], [-1.8, -0.4], [-1.5, -0.8], [-1.7, -1.2], [-1.9, -1.4]], 6); raiz([[-5.2, 0], [-5.0, -0.5], [-5.4, -0.9], [-5.3, -1.3], [-5.6, -1.6]], 7);
    /* toca da toupeira e o túnel dela */
    x.fillStyle = '#3a2210'; x.beginPath(); x.ellipse(u(2.85), v(-1.3), 0.34 / larg * W, 0.2 / prof * H, 0, 0, 7); x.fill();
    x.strokeStyle = '#4a2c17'; x.lineWidth = 0.2 / prof * H; x.lineCap = 'round'; x.beginPath(); x.moveTo(u(3.0), v(-1.32)); x.quadraticCurveTo(u(3.8), v(-1.5), u(4.6), v(-2.2)); x.stroke();
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, 0, W, 4);
  });
}
function texBuraco() { return ctex(256, 256, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); g.addColorStop(0, '#1f1209'); g.addColorStop(0.55, C.buraco); g.addColorStop(0.85, C.buracoBorda); g.addColorStop(1, C.monte); x.fillStyle = g; x.fillRect(0, 0, w, w); }); }
function texParede() {
  setSeed(5);
  return ctex(2048, 512, (x, W, H) => {
    x.fillStyle = C.barro; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) { x.fillStyle = ['rgba(255,240,210,0.25)', 'rgba(150,100,60,0.12)'][i % 2]; x.beginPath(); x.ellipse(rnd() * W, rnd() * H, 8 + rnd() * 40, 4 + rnd() * 18, 0, 0, 7); x.fill(); }
    for (let p = 0; p < 22; p++) { /* manchas de tijolo aparente */
      const cx = rnd() * W, cy = rnd() * H, nw = 3 + (rnd() * 4 | 0), nh = 2 + (rnd() * 3 | 0);
      for (let i = 0; i < nh; i++) for (let j = 0; j < nw; j++) { if (rnd() < 0.25) continue; x.fillStyle = ['#c48f5f', '#b57f50', '#cf9c6c'][(i + j) % 3]; x.fillRect(cx + j * 34 + (i % 2) * 17, cy + i * 16, 31, 13); }
    }
    x.fillStyle = 'rgba(120,80,45,0.35)'; x.fillRect(0, H - 26, W, 26);
  }, {});
}
function texArco(cor, corEsc, moldura, tabuas = true) {
  return ctex(256, 384, (x, W, H) => {
    const arco = (pad) => { x.beginPath(); x.moveTo(pad, H); x.lineTo(pad, W / 2); x.arc(W / 2, W / 2, W / 2 - pad, Math.PI, 0); x.lineTo(W - pad, H); x.closePath(); };
    x.fillStyle = moldura; arco(0); x.fill(); x.fillStyle = cor; arco(22); x.fill();
    if (tabuas) { x.save(); arco(22); x.clip(); x.strokeStyle = corEsc; x.lineWidth = 5; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(22 + i * (W - 44) / 5, 0); x.lineTo(22 + i * (W - 44) / 5, H); x.stroke(); } x.fillStyle = corEsc; x.fillRect(W * 0.7, H * 0.55, 14, 14); x.restore(); }
  });
}
function texListras(a, b, n) { return ctex(256, 64, (x, W, H) => { for (let i = 0; i < n * 2; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * W / (n * 2), 0, W / (n * 2) + 1, H); } }); }
function texOuro() { setSeed(3); return ctex(256, 256, (x, W, H) => { x.fillStyle = C.ouro; x.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { const px = rnd() * W, py = rnd() * H, r = 6 + rnd() * 9; x.fillStyle = [C.ouroClaro, C.ouroEsc, '#ffd34a'][i % 3]; x.beginPath(); x.ellipse(px, py, r, r * 0.7, rnd() * 3, 0, 7); x.fill(); x.strokeStyle = 'rgba(150,90,0,0.5)'; x.lineWidth = 1.5; x.stroke(); } }); }
function texFolha() { setSeed(17); return ctex(256, 256, speckle(C.folha[0], ['#6cbf4d', '#3a7a2c', '#58a33e', '#2f6a25'], 900, 256, 9)); }
function texPedra() { return ctex(512, 256, (x, W, H) => { x.fillStyle = C.pedraPocoEsc; x.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) for (let j = 0; j < 8; j++) { x.fillStyle = ['#ad9d89', '#a08f7a', '#b8a892'][(i * 3 + j) % 3]; x.beginPath(); x.roundRect(j * 64 + (i % 2) * 32 + 3, i * 43 + 3, 58, 37, 8); x.fill(); } }); }
export function texEstrela() {
  return ctex(128, 128, (x, W) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,220,1)'); g.addColorStop(0.2, 'rgba(255,230,120,0.6)'); g.addColorStop(1, 'rgba(255,200,60,0)'); x.fillStyle = g; x.fillRect(0, 0, W, W);
    x.fillStyle = '#fffbe8'; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 9 : 62; x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.closePath(); x.fill(); });
}
export function texBrilho() { return ctex(128, 128, (x, W) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,220,90,0.9)'); g.addColorStop(0.4, 'rgba(255,190,40,0.35)'); g.addColorStop(1, 'rgba(255,170,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, W); }); }

/* ---------------- mundo ---------------- */
export const CHAO = { x0: -12, x1: 16, z0: -9, zf: 1.2, prof: 2.6 };
export const POTE_LUGAR = V(2.0, -0.68, 1.2);
export function montarMundo(scene) {
  const M = {};
  const larg = CHAO.x1 - CHAO.x0, fundo = CHAO.zf - CHAO.z0;
  const topo = TX('#ffffff', texTerra()), lado = T(C.corte[2]);
  const face = TX('#ffffff', texCorte(4096, 400, CHAO.x0, larg, CHAO.prof));
  const g = new THREE.BoxGeometry(larg, CHAO.prof, fundo);
  const chao = new THREE.Mesh(g, [lado, lado, topo, lado, face, lado]);
  chao.position.set((CHAO.x0 + CHAO.x1) / 2, -CHAO.prof / 2, (CHAO.z0 + CHAO.zf) / 2); chao.receiveShadow = true; scene.add(chao); M.chao = chao;
  /* base escura sob o corte: planos altos nunca veem o céu por baixo do chão */
  box(60, 8, 40, '#5a3519', { pos: [2, -CHAO.prof - 4, -6], r: 0, parent: scene, out: false });
  /* bolso do pote no corte: vala aberta (escura) e aterro (terra solta) que sobe quando é tapado */
  const vala = plane(0.74, 1.0, TX('#ffffff', ctex(128, 192, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a2312'); gr.addColorStop(1, '#2a180b'); x.fillStyle = gr; x.beginPath(); x.roundRect(4, -40, W - 8, H + 36, 40); x.fill(); }), { transparent: true, alphaTest: 0.5 }), { pos: [POTE_LUGAR.x, -0.5, CHAO.zf + 0.003], recv: false });
  scene.add(vala); M.vala = vala;
  const aterro = plane(0.74, 1.0, TX('#ffffff', ctex(128, 192, (x, W, H) => { setSeed(9); x.fillStyle = C.bolsoCheio; x.beginPath(); x.roundRect(4, -40, W - 8, H + 36, 40); x.fill(); for (let i = 0; i < 300; i++) { x.fillStyle = ['#b8834f', '#835630', '#a9774a'][i % 3]; x.beginPath(); x.arc(8 + rnd() * (W - 16), rnd() * (H - 8), 1 + rnd() * 3, 0, 7); x.fill(); } }), { transparent: true, alphaTest: 0.5 }), { recv: false });
  const aterroG = grp(scene, [POTE_LUGAR.x, -1.0, CHAO.zf + 0.005]); aterro.position.y = 0.5; aterroG.add(aterro); M.aterro = aterroG;
  const cav = new THREE.Mesh(new THREE.CircleGeometry(0.36, 32), T('#24140a')); cav.scale.set(1, 1.05, 1); cav.position.set(POTE_LUGAR.x, POTE_LUGAR.y + 0.05, CHAO.zf + 0.007); scene.add(cav); M.cavidade = cav;
  /* casa do homem: muro do fundo com portas em arco */
  const parede = new THREE.Mesh(new THREE.BoxGeometry(26, 3.1, 0.6), [T(C.barroEsc), T(C.barroEsc), T(C.barroEsc), T(C.barroEsc), TX('#ffffff', texParede()), T(C.barroEsc)]);
  parede.position.set(1, 1.55, -6.2); parede.castShadow = parede.receiveShadow = true; scene.add(parede);
  box(26.2, 0.2, 0.75, C.moldura, { pos: [1, 3.15, -6.2], r: 0.06 });
  scene.add(M.parede = parede);
  const arcoAzul = TX('#ffffff', texArco(C.portaAzul, C.portaAzulEsc, C.moldura), { transparent: true, alphaTest: 0.5 });
  const janela = TX('#ffffff', texArco(C.portaAzul, C.portaAzulEsc, C.moldura, false), { transparent: true, alphaTest: 0.5 });
  for (const [px, w, h, m] of [[-2.6, 1.3, 2.3, arcoAzul], [1.0, 1.3, 2.3, arcoAzul], [-5.4, 0.7, 1.0, janela], [4.2, 0.7, 1.0, janela], [-0.8, 0.6, 0.9, janela], [7.0, 1.3, 2.3, arcoAzul]]) {
    const p = plane(w, h, m, { pos: [px, m === janela ? 2.15 : h / 2, -5.89], recv: true }); scene.add(p);
  }
  setSeed(31);
  for (const [px, pz, s] of [[-4.3, -5.6, 1], [-3.7, -5.5, 0.8], [2.3, -5.6, 1.1], [3.0, -5.5, 0.75], [5.6, -5.6, 0.9], [-6.6, -5.5, 1]]) vaso(scene, px, pz, s);
  /* rua ao fundo: casas, cúpulas, minarete, palmeiras */
  for (let i = 0; i < 9; i++) { const px = -12 + i * 3.4 + rnd() * 1.2, pz = -11 - rnd() * 6, w = 2.6 + rnd() * 1.5, h = 3.5 + rnd() * 3.5;
    box(w, h, 2.5, i % 2 ? C.casaLonge : '#d9b98d', { pos: [px, h / 2, pz], r: 0.08, out: false });
    if (i % 3 !== 1) sph(w * 0.36, C.cupula, { pos: [px, h, pz], theta: Math.PI / 2, out: false, parent: scene });
    plane(0.5, 0.8, janela, { pos: [px - w * 0.2, h * 0.62, pz + 1.26], parent: scene, recv: false });
  }
  cyl(0.45, 0.55, 9, '#e8cfa6', { pos: [7.5, 4.5, -15], out: false, parent: scene }); torus(0.6, 0.12, C.moldura, { pos: [7.5, 7.4, -15], rot: [Math.PI / 2, 0, 0], out: false, parent: scene });
  cone(0.5, 1.4, C.cupula, { pos: [7.5, 9.7, -15], out: false, parent: scene });
  for (const [px, pz, h] of [[-8, -8, 5], [-6.5, -9.5, 6], [9.5, -8.5, 5.5], [11, -10, 6.5], [-10, -11, 6]]) palmeira(scene, px, pz, h);
  /* poço de pedra com trave, corda e balde */
  M.poco = poco(scene, -3.8, -2.0);
  /* figueira */
  M.figueira = figueira(scene, 2.95, -0.35);
  /* muro do vizinho (lado direito) e a casa dele com a porta vermelha */
  const muroV = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.3, 7.5), [T(C.barroEsc), TX('#ffffff', texParede()), T(C.barro), T(C.barro), T(C.barro), T(C.barro)]); muroV.position.set(6.6, 0.65, -2.6); muroV.castShadow = muroV.receiveShadow = true; scene.add(muroV);
  box(0.6, 0.12, 7.6, C.moldura, { pos: [6.6, 1.33, -2.6], r: 0.05, parent: scene });
  for (let k = 0; k < 6; k++) box(0.47, 0.13, 0.34, C.tijolo, { pos: [6.6, 0.25 + (k % 3) * 0.3, -5 + k * 1.1], r: 0.02, parent: scene, out: false });
  const casaV = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.8, 9), [TX('#ffffff', texParede()), T(C.barroEsc), T(C.barroEsc), T(C.barroEsc), T(C.barroEsc), T(C.barroEsc)]);
  casaV.position.set(10.2, 1.9, -2.5); casaV.receiveShadow = true; scene.add(casaV);
  const portaV = plane(1.3, 2.3, TX('#ffffff', texArco(C.portaVermelha, '#7e2219', C.moldura), { transparent: true, alphaTest: 0.5 }), { pos: [9.88, 1.15, -1.6], rot: [0, -Math.PI / 2, 0] }); scene.add(portaV);
  plane(0.7, 1.0, janela, { pos: [9.88, 2.5, -4.0], rot: [0, -Math.PI / 2, 0], parent: scene });
  vaso(scene, 9.5, -0.3, 0.9); vaso(scene, 9.5, -2.9, 0.7);
  return M;
}
function vaso(scene, x, z, s) { return lathe([[0, 0], [0.16, 0.0], [0.24, 0.15], [0.25, 0.3], [0.17, 0.48], [0.12, 0.55], [0.15, 0.6]].map(p => [p[0] * s, p[1] * s]), C.vaso, { pos: [x, 0, z], parent: scene }); }
function palmeira(scene, x, z, h) {
  const g = grp(scene, [x, 0, z]);
  for (let i = 0; i < 7; i++) cyl(0.2 - i * 0.012, 0.22 - i * 0.012, h / 7 + 0.05, i % 2 ? C.palmeiraTronco : '#7a5430', { parent: g, pos: [Math.sin(i * 0.3) * 0.15 * i / 6, h / 7 * (i + 0.5), 0], out: false });
  for (let k = 0; k < 8; k++) { const f = grp(g, [0.15, h, 0], [0, k * Math.PI / 4, 0]); const fo = capsule(0.12, 1.6, C.palmeira, { parent: f, out: false }); fo.scale.set(1.6, 1, 0.3); fo.rotation.z = -1.1; fo.position.set(0.8, -0.25, 0); }
}
function poco(scene, x, z) {
  const g = grp(scene, [x, 0, z]);
  cyl(0.62, 0.66, 0.8, '#ffffff', { parent: g, pos: [0, 0.4, 0] }).material = TX('#ffffff', texPedra());
  torus(0.6, 0.07, C.pedraPoco, { parent: g, pos: [0, 0.8, 0], rot: [Math.PI / 2, 0, 0] });
  cyl(0.52, 0.52, 0.02, C.agua, { parent: g, pos: [0, 0.6, 0], out: false });
  for (const s of [-1, 1]) box(0.12, 1.7, 0.12, C.madeira, { parent: g, pos: [s * 0.7, 0.85, 0], r: 0.02 });
  cyl(0.05, 0.05, 1.6, C.madeira, { parent: g, pos: [0, 1.65, 0], rot: [0, 0, Math.PI / 2] });
  cyl(0.012, 0.012, 0.75, C.corda, { parent: g, pos: [0.1, 1.27, 0], out: false });
  const balde = lathe([[0, 0], [0.12, 0], [0.15, 0.2], [0.14, 0.21]], '#7b5a3a', { parent: g, pos: [0.1, 0.72, 0] });
  torus(0.15, 0.012, '#555', { parent: balde, pos: [0, 0.2, 0], rot: [Math.PI / 2, 0, 0], out: false });
  return g;
}
function figueira(scene, x, z) {
  const g = grp(scene, [x, 0, z]);
  const tr = new Tube(T(C.tronco), 14, 12); g.add(tr.mesh);
  tr.update([V(0, 0, 0), V(-0.15, 0.9, 0.05), V(-0.25, 1.7, 0), V(-0.1, 2.3, -0.05)], u => 0.15 - u * 0.08 + (u < 0.08 ? (0.08 - u) * 1.2 : 0));
  for (const [a, b, c] of [[[-0.2, 1.5, 0], [-0.8, 2.1, 0.2], [-1.1, 2.5, 0.1]], [[-0.15, 1.8, 0], [0.4, 2.3, -0.1], [0.8, 2.6, 0.1]]]) { const t2 = new Tube(T(C.tronco), 8, 8); g.add(t2.mesh); t2.update([V(...a), V(...b), V(...c)], u => 0.07 - u * 0.04); }
  const fm = TX('#ffffff', texFolha()); setSeed(41);
  const copa = grp(g, [-0.2, 2.7, 0]);
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.3 + rnd() * 0.9; const s = sph(0.42 + rnd() * 0.35, '#fff', { parent: copa, pos: [Math.cos(a) * r, (rnd() - 0.35) * 0.9, Math.sin(a) * r * 0.7], out: false }); s.material = fm; s.scale.y = 0.85; }
  for (let i = 0; i < 10; i++) sph(0.06, '#6b3a5a', { parent: copa, pos: [(rnd() - 0.5) * 2, -0.4 - rnd() * 0.3, 0.6 + rnd() * 0.2], out: false });
  g.copa = copa; return g;
}

/* buraco no chão + monte de terra ao lado. tam: 0..1 (vai crescendo enquanto cava) */
const TBUR = texBuraco();
export function buraco(scene, x, z, r = 0.45, lado = 1) {
  const g = grp(scene, [x, 0, z]);
  const d = new THREE.Mesh(new THREE.CircleGeometry(1, 36), TX('#ffffff', TBUR)); d.rotation.x = -Math.PI / 2; d.position.y = 0.012; d.receiveShadow = true; g.add(d);
  const aro = torus(1, 0.09, C.monte, { parent: g, rot: [Math.PI / 2, 0, 0], out: false }); aro.scale.z = 0.5;
  const monte = sph(1, C.monte, { parent: g, pos: [lado * r * 1.9, 0, -r * 0.3], theta: Math.PI / 2, out: false }); monte.material = TX(C.monte, null);
  g.tam = (u) => { u = clamp(u); g.visible = u > 0.01; d.scale.setScalar(r * u); aro.scale.set(r * u, r * u, 0.5 * Math.min(1, u * 2)); aro.position.y = 0.015; monte.scale.set(r * 0.9 * u, r * 0.75 * u, r * 0.8 * u); };
  g.tam(0); return g;
}

/* pote de ouro (+ brilho) */
export function poteDeOuro(parent) {
  const g = grp(parent);
  lathe([[0, 0], [0.16, 0.0], [0.25, 0.1], [0.29, 0.24], [0.26, 0.37], [0.17, 0.46], [0.15, 0.5], [0.18, 0.53], [0.16, 0.55]], C.pote, { parent: g, pos: [0, -0.27, 0] });
  torus(0.27, 0.025, C.poteEsc, { parent: g, pos: [0, -0.04, 0], rot: [Math.PI / 2, 0, 0], out: false });
  const monte = sph(0.19, '#fff', { parent: g, pos: [0, 0.25, 0], out: false }); monte.material = TX('#ffffff', texOuro(), { emissive: '#8a5a00', emissiveIntensity: 0.35 }); monte.scale.y = 0.65;
  for (let i = 0; i < 5; i++) { const m = cyl(0.05, 0.05, 0.012, C.ouroClaro, { parent: g, pos: [Math.cos(i * 1.3) * 0.12, 0.3 + (i % 2) * 0.02, Math.sin(i * 1.3) * 0.1], rot: [0.5 + i * 0.3, i, 0.4], out: false }); m.material = T(C.ouroClaro, { emissive: '#7a5000', emissiveIntensity: 0.4 }); }
  const brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBrilho(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); brilho.scale.set(1.3, 1.3, 1); brilho.position.y = 0.2; g.add(brilho); g.brilho = brilho;
  const em = new THREE.SpriteMaterial({ map: texEstrela(), blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true });
  g.estrelas = [[-0.14, 0.32, 0.2], [0.16, 0.18, 0.25], [0.02, 0.42, 0.22], [-0.2, 0.05, 0.3]].map(p => { const s = new THREE.Sprite(em.clone()); s.position.set(...p); g.add(s); return s; });
  g.cintilar = (t, forca = 1) => { brilho.material.opacity = 0.55 * forca + 0.1 * Math.sin(t * 9); g.estrelas.forEach((s, i) => { const k = Math.max(0, Math.sin(t * 4.5 + i * 1.9)); s.scale.setScalar(0.24 * k * forca + 0.001); s.material.rotation = t * 1.5 + i; }); };
  return g;
}

/* pá: o cabo sai da mão (origem = punho da mão direita), lâmina embaixo */
export function pa(parent) {
  const g = grp(parent);
  cyl(0.022, 0.022, 1.15, C.madeira, { parent: g, pos: [0, -0.45, 0] });
  box(0.16, 0.035, 0.035, C.madeira, { parent: g, pos: [0, 0.13, 0], r: 0.012 });
  const l = box(0.26, 0.34, 0.03, '#9aa3ad', { parent: g, pos: [0, -1.15, 0.0], r: 0.05 }); l.scale.x = 1;
  cone(0.13, 0.12, '#9aa3ad', { parent: g, pos: [0, -1.36, 0], rot: [Math.PI, 0, 0], scl: [1, 1, 0.22] });
  g.ponta = V(0, -1.42, 0); g.cabo = (u) => V(0, 0.1 - u * 0.9, 0); return g;
}

/* ---------------- personagens ---------------- */
function ik2(a, t, l1, l2, pole) {
  const d = t.clone().sub(a); let L = d.length(); const mx = (l1 + l2) * 0.995;
  if (L > mx) { d.setLength(mx); t = a.clone().add(d); L = mx; }
  L = Math.max(L, Math.abs(l1 - l2) + 0.01);
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const dir = d.clone().normalize(); const p = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  return { mid: a.clone().add(dir.clone().multiplyScalar(x)).add(p.multiplyScalar(h)), fim: t };
}
const _w = new THREE.Vector3();
/* tipo: 'homem' | 'vizinho' | 'ima' | 'moderno' */
export function pessoa(tipo = 'homem') {
  const P = { homem: { pele: C.pele, camisa: C.branco, colete: C.colete, faixa: C.faixa, saia: C.saia, calca: C.calca, sapato: C.sapato },
    vizinho: { pele: '#c68a5c', camisa: C.branco, colete: null, faixa: '#5a2d1e', saia: null, calca: C.calcaRoxa, sapato: '#3b2618' } }[tipo];
  const R = 0.215, hipY = 0.86, L1 = 0.44, L2 = 0.42, A1 = 0.31, A2 = 0.29, TL = 0.56;
  const root = new THREE.Group();
  const quadril = grp(root, [0, hipY, 0]);
  const tronco = grp(quadril);
  /* tronco */
  const tor = lathe([[0, -0.04], [0.2, -0.03], [0.235, 0.12], [0.245, 0.3], [0.225, 0.46], [0.15, 0.56], [0.0, 0.6]], tipo === 'homem' ? P.colete : '#fff', { parent: tronco });
  tor.scale.z = 0.8;
  if (tipo === 'vizinho') tor.material = TX('#ffffff', texListras(C.coleteVerde, C.coleteAmarelo, 9));
  box(tipo === 'homem' ? 0.15 : 0.12, 0.52, 0.1, P.camisa, { parent: tronco, pos: [0, 0.28, 0.155], r: 0.045 });
  cyl(0.235, 0.24, 0.11, P.faixa, { parent: tronco, pos: [0, 0.03, 0], scl: [1, 1, 0.82] });
  if (P.saia) { const s = lathe([[0.3, -0.42], [0.31, -0.4], [0.27, -0.18], [0.235, 0]], P.saia, { parent: quadril, pos: [0, 0, 0] }); s.scale.z = 0.85; }
  else { const s = lathe([[0.2, -0.16], [0.24, -0.12], [0.23, 0]], P.calca, { parent: quadril }); s.scale.z = 0.85; }
  /* pescoço e cabeça */
  const pescoco = grp(tronco, [0, TL, 0]);
  cyl(0.07, 0.08, 0.12, P.pele, { parent: pescoco, pos: [0, 0.04, 0] });
  const cabeca = grp(pescoco, [0, 0.07 + R * 0.95, 0.01]);
  const cranio = sph(R, P.pele, { parent: cabeca }); cranio.scale.set(1, 1.04, 0.96);
  for (const s of [-1, 1]) sph(0.05, P.pele, { parent: cabeca, pos: [s * R * 0.98, 0.0, -0.01], scl: [0.6, 1, 0.9] });
  sph(0.052, P.pele, { parent: cabeca, pos: [0, -0.02, R * 0.96], scl: [0.85, 1.05, 1.0] });
  const olhos = [], brows = [];
  for (const s of [-1, 1]) {
    const og = grp(cabeca, [s * 0.08, 0.04, R * 0.84]);
    sph(0.068, '#fbfbf6', { parent: og, out: false }).scale.z = 0.7;
    const pup = grp(og, [0, 0, 0.04]);
    sph(0.033, '#1a1410', { parent: pup, out: false }).scale.z = 0.5; sph(0.009, '#ffffff', { parent: pup, pos: [0.01, 0.012, 0.016], out: false });
    og.pup = pup; olhos.push(og);
    const bg = grp(cabeca, [s * 0.08, 0.122, R * 0.88]); const bm = capsule(0.016, 0.06, tipo === 'homem' ? C.barba : C.bigode, { parent: bg, rot: [0, 0, Math.PI / 2], out: false }); bg.s = s; brows.push(bg);
  }
  const boca = sph(0.05, '#5a1e1a', { parent: cabeca, pos: [0, -0.115, R * 0.86], out: false }); boca.scale.set(1, 0.25, 0.4);
  if (tipo === 'homem') {
    const barba = sph(R * 0.98, C.barba, { parent: cabeca, pos: [0, -0.09, 0.035] }); barba.scale.set(1.04, 0.92, 0.82);
    /* recorte da boca e bochechas na barba: a barba fica atrás da linha dos olhos */
    barba.position.z = 0.02; barba.scale.set(1.03, 0.78, 0.88); barba.position.y = -0.11;
    for (const s of [-1, 1]) capsule(0.022, 0.05, C.barba, { parent: cabeca, pos: [s * 0.04, -0.07, R * 0.92], rot: [0, 0, s * 1.2], out: false });
    /* turbante */
    const tb = grp(cabeca, [0, 0.175, -0.01]);
    sph(R * 0.82, C.turbanteTopo, { parent: tb, pos: [0, 0.15, 0.0], scl: [0.95, 0.75, 0.95] });
    const t1 = torus(R * 0.98, 0.075, C.turbante, { parent: tb, pos: [0, 0.02, 0], rot: [Math.PI / 2 + 0.12, 0, 0] });
    const t2 = torus(R * 0.86, 0.07, C.turbante, { parent: tb, pos: [0, 0.1, -0.01], rot: [Math.PI / 2 - 0.1, 0.1, 0] });
    const t3 = torus(R * 0.62, 0.06, C.turbante, { parent: tb, pos: [0, 0.17, -0.02], rot: [Math.PI / 2 + 0.05, -0.08, 0] });
    root.turbante = tb;
  } else if (tipo === 'vizinho') {
    for (const s of [-1, 1]) { const b = capsule(0.035, 0.11, C.bigode, { parent: cabeca, pos: [s * 0.065, -0.065, R * 0.93], rot: [0, 0, s * 1.25] }); const pt = sph(0.03, C.bigode, { parent: cabeca, pos: [s * 0.13, -0.045, R * 0.84], out: false }); }
    const fez = lathe([[0, 0], [0.19, 0], [0.16, 0.2], [0.0, 0.2]], C.fez, { parent: cabeca, pos: [0, 0.13, -0.02], rot: [-0.08, 0, 0.06] });
    cyl(0.008, 0.008, 0.14, '#1d1410', { parent: fez, pos: [0.08, 0.15, -0.05], rot: [0, 0, -0.5], out: false }); sph(0.025, '#1d1410', { parent: fez, pos: [0.13, 0.08, -0.06], out: false });
    for (const s of [-1, 1]) sph(0.07, '#2a1a12', { parent: cabeca, pos: [s * 0.15, 0.05, -0.06], out: false });
  }
  /* braços, pernas, mãos e pés */
  const mat = (c) => T(c);
  const bE = new Tube(mat(P.camisa), 14, 12), bD = new Tube(mat(P.camisa), 14, 12), pE = new Tube(mat(P.calca), 14, 12), pD = new Tube(mat(P.calca), 14, 12);
  [bE, bD, pE, pD].forEach(t => root.add(t.mesh));
  const ombros = [-1, 1].map(s => grp(tronco, [s * 0.22, TL - 0.1, 0]));
  /* mão cartum: palma, 3 dedos de 2 falanges e polegar; g.fechar(c) dobra os dedos (0 aberta, 1 punho) */
  const mao = (s) => {
    const g = grp(root);
    torus(0.05, 0.016, P.camisa, { parent: g, pos: [0, 0.035, 0], rot: [Math.PI / 2, 0, 0] }); /* punho da manga */
    sph(0.056, P.pele, { parent: g, pos: [0, -0.035, 0], scl: [1, 0.95, 0.62] });
    const dedos = [-0.032, 0, 0.032].map((dx, i) => {
      const k1 = grp(g, [dx, -0.075, 0.004]); const L = i === 1 ? 0.034 : 0.028;
      capsule(0.0145, L, P.pele, { parent: k1, pos: [0, -L / 2, 0], out: false });
      const k2 = grp(k1, [0, -L, 0]); capsule(0.0135, L * 0.8, P.pele, { parent: k2, pos: [0, -L * 0.4, 0], out: false });
      return [k1, k2];
    });
    const pol = grp(g, [-s * 0.045, -0.03, 0.022]); capsule(0.015, 0.03, P.pele, { parent: pol, pos: [0, -0.018, 0], out: false }); pol.rotation.set(-0.5, 0, s * 0.7);
    g.fechar = (c) => { dedos.forEach(([k1, k2], i) => { k1.rotation.x = -c * 1.25; k2.rotation.x = -c * 1.4; k1.rotation.z = (i - 1) * 0.12 * (1 - c); }); pol.rotation.x = -0.5 - c * 0.7; };
    g.fechar(0.4); return g;
  };
  const maoE = mao(1), maoD = mao(-1);
  const pe = () => { const g = grp(root); const c = capsule(0.06, 0.13, P.sapato, { parent: g, pos: [0, 0.02, 0.05], rot: [Math.PI / 2, 0, 0] }); c.scale.set(1.05, 1, 0.75); sph(0.03, P.sapato, { parent: g, pos: [0, 0.06, 0.16], out: false }); return g; };
  const peE = pe(), peD = pe();
  const ch = { root, quadril, tronco, cabeca, olhos, brows, boca, maoE, maoD, peE, peD, tipo };
  const pose0 = { x: 0, y: 0, z: 0, ry: 0, hip: [0, 0, 0], bend: 0, twist: 0, lean: 0, head: [0, 0, 0],
    mE: [0.3, 0.5, 0.06], mD: [-0.3, 0.5, 0.06], rE: [0, 0, 0], rD: [0, 0, 0], pE: [0.12, 0.07, 0.02], pD: [-0.12, 0.07, 0.02], pole: 0,
    olho: 0, pupila: [0, 0], sobr: 0, boca: 0 };
  ch.pose = (p0) => {
    const p = { ...pose0, ...p0 };
    root.position.set(p.x, p.y, p.z); root.rotation.y = p.ry;
    quadril.position.set(p.hip[0], hipY + p.hip[1], p.hip[2]);
    tronco.rotation.set(p.bend, p.twist, p.lean);
    cabeca.rotation.set(...p.head);
    olhos.forEach(o => { o.scale.y = Math.max(0.08, 1 - p.olho); o.pup.position.set(p.pupila[0] * 0.024, p.pupila[1] * 0.022, 0.04); });
    brows.forEach(b => { b.position.y = 0.122 + p.sobr * 0.022; b.rotation.z = b.s * (p.sobr - 0.3) * -0.35 + (p.bravo ? b.s * 0.45 : 0); });
    boca.scale.set(1, 0.2 + p.boca * 0.9, 0.4);
    root.updateMatrixWorld(true);
    const local = (o) => { o.getWorldPosition(_w); return root.worldToLocal(_w.clone()); };
    /* pernas */
    [[pE, peE, 1, p.pE], [pD, peD, -1, p.pD]].forEach(([tb, pe, s, alvo]) => {
      const a = V(p.hip[0] + s * 0.11, hipY + p.hip[1] - 0.06, p.hip[2]); const r = ik2(a, V(...alvo).add(V(0, 0.07, 0)), L1, L2, V(0, 0, 1));
      tb.update([a, r.mid, r.fim], u => 0.095 - u * 0.02); pe.position.copy(r.fim).add(V(0, -0.07, 0)); pe.rotation.y = s * 0.12;
    });
    /* braços: direito primeiro (segura a pá), depois o esquerdo pode pegar no cabo */
    const braco = (tb, m, s, alvo, rot) => {
      const a = local(ombros[s > 0 ? 1 : 0]); const r = ik2(a, alvo, A1, A2, V(s * 0.6, -0.3, -1).add(V(0, p.pole, 0)));
      tb.update([a, r.mid, r.fim], u => 0.07 - u * 0.022 + 0.012 * Math.exp(-((u - 0.82) ** 2) / 0.01)); m.position.copy(r.fim);
      const dir = r.fim.clone().sub(r.mid).normalize(); m.quaternion.setFromUnitVectors(V(0, -1, 0), dir); m.rotateY(rot[1]); m.rotateX(rot[0]); m.rotateZ(rot[2]);
    };
    braco(bD, maoD, -1, V(...p.mD), p.rD);
    if (ch.ferramenta && p.paDir) { /* direção da pá (do punho para a lâmina) dada no espaço do personagem */
      root.updateMatrixWorld(true); const qr = root.getWorldQuaternion(new THREE.Quaternion());
      const qw = qr.multiply(new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), V(...p.paDir).normalize()));
      const qm = maoD.getWorldQuaternion(new THREE.Quaternion()).invert(); ch.ferramenta.quaternion.copy(qm.multiply(qw)); if (p.paGiro) ch.ferramenta.rotateY(p.paGiro);
    }
    let alvoE = V(...p.mE);
    if (p.caboE != null && ch.ferramenta) { root.updateMatrixWorld(true); alvoE = root.worldToLocal(ch.ferramenta.localToWorld(ch.ferramenta.cabo(p.caboE))); }
    if (p.poteE && ch.pote) { root.updateMatrixWorld(true); }
    braco(bE, maoE, 1, alvoE, p.rE);
    /* dedos: segurando algo fecha, solta abre (dE/dD sobrescrevem) */
    maoD.fechar(p.dD ?? (ch.ferramenta && p.paDir ? 0.85 : 0.35)); maoE.fechar(p.dE ?? (p.caboE != null ? 0.85 : 0.35));
  };
  ch.pose({});
  return ch;
}

/* bode */
export function bode() {
  const root = new THREE.Group(); const corpo = grp(root, [0, 0.62, 0]);
  const c = capsule(0.24, 0.48, C.bode, { parent: corpo, rot: [Math.PI / 2, 0, 0] });
  for (const [x, y, z, r] of [[0.15, 0.1, 0.1, 0.12], [-0.12, 0.14, -0.2, 0.14], [0.17, -0.02, -0.25, 0.1]]) sph(r, C.bodeMancha, { parent: corpo, pos: [x, y, z], scl: [0.6, 1, 1.2], out: false });
  const pernas = [];
  for (const [x, z] of [[0.13, 0.3], [-0.13, 0.3], [0.13, -0.3], [-0.13, -0.3]]) { const g = grp(corpo, [x, -0.1, z]); cyl(0.05, 0.04, 0.45, C.bode, { parent: g, pos: [0, -0.23, 0] }); cyl(0.045, 0.05, 0.07, '#4a3326', { parent: g, pos: [0, -0.48, 0] }); pernas.push(g); }
  const rabo = cone(0.06, 0.16, C.bode, { parent: corpo, pos: [0, 0.18, -0.48], rot: [-0.8, 0, 0] });
  const pescoco = grp(corpo, [0, 0.12, 0.38], [-0.5, 0, 0]);
  capsule(0.11, 0.2, C.bode, { parent: pescoco, pos: [0, 0.14, 0] });
  const cabeca = grp(pescoco, [0, 0.32, 0.02], [0.5, 0, 0]);
  const cr = sph(0.17, C.bode, { parent: cabeca }); cr.scale.set(0.95, 1, 1.05);
  const focinho = sph(0.11, C.bode, { parent: cabeca, pos: [0, -0.07, 0.15], scl: [0.95, 0.85, 1.1] });
  sph(0.05, C.bodeFocinho, { parent: cabeca, pos: [0, -0.04, 0.26], scl: [1.2, 0.8, 0.6], out: false });
  for (const s of [-1, 1]) sph(0.012, '#3a1a1a', { parent: cabeca, pos: [s * 0.022, -0.035, 0.29], out: false });
  const queixo = grp(cabeca, [0, -0.11, 0.12]);
  const mand = sph(0.08, C.bode, { parent: queixo, pos: [0, -0.02, 0.06], scl: [0.9, 0.5, 1.1] });
  const bocaEsc = sph(0.075, '#5a1e1a', { parent: cabeca, pos: [0, -0.125, 0.235], scl: [0.9, 0.1, 0.6], out: false });
  cone(0.035, 0.12, '#e8e2d4', { parent: queixo, pos: [0, -0.08, 0.04], rot: [Math.PI, 0, 0] });
  const olhos = [], brows = [];
  for (const s of [-1, 1]) {
    const og = grp(cabeca, [s * 0.09, 0.05, 0.12]); sph(0.05, '#fbfaf2', { parent: og, out: false }).scale.z = 0.7;
    const ir = sph(0.034, C.olhoBode, { parent: og, pos: [0, 0, 0.032], out: false }); ir.scale.z = 0.4; const pu = sph(0.018, '#1a1410', { parent: og, pos: [0, 0, 0.044], out: false }); pu.scale.set(1.3, 0.8, 0.4); olhos.push(og);
    const bg = grp(cabeca, [s * 0.09, 0.115, 0.13]); capsule(0.015, 0.06, '#7a4b2a', { parent: bg, rot: [0, 0, Math.PI / 2], out: false }); bg.s = s; brows.push(bg);
    const orelha = sph(0.09, C.bodeMancha, { parent: cabeca, pos: [s * 0.2, 0.06, -0.02], scl: [1.3, 0.45, 0.6], rot: [0, 0, s * -0.4] });
    const ch = cone(0.035, 0.22, C.chifre, { parent: cabeca, pos: [s * 0.07, 0.2, -0.05], rot: [-0.7, 0, s * -0.25] });
  }
  const b = { root, corpo, cabeca, pescoco, queixo, bocaEsc, olhos, brows, pernas };
  b.pose = (p = {}) => {
    root.position.set(p.x || 0, p.y || 0, p.z || 0); root.rotation.y = p.ry || 0;
    pescoco.rotation.x = -0.5 + (p.pesc || 0); cabeca.rotation.set(0.5 + (p.cab || 0), p.cabY || 0, p.cabZ || 0);
    const ab = p.boca || 0; queixo.rotation.x = ab * 0.6; bocaEsc.scale.y = 0.1 + ab * 0.9;
    brows.forEach(g => { g.rotation.z = g.s * (p.bravo ?? 0.5) * -0.75; g.position.y = 0.11 - (p.bravo ?? 0.5) * 0.012; });
    olhos.forEach(o => o.scale.y = 1 - (p.olho || 0) * 0.9);
    pernas.forEach((g, i) => g.rotation.x = (p.passo || 0) * (i % 2 ? 1 : -1) * (i < 2 ? 1 : -1) * 0.4);
  };
  b.pose({}); return b;
}

/* toupeira (bicho) que mora na toca do corte */
export function toupeira() {
  const root = new THREE.Group(); const c = sph(0.16, C.toupeira, { parent: root }); c.scale.set(1, 0.88, 1.15);
  const f = sph(0.07, C.toupeiraRosa, { parent: root, pos: [0, -0.02, 0.17], scl: [1, 0.8, 1.2] }); sph(0.03, '#d86b78', { parent: root, pos: [0, 0.0, 0.25], out: false });
  for (const s of [-1, 1]) { sph(0.018, '#141018', { parent: root, pos: [s * 0.06, 0.06, 0.135], out: false }); sph(0.055, C.toupeiraRosa, { parent: root, pos: [s * 0.13, -0.08, 0.12], scl: [1.2, 0.5, 1] }); }
  return { root };
}

/* luz do dia: hora 'manha' | 'meiodia' (as outras horas entram com o resto do filme) */
export function luzes(scene) {
  const sol = new THREE.DirectionalLight('#fff0d8', 2.4); sol.position.set(7, 12, 9); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 }); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03; sol.shadow.radius = 4;
  scene.add(sol); scene.add(sol.target);
  const hemi = new THREE.HemisphereLight('#d7ecff', '#c9955c', 1.35); scene.add(hemi);
  const ceu = ctex(8, 512, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6fb6e6'); g.addColorStop(0.55, C.ceu); g.addColorStop(1, C.ceuBaixo); x.fillStyle = g; x.fillRect(0, 0, W, H); });
  scene.background = ceu;
  const L = { sol, hemi };
  L.hora = (h) => {
    if (h === 'meiodia') { sol.color.set('#fffaf0'); sol.intensity = 2.7; sol.position.set(3, 16, 5); hemi.intensity = 1.5; }
    else { sol.color.set('#fff0d8'); sol.intensity = 2.4; sol.position.set(7, 12, 9); hemi.intensity = 1.35; }
  };
  return L;
}
