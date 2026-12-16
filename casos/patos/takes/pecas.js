/* Papel Elementos: o mundo do caso patos, em metros, como uma maquete em corte de verdade.
   A frente do terreno é cortada no plano z = 0 (sem plano de recorte): o lago é uma meia-tigela que encosta no corte,
   e o corte mostra a terra (pedrinhas e minhocas), a lona e a água. Regras contra o "pisca": nenhuma superfície
   coplanar com outra (separação de 1 cm ou mais, polygonOffset nas camadas finas), e a geometria da água é refeita
   por nível, guardada em cache. O biofiltro é uma CAIXA DE PEDRAS DE VERDADE: paredes de pedras soltas empilhadas,
   cheia de pedrinhas, com plantas que nascem entre elas. */
import { THREE, T, B, box, cyl, sph, cone, grp, ctex, speckle, rnd, setSeed, Tube, clamp, OUTLINE } from '../../../nucleo/core.js';
import { PALETA as P } from '../estilo.js';
import { fazendeiro, pato, patinho, peixe, raposa } from './personagens.js';

export const R = 2.4, D = 0.9, ESP = 0.05;
export const yTigela = (r, d = D, rr = R) => (r >= rr ? 0 : -d * Math.sqrt(1 - (r / rr) ** 2));
export const raioNivel = (L) => (L <= -D ? 0 : R * Math.sqrt(1 - (L / D) ** 2));
export const CASA = { x: 4.9, z: -3.3, x0: 3.6, x1: 6.2, z0: -4.4, z1: -2.2 };
export const MESA = [5.55, -3.65], NINHO = [4.15, -3.7], TANQUE = [6.75, -2.35], BACIA = [5.0, -0.95];
export const FILTRO = { x: -3.6, z: -0.62, w: 1.3, d: 1.0 }, BOMBA = [0.0, -0.55], SACO = [0.6, -3.35], MONTE = [0.6, -2.98];
export const MILHO = [-6.3, -2.9], CERCA_X = 8.5, CERCA_Z = -9;

const off = (m, f = -2) => { m.material = m.material.clone(); m.material.polygonOffset = true; m.material.polygonOffsetFactor = f; m.material.polygonOffsetUnits = f; return m; };
function meiaTigela(rr, dd, mat, n = 26) {
  const pts = []; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(1e-3, rr * Math.sin(a)), -dd * Math.cos(a))); }
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 56, Math.PI / 2, Math.PI), mat); m.receiveShadow = true; return m;
}
/* contorno do corte da terra com o entalhe da tigela */
function formaCorte(rr, dd, X = 24, Y = 9) {
  const s = new THREE.Shape(); s.moveTo(-X, 0); s.lineTo(-rr, 0);
  for (let i = 1; i < 48; i++) { const a = Math.PI - (i / 48) * Math.PI; s.lineTo(rr * Math.cos(a), -dd * Math.sin(a)); }
  s.lineTo(rr, 0); s.lineTo(X, 0); s.lineTo(X, -Y); s.lineTo(-X, -Y); s.closePath(); return new THREE.ShapeGeometry(s);
}
function faixaCorte(r0, d0, r1, d1) { /* faixa entre duas meias-elipses (lona ou terra do buraco no corte) */
  const s = new THREE.Shape(); s.moveTo(-r1, 0);
  for (let i = 1; i <= 48; i++) { const a = Math.PI - (i / 48) * Math.PI; s.lineTo(r1 * Math.cos(a), -d1 * Math.sin(a)); }
  s.lineTo(r0, 0); for (let i = 1; i <= 48; i++) { const a = (i / 48) * Math.PI; s.lineTo(r0 * Math.cos(a), -d0 * Math.sin(a)); }
  s.closePath(); return new THREE.ShapeGeometry(s);
}
function formaAgua(L) { /* área da água no corte, abaixo do nível L */
  const aL = Math.asin(clamp(-L / D, 0, 1)); const s = new THREE.Shape();
  s.moveTo(R * Math.cos(Math.PI - aL), L);
  for (let i = 1; i <= 40; i++) { const a = (Math.PI - aL) - (i / 40) * (Math.PI - 2 * aL); s.lineTo(R * Math.cos(a), -D * Math.sin(a)); }
  s.closePath(); return new THREE.ShapeGeometry(s);
}
function chaoTopo(rr, X = 24, Z = 44) {
  const s = new THREE.Shape(); s.moveTo(-X, 0); s.lineTo(-rr, 0);
  for (let i = 1; i < 48; i++) { const b = Math.PI - (i / 48) * Math.PI; s.lineTo(rr * Math.cos(b), rr * Math.sin(b)); }
  s.lineTo(rr, 0); s.lineTo(X, 0); s.lineTo(X, Z); s.lineTo(-X, Z); s.closePath();
  const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g;
}

export function montarMundo(renderer) {
  setSeed(11); renderer.localClippingEnabled = true;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(P.ceu);
  const hemi = new THREE.HemisphereLight('#ffffff', '#c9b28e', 1.6); scene.add(hemi);
  const sol = new THREE.DirectionalLight('#fff6e6', 2.0); sol.position.set(10, 22, 14); sol.target.position.set(0, 0, -3); sol.castShadow = true;
  sol.shadow.mapSize.set(4096, 4096); Object.assign(sol.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 70 }); sol.shadow.bias = -0.0005; scene.add(sol, sol.target);
  const lampada = new THREE.PointLight('#ffd08a', 0, 6, 1.5); lampada.position.set(CASA.x, 1.85, CASA.z); scene.add(lampada);
  const M = { scene, hemi, luz: sol, lampada };

  /* ---------- chão: topo de grama e corte de terra ---------- */
  const texGrama = ctex(512, 512, (x, w, h) => { x.fillStyle = P.grama; x.fillRect(0, 0, w, h); x.strokeStyle = P.gramaRisco; x.lineWidth = 3; x.lineCap = 'round';
    for (let i = 0; i < 140; i++) { const a = rnd() * w, b = rnd() * h; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 4, b - 12); x.moveTo(a + 7, b); x.lineTo(a + 9, b - 10); x.stroke(); }
    x.fillStyle = P.gramaEsc; for (let i = 0; i < 60; i++) { x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 10, 3 + rnd() * 4, 0, 0, 7); x.fill(); } }, { rep: [0.33, 0.33] });
  const topo = new THREE.Mesh(chaoTopo(R + ESP), T('#ffffff', { map: texGrama })); topo.receiveShadow = true; scene.add(topo);
  const texTerra = ctex(1024, 1024, (x, w, h) => {
    x.fillStyle = P.terra; x.fillRect(0, 0, w, h); speckle(P.terra, [P.terraPinta, P.terraEsc], 1400, 1024, 4)(x, w, h);
    for (let i = 0; i < 46; i++) { const a = rnd() * w, b = rnd() * h, r = 9 + rnd() * 16; x.fillStyle = [P.pedrinha, '#b0aea8', '#8a8986'][i % 3]; x.strokeStyle = '#3a2a1c'; x.lineWidth = 3;
      x.beginPath(); x.ellipse(a, b, r, r * (0.6 + rnd() * 0.3), rnd() * 3, 0, 7); x.fill(); x.stroke(); }
    for (let i = 0; i < 7; i++) { let a = rnd() * w, b = rnd() * h; const ang = rnd() * 6; x.lineCap = 'round';
      const pts = []; for (let k = 0; k < 6; k++) pts.push([a + Math.cos(ang) * k * 14, b + Math.sin(ang) * k * 14 + Math.sin(k * 1.6) * 9]);
      for (const [lw, c] of [[17, '#3a2a1c'], [11, P.minhoca]]) { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); pts.forEach((p, k) => k ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); } }
  }, { rep: [0.25, 0.25] });
  const mCorte = T('#ffffff', { map: texTerra, side: THREE.DoubleSide });
  const corte = new THREE.Mesh(formaCorte(R + ESP, D + ESP), mCorte); scene.add(corte);
  const faixa = new THREE.Mesh(faixaCorte(R, D, R + ESP, D + ESP), T(P.buracoTerra, { noCache: true, side: THREE.DoubleSide })); faixa.position.z = 0.0; scene.add(faixa);
  const cacheCorte = new Map();
  M.profundidade = (k) => { const q = Math.round(k * 100) / 100; if (!cacheCorte.has(q)) cacheCorte.set(q, [formaCorte(R + ESP, (D + ESP) * q), faixaCorte(R, D * q, R + ESP, (D + ESP) * q)]);
    const [a, b] = cacheCorte.get(q); corte.geometry = a; faixa.geometry = b; buraco.scale.y = q; rachado.scale.y = q; };
  for (const s of [-1, 1]) { const w = 24 - (R + ESP); const g = off(plane(w, 0.14, P.gramaEsc)); g.position.set(s * ((R + ESP) + w / 2), -0.07, 0.004); scene.add(g);
    const l = box(w, 0.014, 0.014, '#1a1a1f', { r: 0, out: false, cast: false }); l.position.set(s * ((R + ESP) + w / 2), 0, 0.008); scene.add(l); }
  function plane(w, h, c) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), T(c, { noCache: true })); return m; }
  /* buraco (terra) e rachaduras */
  const buraco = meiaTigela(R + ESP, D + ESP, T(P.buracoTerra, { side: THREE.DoubleSide, noCache: true })); scene.add(buraco);
  const texRacha = ctex(512, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = P.rachado; x.lineWidth = 4; x.lineCap = 'round';
    for (let i = 0; i < 40; i++) { let a = rnd() * w, b = 30 + rnd() * (h - 60); x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 4; k++) { a += (rnd() - 0.5) * 50; b += (rnd() - 0.5) * 40; x.lineTo(a, b); } x.stroke(); } });
  const rachado = meiaTigela(R + 0.03, D + 0.03, new THREE.MeshToonMaterial({ map: texRacha, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); scene.add(rachado);
  M.rachado = rachado; M.buraco = buraco; M.faixa = faixa;
  const monteTerra = sph(0.5, P.terraEsc, { pos: [4.0, 0, -1.55], scl: [1, 0.5, 0.8], theta: Math.PI / 2 }); scene.add(monteTerra); M.monteTerra = monteTerra;
  /* gotas que a terra bebe */
  M.gotas = []; for (let i = 0; i < 12; i++) { const g = sph(0.045, P.agua, { scl: [0.8, 1.2, 0.4], out: false }); g.position.set(-1.6 + (i % 6) * 0.65 + rnd() * 0.2, -1, 0.03); g.userData.y0 = -0.95 - rnd() * 0.3; g.userData.fase = rnd(); scene.add(g); M.gotas.push(g); }

  /* ---------- lona, borda e pedras da borda ---------- */
  const lona = grp(scene); M.lona = lona;
  lona.add(meiaTigela(R, D, T(P.lona, { side: THREE.DoubleSide })));
  const aba = new THREE.Mesh(new THREE.RingGeometry(R - 0.01, R + 0.32, 56, 1, 0, Math.PI), T(P.lona, { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  aba.rotation.x = -Math.PI / 2; aba.position.y = 0.012; aba.receiveShadow = true; lona.add(aba);
  M.pedrasBorda = []; for (let i = 0; i < 17; i++) { const b = (i + 0.5) / 17 * Math.PI; const r = R + 0.2;
    const p = sph(0.13 + rnd() * 0.04, [P.pedra, P.pedraEsc, P.pedraClara][i % 3], { scl: [1.2, 0.6, 1], seg: 10, seg2: 7 }); p.userData.base = [r * Math.cos(b), 0.05, -r * Math.sin(b)]; p.rotation.y = rnd() * 3; scene.add(p); M.pedrasBorda.push(p); }

  /* ---------- água: topo, volume (fundo azul por dentro) e face no corte ---------- */
  const corteN = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const mAguaTopo = T(P.agua, { noCache: true }); const mAguaVol = T(P.aguaFundo, { noCache: true, side: THREE.DoubleSide, clippingPlanes: [corteN] });
  const texGrad = ctex(8, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#9fb3c8'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  texGrad.repeat.set(1, 1 / D); texGrad.offset.set(0, 1);
  const mAguaCorte = new THREE.MeshBasicMaterial({ color: P.aguaCorte, map: texGrad, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
  const aguaTopo = new THREE.Mesh(new THREE.BufferGeometry(), mAguaTopo); aguaTopo.receiveShadow = true;
  const aguaVol = meiaTigela(R - 0.012, D - 0.012, mAguaVol); const aguaCorte = new THREE.Mesh(new THREE.BufferGeometry(), mAguaCorte); aguaCorte.position.z = 0.002; aguaCorte.renderOrder = 5;
  const linhaAgua = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.025), new THREE.MeshBasicMaterial({ color: P.espuma })); linhaAgua.position.z = 0.003; linhaAgua.renderOrder = 6;
  scene.add(aguaTopo, aguaVol, aguaCorte, linhaAgua);
  const cacheAgua = new Map();
  M.nivel = (L, k = 1) => {
    const vis = L > -D * k + 0.02; aguaTopo.visible = aguaVol.visible = aguaCorte.visible = linhaAgua.visible = vis; if (!vis) return;
    const q = Math.round(L * 400) / 400;
    if (!cacheAgua.has(q)) { const g = new THREE.CircleGeometry(raioNivel(q), 64, 0, Math.PI); g.rotateX(-Math.PI / 2); cacheAgua.set(q, [g, formaAgua(q)]); }
    const [a, b] = cacheAgua.get(q); aguaTopo.geometry = a; aguaTopo.position.y = q; aguaCorte.geometry = b; corteN.constant = q;
    linhaAgua.scale.x = raioNivel(q) * 2; linhaAgua.position.y = q - 0.012;
  };
  M.corAgua = (u) => { const c = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), u);
    mAguaTopo.color.copy(c(P.agua, P.aguaVerde)); mAguaVol.color.copy(c(P.aguaFundo, '#4f6a22')); mAguaCorte.color.copy(c(P.aguaCorte, P.aguaVerdeCorte)); };
  M.aguaCorte = aguaCorte;

  /* ---------- rampa ---------- */
  const rampa = grp(scene); const rp = grp(rampa, [2.4, -0.04, -0.9], [0, 0, Math.atan2(0.17, 1.15)]);
  box(1.25, 0.05, 0.5, P.madeira, { parent: rp, r: 0.01 }); for (let i = 0; i < 6; i++) box(0.04, 0.04, 0.5, P.madeiraEsc, { parent: rp, pos: [-0.5 + i * 0.2, 0.04, 0], r: 0.008 });
  M.rampa = rampa;

  /* ---------- biofiltro: caixa de pedras soltas, pedrinhas dentro e plantas ---------- */
  const F = FILTRO; const filtro = grp(scene, [F.x, 0, F.z]); M.filtro = filtro; M.pedrasParede = []; M.pedrinhas = []; M.plantas = [];
  const corP = [P.pedra, P.pedraEsc, P.pedraClara, '#979aa0'];
  for (let camada = 0; camada < 3; camada++) {
    const per = [];
    for (let i = 0; i < 7; i++) per.push([-F.w / 2 + (i + (camada % 2) * 0.5 + 0.25) * F.w / 7.5, F.d / 2, 0]);
    for (let i = 0; i < 7; i++) per.push([-F.w / 2 + (i + (camada % 2) * 0.5 + 0.25) * F.w / 7.5, -F.d / 2, 0]);
    for (let i = 0; i < 5; i++) per.push([-F.w / 2, -F.d / 2 + (i + 0.5 + (camada % 2) * 0.3) * F.d / 5.3, Math.PI / 2]);
    for (let i = 0; i < 5; i++) per.push([F.w / 2, -F.d / 2 + (i + 0.5 + (camada % 2) * 0.3) * F.d / 5.3, Math.PI / 2]);
    for (const [px, pz, ry] of per) { const p = box(0.19 + rnd() * 0.04, 0.12 + rnd() * 0.03, 0.15 + rnd() * 0.03, corP[Math.floor(rnd() * 4)], { parent: filtro, r: 0.045 });
      p.userData.base = [px + (rnd() - 0.5) * 0.02, 0.065 + camada * 0.125, pz + (rnd() - 0.5) * 0.02]; p.rotation.set((rnd() - 0.5) * 0.15, ry + (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.15); M.pedrasParede.push(p); }
  }
  const gPed = [0.035, 0.045, 0.055].map(r => new THREE.SphereGeometry(r, 9, 6));
  for (let i = 0; i < 190; i++) { const c = [P.pedraClara, P.pedra, '#c9c3b6', P.pedraEsc][i % 4]; const m = new THREE.Mesh(gPed[i % 3], T(c)); m.castShadow = m.receiveShadow = true;
    const camada = Math.floor(i / 48); m.userData.base = [(rnd() - 0.5) * (F.w - 0.32), 0.05 + camada * 0.075 + rnd() * 0.03, (rnd() - 0.5) * (F.d - 0.3)]; m.scale.set(1, 0.75, 1.1); m.rotation.y = rnd() * 3;
    filtro.add(m); M.pedrinhas.push(m); }
  for (const m of M.pedrinhas) { const ol = new THREE.Mesh(m.geometry, OUT()); m.add(ol); }
  for (let i = 0; i < 9; i++) { const pl = grp(filtro, [(-0.45 + (i % 5) * 0.22) + (rnd() - 0.5) * 0.06, 0.3, (i < 5 ? -0.2 : 0.18) + (rnd() - 0.5) * 0.08]);
    if (i % 3 !== 2) for (let k = 0; k < 5; k++) { const h = 0.45 + rnd() * 0.35; cone(0.022, h, k % 2 ? P.milho : P.milhoEsc, { parent: pl, pos: [(rnd() - 0.5) * 0.06, h / 2, (rnd() - 0.5) * 0.06], rot: [(rnd() - 0.5) * 0.5, 0, (rnd() - 0.5) * 0.5], seg: 6 }); }
    else for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; sph(0.07, P.gramaEsc, { parent: pl, pos: [Math.cos(a) * 0.07, 0.08, Math.sin(a) * 0.07], scl: [1, 0.35, 0.6], rot: [0, -a, 0.4], seg: 10, seg2: 6 }); }
    M.plantas.push(pl); }
  /* calha de pedra do filtro para o lago e cascata */
  const bica = box(0.62, 0.07, 0.2, P.pedraEsc, { pos: [-2.62, 0.3, -0.4], r: 0.02 }); scene.add(bica); M.bica = bica;
  const texFluxo = ctex(64, 256, (x, w, h) => { x.fillStyle = '#9fd3f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#e9f7ff'; for (let i = 0; i < 6; i++) x.fillRect(0, i * 43, w, 12); });
  texFluxo.wrapS = texFluxo.wrapT = THREE.RepeatWrapping;
  const fluxo = (pts, r) => { const tx = texFluxo.clone(); tx.needsUpdate = true; const tb = new Tube(new THREE.MeshToonMaterial({ map: tx, gradientMap: undefined }), 24, 10);
    tb.mesh.castShadow = false; tb.update(pts.map(p => new THREE.Vector3(...p)), (u) => r * (0.8 + 0.4 * u)); scene.add(tb.mesh); tb.tex = tx; return tb; };
  M.cascata = fluxo([[-2.34, 0.33, -0.4], [-2.22, 0.3, -0.4], [-2.14, 0.12, -0.4], [-2.12, -0.12, -0.4]], 0.045);
  M.bolhas = []; for (let i = 0; i < 16; i++) { const b = sph(0.018 + rnd() * 0.015, '#eaf6ff', { out: false, seg: 8, seg2: 6 }); b.userData.p = [-2.0 + rnd() * 0.5, -0.12, -0.2 - rnd() * 0.35, rnd()]; scene.add(b); M.bolhas.push(b); }
  /* bomba e cano até o filtro */
  const bomba = grp(scene); const yb = yTigela(Math.hypot(...BOMBA)); M.bomba = bomba; M.bombaY = yb + 0.1;
  box(0.3, 0.2, 0.22, P.bomba, { parent: bomba, r: 0.04 }); for (let i = 0; i < 4; i++) box(0.02, 0.12, 0.012, P.bombaGrade, { parent: bomba, pos: [-0.09 + i * 0.06, 0, 0.115], r: 0, out: false });
  cyl(0.05, 0.05, 0.08, P.cano, { parent: bomba, pos: [0, 0.13, 0] });
  const ptsCano = [[0, yb + 0.22, -0.55]]; for (const x of [-0.4, -0.9, -1.4, -1.85, -2.2]) ptsCano.push([x, yTigela(Math.hypot(x, 0.85)) + 0.06, -0.85]);
  ptsCano.push([-2.45, 0.08, -0.9], [-2.75, 0.14, -0.92], [-2.98, 0.22, -0.92]);
  M.cano = tuboCrescente(scene, ptsCano, 0.035, P.cano);
  /* cabo do painel até a bomba (aparece na ligação) */
  const ptsCabo = [[3.62, 2.0, -3.0], [3.55, 1.0, -2.6], [3.5, 0.03, -2.3], [3.0, 0.03, -1.9], [2.6, 0.05, -1.7]];
  for (const x of [2.2, 1.7, 1.2, 0.7, 0.25]) ptsCabo.push([x, yTigela(Math.hypot(x, 0.62 + x * 0.35)) + 0.04, -0.62 - x * 0.35]);
  ptsCabo.push([0.05, yb + 0.12, -0.6]);
  M.cabo = tuboCrescente(scene, ptsCabo, 0.016, '#1d1d22');

  /* ---------- casinha em corte ---------- */
  const C = CASA; const casa = grp(scene); M.casa = casa;
  box(C.x1 - C.x0, 0.08, C.z1 - C.z0, P.piso, { parent: casa, pos: [C.x, 0.04, C.z], r: 0.01 });
  for (let i = 0; i < 6; i++) box(0.012, 0.012, C.z1 - C.z0 - 0.04, P.pisoEsc, { parent: casa, pos: [C.x0 + 0.2 + i * 0.44, 0.085, C.z], r: 0, out: false, cast: false });
  const texTabua = ctex(256, 256, (x, w, h) => { x.fillStyle = P.casinha; x.fillRect(0, 0, w, h); x.fillStyle = P.casinhaEsc; for (let i = 0; i < 4; i++) x.fillRect(0, i * 64, w, 5); }, { rep: [1, 2] });
  const mTabua = T('#ffffff', { map: texTabua });
  const fundo = box(C.x1 - C.x0, 2.3, 0.1, P.casinha, { parent: casa, pos: [C.x, 1.15, C.z0 + 0.05], r: 0.01 }); fundo.material = mTabua;
  for (const xs of [C.x0, C.x1 - 0.1]) { const s = new THREE.Shape(); s.moveTo(-C.z0, 0); s.lineTo(-C.z1, 0); s.lineTo(-C.z1, 1.9); s.lineTo(-C.z0, 2.3); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }); g.rotateY(Math.PI / 2); const m = new THREE.Mesh(g, mTabua); m.position.set(xs, 0, 0); m.castShadow = m.receiveShadow = true; m.add(new THREE.Mesh(g, OUT())); casa.add(m); }
  box(0.12, 1.9, 0.12, P.casinhaEsc, { parent: casa, pos: [C.x0 + 0.05, 0.95, C.z1 - 0.04], r: 0.02 }); box(0.12, 1.9, 0.12, P.casinhaEsc, { parent: casa, pos: [C.x1 - 0.05, 0.95, C.z1 - 0.04], r: 0.02 });
  const telhado = grp(casa, [C.x, 2.16, C.z], [Math.atan2(0.4, 2.2), 0, 0]); M.telhado = telhado;
  box(C.x1 - C.x0 + 0.4, 0.08, C.z1 - C.z0 + 0.5, P.casinhaTeto, { parent: telhado, r: 0.02 });
  const painel = grp(telhado, [0, 0.07, -0.05]); M.painel = painel;
  const texPainel = ctex(256, 192, (x, w, h) => { x.fillStyle = P.painel; x.fillRect(0, 0, w, h); x.strokeStyle = P.painelGrade; x.lineWidth = 3; for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(i * w / 6, 0); x.lineTo(i * w / 6, h); x.stroke(); } for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); x.stroke(); } });
  const pm = box(1.5, 0.05, 1.05, P.painelMoldura, { parent: painel, r: 0.01 }); const face = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.97), new THREE.MeshToonMaterial({ map: texPainel })); face.rotation.x = -Math.PI / 2; face.position.y = 0.027; painel.add(face); M.painelFace = face;
  const calha = grp(scene); M.calha = calha; box(C.x1 - C.x0 + 0.4, 0.1, 0.13, P.calha, { parent: calha, pos: [C.x, 1.86, C.z1 + 0.28], r: 0.02 });
  M.aguaCalha = box(C.x1 - C.x0 + 0.3, 0.02, 0.08, P.agua, { parent: calha, pos: [C.x, 1.915, C.z1 + 0.28], r: 0, out: false }); M.aguaCalha.visible = false;
  const desce = new Tube(T(P.calha), 16, 10); desce.update([[6.32, 1.86, -1.92], [6.55, 1.72, -2.05], [6.72, 1.5, -2.25], [6.75, 1.28, -2.35]].map(p => new THREE.Vector3(...p)), () => 0.045); calha.add(desce.mesh);
  /* dentro: ninho, mesa, chocadeira, bateria */
  const ninho = grp(scene, [NINHO[0], 0.08, NINHO[1]]); M.ninho = ninho;
  const texPalha = ctex(128, 128, (x, w, h) => { x.fillStyle = P.palha; x.fillRect(0, 0, w, h); x.strokeStyle = '#b8963e'; x.lineWidth = 2; for (let i = 0; i < 70; i++) { const a = rnd() * w, b = rnd() * h; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 14, b + (rnd() - 0.5) * 10); x.stroke(); } }, { rep: [3, 1] });
  const tor = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.075, 10, 24), T('#ffffff', { map: texPalha })); tor.rotation.x = Math.PI / 2; tor.position.y = 0.05; tor.castShadow = tor.receiveShadow = true; tor.add(new THREE.Mesh(tor.geometry, OUT())); ninho.add(tor);
  cyl(0.2, 0.2, 0.03, P.palha, { parent: ninho, pos: [0, 0.015, 0] });
  const mesa = grp(scene, [MESA[0], 0, MESA[1]]); box(1.0, 0.06, 0.7, P.mesa, { parent: mesa, pos: [0, 0.82, 0], r: 0.015 });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.06, 0.8, 0.06, P.madeiraEsc, { parent: mesa, pos: [a * 0.44, 0.42, b * 0.29], r: 0.01 });
  const choc = grp(scene); M.chocadeira = choc;
  box(0.62, 0.36, 0.44, P.chocadeira, { parent: choc, pos: [0, 0.18, 0], r: 0.05 });
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.2), new THREE.MeshBasicMaterial({ color: P.chocadeiraVidro, transparent: true, opacity: 0.35, depthWrite: false })); vidro.position.set(-0.04, 0.2, 0.225); vidro.renderOrder = 4; choc.add(vidro);
  box(0.44, 0.24, 0.012, '#c47f1e', { parent: choc, pos: [-0.04, 0.2, 0.218], r: 0, out: false });
  M.luzChoc = box(0.38, 0.18, 0.01, '#ffb347', { parent: choc, pos: [-0.04, 0.2, 0.2], r: 0, out: false });
  const texVisor = (txt, cor) => ctex(128, 64, (x, w, h) => { x.fillStyle = P.visor; x.fillRect(0, 0, w, h); x.fillStyle = cor; x.font = '800 30px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 2); });
  M.texVisor = { on: texVisor('37,5°', P.visorTexto), frio: texVisor('29,0°', '#ff6a5a'), off: texVisor('', P.visorTexto) };
  const visor = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.06), new THREE.MeshBasicMaterial({ map: M.texVisor.on })); visor.position.set(0.24, 0.24, 0.226); choc.add(visor); M.visor = visor;
  box(0.14, 0.08, 0.01, '#222', { parent: choc, pos: [0.24, 0.24, 0.219], r: 0, out: false });
  M.ovosChoc = [];
  const bateria = grp(scene); M.bateria = bateria;
  box(0.42, 0.3, 0.26, P.bateria, { parent: bateria, pos: [0, 0.15, 0], r: 0.03 });
  for (const s of [-1, 1]) cyl(0.025, 0.025, 0.04, s < 0 ? '#d23a3a' : '#333', { parent: bateria, pos: [s * 0.12, 0.32, 0] });
  box(0.3, 0.06, 0.01, '#111', { parent: bateria, pos: [0, 0.17, 0.132], r: 0, out: false });
  M.barra = box(0.28, 0.045, 0.012, P.bateriaVerde, { parent: bateria, pos: [0, 0.17, 0.137], r: 0, out: false });
  M.caboBat = tuboCrescente(scene, [[MESA[0] + 0.12, 0.42, MESA[1]], [MESA[0] + 0.35, 0.6, MESA[1] - 0.2], [MESA[0] + 0.3, 0.86, MESA[1] - 0.25], [MESA[0] + 0.25, 1.02, MESA[1] - 0.1]], 0.012, '#d23a3a');
  const contr = box(0.26, 0.2, 0.06, P.controlador, { pos: [5.0, 1.05, C.z0 + 0.13], r: 0.02 }); scene.add(contr); M.controlador = contr;

  /* ---------- tanque (barril de chuva) e cano até o lago ---------- */
  const tanque = grp(scene, [TANQUE[0], 0, TANQUE[1]]); M.tanque = tanque;
  cyl(0.42, 0.42, 1.2, P.tanque, { parent: tanque, pos: [0, 0.6, 0], seg: 28 }); for (const y of [0.25, 0.95]) cyl(0.43, 0.43, 0.05, P.tanqueEsc, { parent: tanque, pos: [0, y, 0], seg: 28, out: false });
  cyl(0.44, 0.44, 0.05, P.tanqueEsc, { parent: tanque, pos: [0, 1.21, 0], seg: 28 });
  box(0.1, 0.9, 0.02, '#1c3f66', { parent: tanque, pos: [0, 0.6, 0.415], r: 0, out: false });
  M.nivelTanque = box(0.07, 0.88, 0.02, '#8fd0ff', { parent: tanque, pos: [0, 0.16, 0.43], r: 0, out: false }); M.nivelTanque.geometry.translate(0, 0.44, 0);
  M.canoTanque = tuboCrescente(scene, [[6.75, 0.12, -1.9], [6.4, 0.06, -1.72], [4.6, 0.06, -1.72], [3.0, 0.06, -1.72], [2.4, 0.1, -1.6], [2.15, 0.14, -1.45]], 0.04, P.cano);
  M.saidaTanque = fluxo([[2.13, 0.14, -1.44], [2.05, 0.08, -1.4], [1.98, -0.04, -1.36], [1.96, -0.12, -1.35]], 0.03);

  /* ---------- cesto do jantar ---------- */
  const cesto = grp(scene, [3.0, 0, -0.3]); M.cesto = cesto; const texCesto = ctex(128, 64, (x, w, h) => { x.fillStyle = P.cesto; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a5a2a'; x.lineWidth = 4; for (let i = 0; i < 10; i++) { x.beginPath(); x.moveTo(i * 14, 0); x.lineTo(i * 14 + 7, h); x.stroke(); } for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(0, i * 18); x.lineTo(w, i * 18); x.stroke(); } }, { rep: [4, 1] });
  const ces = cyl(0.25, 0.19, 0.22, '#fff', { parent: cesto, pos: [0, 0.11, 0], open: true }); ces.material = new THREE.MeshToonMaterial({ map: texCesto, side: THREE.DoubleSide });
  cyl(0.19, 0.19, 0.02, P.madeiraEsc, { parent: cesto, pos: [0, 0.01, 0] });

  /* ---------- saco de ração e monte de grãos ---------- */
  const saco = grp(scene, [SACO[0], 0, SACO[1]]); M.saco = saco;
  const texSaco = ctex(256, 256, (x, w, h) => { x.fillStyle = P.racao; x.fillRect(0, 0, w, h); x.fillStyle = P.racaoTexto; x.font = '800 54px Poppins'; x.textAlign = 'center'; x.fillText('RAÇÃO', w / 2, 140); x.fillRect(30, 170, w - 60, 10); }, { rep: [2, 1] });
  const sc = box(0.55, 0.75, 0.35, '#fff', { parent: saco, pos: [0, 0.375, 0], r: 0.1 }); sc.material = new THREE.MeshToonMaterial({ map: texSaco });
  M.sacoCorpo = sc;
  M.monte = cone(0.32, 0.22, P.graos, { pos: [MONTE[0], 0.11, MONTE[1]], seg: 18 }); scene.add(M.monte);
  M.graos = []; for (let i = 0; i < 30; i++) { const g = sph(0.018, P.graos, { out: false, seg: 6, seg2: 4 }); const a = rnd() * 6.28, r = 0.3 + rnd() * 0.15; g.position.set(MONTE[0] + Math.cos(a) * r, 0.015, MONTE[1] + Math.sin(a) * r * 0.6); scene.add(g); M.graos.push(g); }

  /* ---------- canteiro de milho ---------- */
  const can = grp(scene, [MILHO[0], 0, MILHO[1]]); M.canteiro = can;
  for (const [w, d, x, z] of [[2.2, 0.08, 0, 0.8], [2.2, 0.08, 0, -0.8], [0.08, 1.6, 1.1, 0], [0.08, 1.6, -1.1, 0]]) box(w, 0.18, d, P.canteiro, { parent: can, pos: [x, 0.09, z], r: 0.02 });
  box(2.12, 0.12, 1.52, P.terraCanteiro, { parent: can, pos: [0, 0.07, 0], r: 0.01 });
  M.milhos = []; for (let i = 0; i < 12; i++) { const pl = grp(can, [-0.8 + (i % 4) * 0.53, 0.13, -0.48 + Math.floor(i / 4) * 0.48]);
    cyl(0.025, 0.03, 1.5, P.milho, { parent: pl, pos: [0, 0.75, 0], seg: 8 });
    for (let k = 0; k < 5; k++) { const a = k * 2.4 + rnd(); const f = grp(pl, [0, 0.35 + k * 0.22, 0], [0, a, 0]); box(0.42, 0.012, 0.07, k % 2 ? P.milhoEsc : P.milho, { parent: f, pos: [0.2, -0.06, 0], rot: [0, 0, -0.45], r: 0.004 }); }
    const esp = grp(pl, [0.05, 0.9, 0], [0, rnd() * 6, -0.4]); sph(0.05, P.espiga, { parent: esp, pos: [0, 0.07, 0], scl: [1, 2.2, 1] }); sph(0.045, P.milhoEsc, { parent: esp, pos: [0.02, 0.04, 0], scl: [1, 2, 1], out: false });
    pl.userData.tempo = rnd() * 0.4; M.milhos.push(pl); }

  /* ---------- bacia de lentilha-d'água ---------- */
  const bacia = grp(scene, [BACIA[0], 0, BACIA[1]]); M.bacia = bacia;
  const lb = new THREE.LatheGeometry([[0.001, 0.02], [0.36, 0.02], [0.45, 0.24], [0.5, 0.26]].map(p => new THREE.Vector2(...p)), 40);
  const bm = new THREE.Mesh(lb, T(P.bacia, { side: THREE.DoubleSide })); bm.castShadow = bm.receiveShadow = true; bacia.add(bm);
  const tor2 = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.022, 8, 40), T(P.baciaEsc)); tor2.rotation.x = Math.PI / 2; tor2.position.y = 0.26; tor2.add(new THREE.Mesh(tor2.geometry, OUT())); bacia.add(tor2);
  M.aguaBacia = new THREE.Mesh(new THREE.CircleGeometry(0.43, 40), T('#8a8a4a', { noCache: true })); M.aguaBacia.rotation.x = -Math.PI / 2; M.aguaBacia.position.y = 0.2; bacia.add(M.aguaBacia);
  const gl = new THREE.CircleGeometry(0.03, 10); gl.rotateX(-Math.PI / 2); M.lentilhas = [];
  for (let i = 0; i < 170; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 0.4; const m = new THREE.Mesh(gl, T(i % 3 ? P.lentilha : '#78bb3a')); m.position.set(Math.cos(a) * r, 0.206 + (i % 4) * 0.0015, Math.sin(a) * r); m.scale.setScalar(0.8 + rnd() * 0.5); bacia.add(m); M.lentilhas.push(m); }

  /* ---------- cerca de tela com saia ---------- */
  M.postes = []; M.telas = [];
  const texTela = ctex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#d7dce2'; x.lineWidth = 3; for (let i = -8; i < 16; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16 + h, h); x.stroke(); x.beginPath(); x.moveTo(i * 16 + h, 0); x.lineTo(i * 16, h); x.stroke(); } }, { rep: [3, 3] });
  const linhaCerca = []; for (let z = -0.25; z > CERCA_Z; z -= 1.45) linhaCerca.push([-CERCA_X, z]);
  for (let x = -CERCA_X; x <= CERCA_X + 0.01; x += 17 / 12) linhaCerca.push([x, CERCA_Z]);
  for (let z = CERCA_Z + 1.45; z <= -0.2; z += 1.45) linhaCerca.push([CERCA_X, z]);
  linhaCerca.forEach(([x, z], i) => { const p = cyl(0.05, 0.05, 1.35, '#7d848c', { pos: [x, 0.675, z], seg: 10 }); scene.add(p); p.userData.i = i; M.postes.push(p);
    if (i > 0) { const [x0, z0] = linhaCerca[i - 1]; const L = Math.hypot(x - x0, z - z0); if (L > 2) return; const tl = new THREE.Mesh(new THREE.PlaneGeometry(L, 1.2), new THREE.MeshToonMaterial({ map: texTela, alphaTest: 0.4, side: THREE.DoubleSide, color: P.tela }));
      tl.position.set((x + x0) / 2, 0.62, (z + z0) / 2); tl.rotation.y = -Math.atan2(z - z0, x - x0); tl.userData.i = i; scene.add(tl); M.telas.push(tl); } });
  const saia = grp(scene, [-CERCA_X, 0, 0.016]); M.saia = saia;
  M.saiaV = box(0.035, 0.32, 0.02, '#c9ced6', { parent: saia, pos: [0, -0.16, 0], r: 0 }); M.saiaV.geometry.translate(0, -0.16, 0); M.saiaV.position.y = 0;
  M.saiaH = box(0.6, 0.035, 0.02, '#c9ced6', { parent: saia, pos: [0, -0.32, 0], r: 0 }); M.saiaH.geometry.translate(-0.3, 0, 0); M.saiaH.position.x = 0;
  /* túnel da raposa no corte */
  M.tunel = []; const ptsT = [[-9.75, -0.02], [-9.62, -0.1], [-9.48, -0.16], [-9.33, -0.2], [-9.18, -0.22], [-9.05, -0.22]];
  const gDisco = new THREE.CircleGeometry(0.1, 20); const mTunel = new THREE.MeshBasicMaterial({ color: '#4a2a14' });
  ptsT.forEach((p, i) => { const d = new THREE.Mesh(gDisco, mTunel); d.position.set(p[0], p[1], 0.012); M.tunel.push(d); scene.add(d); });
  M.buracoRaposa = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), new THREE.MeshBasicMaterial({ color: '#4a2a14' })); M.buracoRaposa.rotation.x = -Math.PI / 2; M.buracoRaposa.position.set(-9.75, 0.008, -0.12); scene.add(M.buracoRaposa);
  M.terraRaposa = []; for (let i = 0; i < 8; i++) { const t = sph(0.04, P.terraEsc, { out: false, seg: 6, seg2: 4 }); scene.add(t); M.terraRaposa.push(t); }

  /* ---------- fundo: cerca de tábuas, árvore, celeiro, silo, morros, nuvens, sol e lua ---------- */
  for (let x = -16; x <= 16; x += 2) { box(0.12, 1.2, 0.12, P.cercaEsc, { pos: [x, 0.6, -11.5], r: 0.02, parent: scene }); }
  for (const y of [0.45, 0.95]) box(32.2, 0.14, 0.06, P.cerca, { pos: [0, y, -11.45], r: 0.02, parent: scene });
  const arv = grp(scene, [-5.5, 0, -13]); cyl(0.28, 0.36, 2.6, P.tronco, { parent: arv, pos: [0, 1.3, 0] });
  for (const [x, y, z, r] of [[0, 3.4, 0, 1.6], [-1.1, 2.8, 0.3, 1.1], [1.1, 2.9, 0.2, 1.15], [0.2, 4.4, -0.2, 1.1]]) sph(r, r > 1.3 ? P.copa : P.copaEsc, { parent: arv, pos: [x, y, z] });
  const cel = grp(scene, [8.5, 0, -16]); const ce = box(4.4, 3.2, 4, P.celeiro, { parent: cel, pos: [0, 1.6, 0], r: 0.05 });
  const tri = new THREE.Shape(); tri.moveTo(-2.4, 0); tri.lineTo(2.4, 0); tri.lineTo(0, 1.7); tri.closePath(); const tg = new THREE.ExtrudeGeometry(tri, { depth: 4.2, bevelEnabled: false }); tg.translate(0, 0, -2.1);
  const tm = new THREE.Mesh(tg, T(P.celeiro)); tm.position.y = 3.2; tm.castShadow = true; tm.add(new THREE.Mesh(tg, OUT())); cel.add(tm);
  box(4.9, 0.14, 0.1, P.celeiroBranco, { parent: cel, pos: [0, 3.25, 2.06], r: 0.02 }); box(1.6, 2.0, 0.06, P.celeiroBranco, { parent: cel, pos: [0, 1.0, 2.02], r: 0.02 });
  box(1.4, 1.8, 0.06, '#9a2a22', { parent: cel, pos: [0, 1.0, 2.05], r: 0.01 });
  for (const s of [-1, 1]) box(0.1, 2.2, 0.06, P.celeiroBranco, { parent: cel, pos: [0, 1.0, 2.08], rot: [0, 0, s * 0.66], r: 0.01 });
  const silo = grp(scene, [11.6, 0, -15.2]); cyl(1.1, 1.1, 5.2, P.silo, { parent: silo, pos: [0, 2.6, 0] }); sph(1.12, P.siloTeto, { parent: silo, pos: [0, 5.2, 0], theta: Math.PI / 2 });
  for (const [x, y, z, r, sx, c] of [[-16, -9, -40, 16, 1.6, P.morro1], [14, -10, -44, 18, 1.5, P.morro2], [0, -15, -62, 24, 2.0, P.morro3], [-30, -12, -58, 22, 1.4, P.morro2], [30, -12, -56, 20, 1.5, P.morro1]])
    sph(r, c, { pos: [x, y, z], scl: [sx, 1, 1], parent: scene, cast: false });
  M.nuvens = []; for (const [x, y, z] of [[-10, 13, -45], [9, 16, -50], [24, 11, -48]]) { const n = grp(scene, [x, y, z]); for (let i = 0; i < 4; i++) sph(1.6 + rnd(), P.nuvem, { parent: n, pos: [i * 1.8 - 2.7, (i % 2) * 0.6, 0], cast: false }); M.nuvens.push(n); }
  M.nuvemChuva = grp(scene, [5.0, 5.0, -3.0]); for (let i = 0; i < 6; i++) sph(0.7 + rnd() * 0.3, '#9aa3ad', { parent: M.nuvemChuva, pos: [i * 0.75 - 1.9, (i % 2) * 0.35, (rnd() - 0.5) * 0.6], cast: false });
  M.sol = new THREE.Mesh(new THREE.SphereGeometry(4, 24, 16), B('#fff3a0')); M.sol.position.set(18, 30, -70); scene.add(M.sol);
  M.lua = new THREE.Mesh(new THREE.SphereGeometry(3, 24, 16), B(P.lua)); M.lua.position.set(-14, 26, -70); scene.add(M.lua);
  /* chuva */
  const gChuva = new THREE.CylinderGeometry(0.008, 0.008, 0.32, 4); const mChuva = new THREE.MeshBasicMaterial({ color: P.chuva });
  M.chuva = new THREE.InstancedMesh(gChuva, mChuva, 500); M.chuva.frustumCulled = false; M.gotasChuva = []; for (let i = 0; i < 500; i++) M.gotasChuva.push([2.8 + rnd() * 5.4, rnd() * 4.6, -5.2 + rnd() * 5.6, rnd()]); scene.add(M.chuva);
  /* fedor, mosquitos e larvas */
  M.mosquitos = []; for (let i = 0; i < 9; i++) { const m = grp(scene); sph(0.014, P.mosquito, { parent: m, out: false, seg: 6, seg2: 4 }); for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.012), new THREE.MeshBasicMaterial({ color: '#dfe6ee', side: THREE.DoubleSide })); a.position.set(s * 0.018, 0.008, 0); m.add(a); } m.userData.f = [rnd() * 6, 0.8 + rnd() * 0.5, rnd() * 6]; M.mosquitos.push(m); }
  M.larvas = []; for (let i = 0; i < 14; i++) { const l = grp(scene); cyl(0.008, 0.005, 0.045, P.larva, { parent: l, out: false, seg: 5 }); l.userData.p = [-1.3 + rnd() * 2.8, -0.15 - rnd() * 0.05, -0.12 - rnd() * 0.5, rnd() * 6]; M.larvas.push(l); }
  M.algas = []; for (let i = 0; i < 18; i++) { const x = -1.9 + rnd() * 3.6, z = -0.08 - rnd() * 0.4; const r = Math.hypot(x, z); const y = yTigela(r, D - 0.02, R - 0.02) + 0.02;
    if (y > -0.2) continue; const a = sph(0.06 + rnd() * 0.05, P.alga, { pos: [x, y, z], scl: [1, 0.55, 0.5], out: false, seg: 8, seg2: 6 }); a.userData.t = rnd(); scene.add(a); M.algas.push(a); }

  /* ---------- personagens ---------- */
  M.faz = fazendeiro(); scene.add(M.faz);
  M.patos = []; for (let i = 0; i < 7; i++) { const p = pato(i === 6); scene.add(p); M.patos.push(p); }
  M.patinhos = []; for (let i = 0; i < 6; i++) { const p = patinho(); scene.add(p); M.patinhos.push(p); }
  M.peixes = []; for (let i = 0; i < 5; i++) { const p = peixe(); scene.add(p); M.peixes.push(p); }
  M.raposa = raposa(); scene.add(M.raposa);
  M.ovos = []; for (let i = 0; i < 6; i++) { const o = sph(0.055, P.ovo, { scl: [1, 1.3, 1], seg: 14, seg2: 10 }); scene.add(o); M.ovos.push(o); }
  M.cascas = []; for (let i = 0; i < 6; i++) { const c = sph(0.056, P.ovo, { theta: Math.PI / 2, rot: [Math.PI, 0, 0], scl: [1, 1.2, 1], seg: 12, seg2: 6 }); scene.add(c); M.cascas.push(c); }
  M.ovosNovos = []; for (let i = 0; i < 5; i++) { const o = sph(0.055, '#f6f0df', { scl: [1, 1.3, 1], seg: 14, seg2: 10 }); const a = i / 5 * 6.28; o.position.set(NINHO[0] + Math.cos(a) * 0.1, 0.17, NINHO[1] + Math.sin(a) * 0.1); scene.add(o); M.ovosNovos.push(o); }
  M.mangueira = new Tube(T('#2f8a3e'), 40, 8); scene.add(M.mangueira.mesh);
  M.jato = fluxo([[0, 0, 0], [0, 0.1, 0.1], [0, 0, 0.2]], 0.03);
  M.terraVoa = []; for (let i = 0; i < 6; i++) { const t = sph(0.06, P.terraEsc, { out: false, seg: 7, seg2: 5 }); scene.add(t); M.terraVoa.push(t); }
  return M;
}

const OUT = () => OUTLINE;
function tuboCrescente(parent, pts, r, cor) {
  const tb = new Tube(T(cor), 48, 10); parent.add(tb.mesh); const curva = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'); let ult = -1;
  return { tb, set(g) { g = clamp(g); if (Math.abs(g - ult) < 1e-4) return; ult = g; tb.mesh.visible = g > 0.01; if (!tb.mesh.visible) return;
    const q = []; for (let i = 0; i <= 12; i++) q.push(curva.getPointAt(g * i / 12)); tb.update(q, () => r); } };
}
