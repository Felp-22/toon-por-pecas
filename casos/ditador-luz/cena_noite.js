/* Noite: carro no pátio (P21), foto recortada (P22), quarto (P28–P31, P33, P35, P36) e escada (P32).
   Câmeras com o avanço medido no original (camMedida via plano()); P21 e P33 com movimento próprio medido. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { recorte, desenharPessoa, figurante } from './recortes.js';
import { plano, suave, acumulado, lente } from './luz.js';
import * as E from './elenco.js';
import { patio } from './cena_patio.js';

const caixaEm = (scene) => (w, h, d, mat, x, y, z, pai = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; pai.add(m); return m; };
const emissor = (cor, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(k) });
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const lerp = (a, b, u) => a + (b - a) * u;

/* ================= P21: carro preto no pátio ================= */
let PT = null;
const P0 = new THREE.Vector3(0.5, 1.55, 19.5), ARCO = new THREE.Vector3(-2.7, 1.4, -1.6), GRUPO = new THREE.Vector3(-1.59, 0, 13.88);
const A_SAI = new THREE.Vector3(-1.74, 0, 0.15), PARA = new THREE.Vector3(-2.75, 0, 12.7);
function montarPatioNoite() {
  if (PT) return PT;
  const m = patio.montar();
  const { scene, carro } = m;
  scene.attach(carro);
  /* faróis acesos */
  const farois = [];
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), emissor('#fff1c8', 9)); b.position.set(s * 0.48, 0.82, 1.36); carro.add(b);
    const f = new THREE.SpotLight('#fff0c8', 40, 30, 0.4, 0.6, 1.4); f.position.set(s * 0.48, 0.82, 1.4); const alvo = new THREE.Object3D(); alvo.position.set(s * 0.6, 0.2, 9); carro.add(f, alvo); f.target = alvo; farois.push(f); }
  farois[0].castShadow = true; farois[0].shadow.mapSize.set(1024, 1024); farois[0].shadow.bias = -0.002;
  /* o diretor levado pelos dois agentes */
  const grupo = new THREE.Group(); grupo.position.copy(GRUPO); grupo.rotation.y = 0.35; scene.add(grupo);
  const agA = recorte(E.AGENTE_A, { altura: 1.84, res: 1.4 }); agA.mesh.position.set(-0.48, 0, 0.12); grupo.add(agA.mesh);
  const dir = recorte(E.DIRETOR, { altura: 1.76, res: 1.4 }); dir.mesh.position.set(0.05, 0, -0.05); grupo.add(dir.mesh);
  const agB = recorte(E.AGENTE_B, { altura: 1.86, res: 1.2 }); agB.mesh.position.set(0.55, 0, -0.18); grupo.add(agB.mesh);
  agA.redesenhar({ braco: [0.12, 0.05, -0.5, -0.9], frente: true }); agB.redesenhar({ braco: [-0.5, -0.9, 0.12, 0.05] });
  dir.redesenhar({ braco: [0.3, 0.1, 0.3, 0.1], olhar: -0.3 });
  /* luz fraca de uma porta aberta perto do grupo */
  const porta = new THREE.SpotLight('#ffc98a', 22, 12, 0.6, 0.8, 1.5); porta.position.set(1.5, 3.2, 15.5); porta.target.position.copy(GRUPO).add(new THREE.Vector3(0, 1.2, 0)); porta.castShadow = true; porta.shadow.mapSize.set(1024, 1024); porta.shadow.bias = -0.002; scene.add(porta, porta.target);
  PT = { scene, carro, grupo, agA, dir, agB, visual: { exposicao: 1.45, ao: m.ao, aoRaio: m.aoRaio, bloom: m.bloom, vinheta: m.vinheta } };
  return PT;
}
const patioPlanos = [
  plano(21, montarPatioNoite, { mm: 35, longe: 300 }, (PT, t, tl) => {
    const u = suave((tl - 0.15) / 1.6), pos = A_SAI.clone().lerp(PARA, u);
    PT.carro.position.copy(pos); PT.carro.rotation.y = Math.atan2(PARA.x - A_SAI.x, PARA.z - A_SAI.z);
    PT.grupo.position.y = Math.abs(Math.sin(t * 6)) * 0.015;
  }, { mover(c, tl, t, M) {
    /* medido: parado no início, avanço rápido no meio (+62,5%), giro para a esquerda (+387 px) até o grupo */
    const u = Math.min(1, tl / (M.fim - M.ini)), wz = acumulado(M.zoom_ter, u), wp = acumulado(M.dx_ter, u);
    const s = Math.exp(Math.log(1 + M.zoom / 100) * wz * 1.29 /* calibrado: x1 deu +36,4%, x1,565 deu +94,6%, x1,141 deu +47,7%; alvo +62,5% */), alvoG = GRUPO.clone().add(new THREE.Vector3(0, 1.45, 0));
    c.fov = lente(35); c.position.copy(P0).lerp(alvoG, 1 - 1 / s);
    c.lookAt(ARCO.clone().lerp(alvoG, 0.40).lerp(alvoG, wp)); /* calibrado: o giro inteiro saiu +587 px, depois +434 px, contra +387 px */
  } }),
];

/* ================= P22: foto de grupo com o rosto do diretor recortado ================= */
let FT = null;
const CORTE = 36.9;
function desenharFoto(c, W, H, cortado) {
  c.fillStyle = '#f1ede2'; c.fillRect(0, 0, W, H);
  /* borda serrilhada */
  c.fillStyle = '#d9d4c6'; for (let x = 0; x < W; x += 16) { c.beginPath(); c.arc(x + 8, 0, 6, 0, Math.PI); c.fill(); c.beginPath(); c.arc(x + 8, H, 6, Math.PI, 0); c.fill(); }
  const fx = 40, fy = 40, fw = W - 80, fh = H - 80;
  const off = tela(fw, fh), o = off.getContext('2d');
  const g = o.createLinearGradient(0, 0, 0, fh); g.addColorStop(0, '#8c8c8c'); g.addColorStop(1, '#5a5a5a'); o.fillStyle = g; o.fillRect(0, 0, fw, fh);
  for (let i = 0; i < 8; i++) { o.fillStyle = '#9a9a9a'; o.fillRect(30 + i * fw / 8, 20, fw / 8 - 50, fh * 0.35); }
  const filas = [
    [figurante(901), figurante(902), E.OFICIAIS[2], figurante(903), figurante(904), figurante(905)],
    [E.OFICIAIS[0], figurante(906), E.OFICIAIS[1], figurante(907), E.OFICIAIS[3]],
    [figurante(908), E.OPERARIO, E.DIRETOR, figurante(909), figurante(910)],
  ];
  let alvo = null;
  filas.forEach((fila, k) => { const esc = 0.36 + k * 0.05, y0 = fh * (0.08 + k * 0.2), passo = fw / fila.length;
    fila.forEach((p, i) => { o.save(); o.translate(passo * (i + 0.5) - 250 * esc, y0); o.scale(esc, esc); desenharPessoa(o, { ...p, humor: 'neutra' }, { braco: [0.1, 0.05, 0.1, 0.05] }); o.restore();
      if (p === E.DIRETOR) alvo = [fx + passo * (i + 0.5), fy + y0 + 175 * esc, 118 * esc, 128 * esc]; }); });
  c.save(); c.filter = 'grayscale(1) contrast(1.15) brightness(0.95)'; c.drawImage(off, fx, fy); c.restore();
  c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.strokeRect(fx, fy, fw, fh);
  if (cortado && alvo) { const [x, y, rx, ry] = alvo; c.fillStyle = '#1c120a'; c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, j = 1 + (i % 2 ? 0.06 : -0.04); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * j, y + Math.sin(a) * ry * j); } c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2; c.stroke(); }
}
function montarFoto() {
  if (FT) return FT;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#080504');
  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), T.material(T.repetir(T.madeira(61, [64, 36, 20]), 2, 2), { roughness: 0.6 }));
  mesa.rotation.x = -Math.PI / 2; mesa.receiveShadow = true; scene.add(mesa);
  const W = 1200, H = 860, cv = tela(W, H), cx = cv.getContext('2d'); desenharFoto(cx, W, H, false);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  const foto = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62 * H / W), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.45 }));
  foto.rotation.x = -Math.PI / 2; foto.rotation.z = 0.06; foto.position.set(0, 0.004, -0.04); foto.receiveShadow = true; scene.add(foto);
  /* tesoura de metal */
  const tes = new THREE.Group(); const aco = new THREE.MeshStandardMaterial({ color: '#b8bcc4', roughness: 0.2, metalness: 0.95 }); const cabo = new THREE.MeshStandardMaterial({ color: '#1a1a1e', roughness: 0.4 });
  for (const s of [-1, 1]) { const lam = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.004, 0.17), aco); lam.position.set(0, 0.006, -0.085); lam.rotation.y = s * 0.12; lam.castShadow = true; const piv = new THREE.Group(); piv.rotation.y = s * 0.12; piv.add(lam); tes.add(piv);
    const anel = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 8, 20), cabo); anel.rotation.x = Math.PI / 2; anel.position.set(s * 0.03, 0.007, 0.05); anel.castShadow = true; tes.add(anel); }
  tes.rotation.y = 2.4; scene.add(tes);
  const lamp = new THREE.SpotLight('#ffd9a8', 14, 6, 0.6, 0.7, 1.5); lamp.position.set(-0.6, 1.6, -0.5); lamp.target.position.set(0, 0, 0); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.0005; scene.add(lamp, lamp.target);
  scene.add(new THREE.HemisphereLight('#5a5048', '#1a100a', 0.5));
  FT = { scene, cx, W, H, tx, tes, cortado: false, visual: { ao: 0.5, aoRaio: 0.08, bloom: { forca: 0.4, raio: 0.5, limiar: 1.2 }, vinheta: 0.7 } };
  return FT;
}
const fotoPlanos = [
  plano(22, montarFoto, { pos: [0, 0.98, 0.32], alvo: [0, 0, -0.02], mm: 30 }, (F, t) => {
    const c = t >= CORTE; if (c !== F.cortado) { F.cortado = c; desenharFoto(F.cx, F.W, F.H, c); F.tx.needsUpdate = true; }
    const v = suave((t - (CORTE - 0.35)) / 0.35); F.tes.position.set(lerp(0.55, 0.17, v), 0, lerp(0.6, 0.3, v));
  }),
];

/* ================= QUARTO ================= */
let Q = null;
function montarQuarto() {
  if (Q) return Q;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#020203');
  const caixa = caixaEm(scene), TETO = 3.0, X = 1.8, Z = 2.0;
  const baixo = T.material(T.repetir(T.barraPintada(71, '#5a3c1e', '#3a2410'), 2, 0.6), { roughness: 0.7 });
  const alto = T.material(T.repetir(T.rebocoClaro(73, '#8e8a84'), 2, 1));
  const painel = (w, x, z, ry, buracos = []) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    /* parede em faixas verticais para deixar vãos (porta, janela) */
    const cortes = [-w / 2, ...buracos.flatMap(b => [b.x - b.w / 2, b.x + b.w / 2]), w / 2];
    for (let i = 0; i < cortes.length - 1; i++) { const a = cortes[i], b = cortes[i + 1], cx = (a + b) / 2, ww = b - a; if (ww <= 0.001) continue;
      if (i % 2 === 0) { caixa(ww, 1.1, 0.1, baixo, cx, 0.55, 0, g); caixa(ww, TETO - 1.1, 0.1, alto, cx, 1.1 + (TETO - 1.1) / 2, 0, g); }
      else { const bb = buracos[(i - 1) / 2];
        if (bb.y0 > 0) { caixa(ww, Math.min(1.1, bb.y0), 0.1, baixo, cx, Math.min(1.1, bb.y0) / 2, 0, g); if (bb.y0 > 1.1) caixa(ww, bb.y0 - 1.1, 0.1, alto, cx, 1.1 + (bb.y0 - 1.1) / 2, 0, g); }
        caixa(ww, TETO - bb.y1, 0.1, alto, cx, bb.y1 + (TETO - bb.y1) / 2, 0, g); } }
    return g; };
  painel(2 * X, 0, -Z, 0, [{ x: 0.9, w: 0.9, y0: 0, y1: 2.12 }]);
  painel(2 * Z, -X, 0, Math.PI / 2, [{ x: 1.0, w: 1.0, y0: 0.9, y1: 2.3 }]);
  painel(2 * Z, X, 0, -Math.PI / 2); painel(2 * X, 0, Z, Math.PI);
  caixa(2 * X, 0.1, 2 * Z, new THREE.MeshStandardMaterial({ color: '#5a564e', roughness: 1 }), 0, TETO, 0);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, 2 * Z), T.material(T.repetir(T.espinhaDePeixe(75, [0.7, 0.42, 0.26]), 3, 3), { roughness: 0.6 }));
  piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; scene.add(piso);
  /* porta branca descascada com fresta embaixo; corredor iluminado atrás */
  const portaMat = T.material(T.repetir(T.rebocoClaro(77, '#d6d2c8'), 0.5, 1), { roughness: 0.6 });
  caixa(0.86, 2.02, 0.05, portaMat, 0.9, 0.1 + 1.01, -Z);
  const corr = new THREE.Mesh(new THREE.PlaneGeometry(4, 2), new THREE.MeshStandardMaterial({ color: '#8a6a4a', roughness: 0.7 })); corr.rotation.x = -Math.PI / 2; corr.position.set(0.9, 0.001, -Z - 1.0); corr.receiveShadow = true; scene.add(corr);
  caixa(4, 3, 0.1, alto, 0.9, 1.5, -Z - 1.6);
  const luzCorr = new THREE.PointLight('#ffc888', 0, 5, 1.6); luzCorr.position.set(0.9, 1.6, -Z - 0.9); luzCorr.castShadow = true; luzCorr.shadow.mapSize.set(512, 512); luzCorr.shadow.bias = -0.003; scene.add(luzCorr);
  /* botas no corredor (P33) */
  const botas = recorte({ desenho: (c, a) => { const f = a.f || 0;
    for (const [dx, k] of [[-60, 0], [80, 0.5]]) { const fase = Math.sin((f + k) * Math.PI * 2), lev = Math.max(0, fase) * 40;
      c.save(); c.translate(250 + dx + fase * 30, 1000 - lev);
      c.fillStyle = '#16181c'; c.fillRect(-36, -420, 72, 330); /* cano da calça */
      c.fillStyle = '#0a0a0c'; c.beginPath(); c.roundRect(-44, -260, 88, 250, 14); c.fill(); /* cano da bota */
      c.beginPath(); c.roundRect(-110, -70, 160, 70, 22); c.fill(); /* pé apontando para a esquerda */
      c.fillStyle = 'rgba(255,220,170,0.25)'; c.fillRect(-40, -250, 10, 220); c.restore(); } } }, { altura: 0.6, res: 0.5, largura: 500 });
  botas.mesh.position.set(1.6, 0, -Z - 0.35); scene.add(botas.mesh);
  /* mala pronta perto da porta */
  const couro = new THREE.MeshStandardMaterial({ color: '#4a2c18', roughness: 0.6 });
  const luzMala = new THREE.PointLight('#c8d4ff', 4, 3, 1.5); luzMala.position.set(-0.2, 1.1, -0.9); scene.add(luzMala); /* luar rebatido na mala (rodada 4: mais forte, a mala tem de aparecer) */
  caixa(0.62, 0.42, 0.2, couro, 0.2, 0.21, -1.82); caixa(0.16, 0.03, 0.04, new THREE.MeshStandardMaterial({ color: '#1a120c' }), 0.2, 0.45, -1.82);
  for (const x of [-0.18, 0.18]) caixa(0.03, 0.43, 0.21, new THREE.MeshStandardMaterial({ color: '#2a1a0e' }), 0.2 + x, 0.21, -1.82);
  /* cama de ferro com colchão, travesseiro e cobertor escuro */
  const ferro = new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.4, metalness: 0.7 });
  const BX = -1.3;
  for (const [z, h] of [[-1.95, 1.15], [0.02, 0.75]]) { caixa(0.92, 0.04, 0.04, ferro, BX, h, z); caixa(0.92, 0.04, 0.04, ferro, BX, 0.45, z); for (let i = 0; i < 9; i++) caixa(0.022, h, 0.022, ferro, BX - 0.44 + i * 0.11, h / 2, z); }
  caixa(0.88, 0.2, 1.95, new THREE.MeshStandardMaterial({ color: '#8a8a86', roughness: 0.9 }), BX, 0.52, -0.97);
  const trav = caixa(0.7, 0.1, 0.32, new THREE.MeshStandardMaterial({ color: '#d8d6ce', roughness: 0.9 }), BX, 0.67, -1.72);
  const voce = recorte(E.VOCE, { altura: 1.66, res: 1.4, sombra: false }); voce.mesh.rotation.x = -Math.PI / 2; voce.mesh.position.set(BX, 0.735, -0.05); scene.add(voce.mesh);
  const coberta = caixa(0.9, 0.06, 0.85, T.material(T.repetir(T.veludo(79, [30, 34, 44], 10), 1, 1)), BX, 0.77, -0.38);
  /* noite de manhã (P35): cadeira caída e papéis */
  const madeira = T.material(T.madeira(81, [70, 44, 26]));
  const cad = new THREE.Group(); const cg = (w, h, d, x, y, z) => caixa(w, h, d, madeira, x, y, z, cad);
  cg(0.42, 0.04, 0.42, 0, 0.46, 0); for (const [x, z] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) cg(0.035, 0.46, 0.035, x, 0.23, z); cg(0.42, 0.45, 0.03, 0, 0.7, 0.2);
  cad.position.set(0.6, 0.22, 0.2); cad.rotation.set(0, 0.6, Math.PI / 2 - 0.05); scene.add(cad);
  const papel = new THREE.MeshStandardMaterial({ color: '#e6e2d8', roughness: 0.8, side: THREE.DoubleSide }); const papeis = new THREE.Group(); const r = T.rng(83);
  for (let i = 0; i < 16; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.29), papel); p.rotation.set(-Math.PI / 2, 0, r() * 6); p.position.set(-0.6 + r() * 2.0, 0.003 + i * 0.0006, -1.2 + r() * 2.6); p.receiveShadow = true; papeis.add(p); }
  scene.add(papeis);
  /* janela à esquerda: caixilho, cortina; lua lá fora; faróis (P31) */
  const jan = new THREE.Group(); jan.position.set(-X + 0.06, 0, -1.0); jan.rotation.y = Math.PI / 2; scene.add(jan);
  const branco = new THREE.MeshStandardMaterial({ color: '#c8c2b4', roughness: 0.7 });
  for (const x of [-0.5, 0, 0.5]) caixa(0.05, 1.4, 0.06, branco, x, 1.6, 0, jan); for (const y of [0.92, 1.6, 2.28]) caixa(1.02, 0.05, 0.06, branco, 0, y, 0, jan);
  const cortina = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1.55, 6, 1), new THREE.MeshStandardMaterial({ color: '#e8e6e0', roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
  { const p = cortina.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 30) * 0.03); cortina.geometry.computeVertexNormals(); }
  cortina.position.set(-0.36, 1.6, 0.1); jan.add(cortina);
  const lua = new THREE.SpotLight('#8aa2d8', 6, 12, 0.5, 0.8, 1.2); lua.position.set(-X - 2.5, 3.2, -1.0); lua.target.position.set(0, 0, -0.6); lua.castShadow = true; lua.shadow.mapSize.set(1024, 1024); lua.shadow.bias = -0.002; scene.add(lua, lua.target);
  const farol = new THREE.SpotLight('#fff2d0', 0, 14, 0.13, 0.5, 1.0); farol.position.set(-X - 3.0, -0.6, -1.0); farol.castShadow = true; farol.shadow.mapSize.set(1024, 1024); farol.shadow.bias = -0.002; scene.add(farol, farol.target);
  const sol = new THREE.DirectionalLight('#fff4e0', 0); sol.position.set(-X - 4, 4, -0.5); sol.target.position.set(0.5, 0, 0); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 15 }); sol.shadow.bias = -0.001; scene.add(sol, sol.target);
  const hemi = new THREE.HemisphereLight('#5a5660', '#1a1410', 0.3); scene.add(hemi);
  const morno = new THREE.PointLight('#d8a070', 1.2, 6, 1.8); morno.position.set(0.8, 2.4, 1.2); scene.add(morno);
  Q = { scene, voce, coberta, trav, cad, papeis, botas, luzCorr, lua, farol, sol, hemi, morno, luzMala, visual: { exposicao: 1.5, ao: 0.75, aoRaio: 0.35, bloom: { forca: 0.6, raio: 0.5, limiar: 1.1 }, vinheta: 0.65 } };
  return Q;
}
function quarto(Q, t, modo, tl = 0) {
  const manha = modo === 'manha';
  Q.voce.mesh.visible = !manha; Q.coberta.visible = false; /* rodada 4: "dorme vestido": deitado por cima da cama, de jaqueta e botinas, sem coberta */ Q.cad.visible = manha; Q.papeis.visible = manha;
  Q.lua.intensity = manha ? 0 : 30; Q.sol.intensity = manha ? 14 : 0; Q.hemi.intensity = manha ? 2.2 : 0.9; Q.morno.intensity = manha ? 20 : 9; Q.morno.color.set(manha ? '#e8eef8' : '#d8a070');
  Q.luzCorr.intensity = modo === 'fresta' ? 4 : 0; Q.botas.mesh.visible = modo === 'fresta';
  Q.farol.intensity = 0;
  if (!manha) { const q = Math.floor(t * 12); if (Q._q !== q) { Q._q = q; Q.voce.redesenhar({ piscar: modo === 'dorme' ? 1 : (t % 4.2) > 4.05 ? 1 : 0, olhar: modo === 'cama' ? -0.2 : 0, braco: [0.15, 0.05, 0.15, 0.05] }); } }
}
const qz = () => montarQuarto();
const CAMA = { pos: [0.45, 2.4, 0.95], alvo: [-1.3, 0.5, -1.05], mm: 26 };
const quartoPlanos = [
  plano(28, qz, CAMA, (Q, t) => quarto(Q, t, 'dorme')),
  /* P29: porta branca e a mala */
  plano(29, qz, { pos: [-0.9, 1.35, 1.1], alvo: [0.75, 0.95, -2], mm: 26 }, (Q, t) => quarto(Q, t, 'cama')),
  plano(30, qz, CAMA, (Q, t) => quarto(Q, t, 'cama')),
  /* P31: faróis varrem o teto, vindos da janela */
  plano(31, qz, { pos: [0.7, 1.0, 1.3], alvo: [-0.5, 3.0, -0.5], mm: 22 }, (Q, t, tl) => {
    quarto(Q, t, 'cama'); const u = suave((tl - 0.1) / 1.25);
    Q.farol.intensity = 260 * Math.min(1, tl / 0.2) * (1 - suave((tl - 1.2) / 0.2)); Q.farol.target.position.set(lerp(-1.4, 1.8, u), 3.0, lerp(1.6, -1.8, u)); }),
  /* P33: escuro, fresta de luz embaixo da porta e as botas passando para a esquerda (~218 px/s medido) */
  plano(33, qz, { pos: [0.9, 0.11, -1.5], alvo: [0.9, 0.12, -2.4], mm: 40 }, (Q, t, tl) => {
    quarto(Q, t, 'fresta'); Q.hemi.intensity = 0.5; Q.lua.intensity = 6; Q.morno.intensity = 2; /* rodada 4: porta e botas legíveis */
    /* 218 px/s na escala 1080: largura visível na distância das botas (0,85 m) = 0,85·20,25/40 m */
    const v = 218 / 1080 * (0.85 * 20.25 / 40); Q.botas.mesh.position.x = 1.05 - v * tl;
    const q = Math.floor(t * 15); if (Q._qb !== q) { Q._qb = q; Q.botas.redesenhar({ f: t * 0.9 }); } }),
  /* P35: de manhã, o quarto do vizinho vazio */
  plano(35, qz, { pos: [1.5, 1.75, 1.75], alvo: [-0.9, 0.45, -0.8], mm: 22 }, (Q, t) => quarto(Q, t, 'manha')),
  plano(36, qz, CAMA, (Q, t) => quarto(Q, t, 'cama')),
];

/* ================= P32: escada, agentes subindo de costas ================= */
let ES = null;
function montarEscada() {
  if (ES) return ES;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#030303'); scene.fog = new THREE.FogExp2('#0a0806', 0.06);
  const caixa = caixaEm(scene), N = 16, RISE = 0.18, RUN = 0.3, LARG = 1.3;
  const degrau = T.material(T.repetir(T.madeira(91, [60, 40, 26]), 1, 0.3), { roughness: 0.7 });
  for (let i = 0; i < N; i++) caixa(LARG, RISE, RUN + 0.02, degrau, 0, RISE * (i + 0.5), 0.6 - RUN * i);
  caixa(LARG, 0.2, 3, degrau, 0, RISE * N - 0.1, 0.6 - RUN * N - 1.3);
  const parede = T.material(T.repetir(T.rebocoPredio({ base: '#6a5034', seed: 93, lascas: 60 }), 3, 2));
  caixa(0.1, 9, 10, parede, LARG / 2 + 0.05, 3.5, -2); caixa(0.1, 9, 10, parede, -LARG / 2 - 1.2, 3.5, -2); caixa(4, 9, 0.1, parede, 0, 3.5, -6.6);
  /* corrimão de ferro à esquerda */
  const ferro = new THREE.MeshStandardMaterial({ color: '#16161a', roughness: 0.4, metalness: 0.7 });
  const ang = Math.atan2(RISE, RUN), comp = Math.hypot(RISE, RUN) * N;
  const corr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, comp), ferro); corr.position.set(-LARG / 2 + 0.05, RISE * N / 2 + 0.95, 0.6 - RUN * N / 2); corr.rotation.x = ang; scene.add(corr);
  for (let i = 0; i < N; i += 1) caixa(0.02, 0.95, 0.02, ferro, -LARG / 2 + 0.05, RISE * (i + 1) + 0.47, 0.6 - RUN * i);
  /* lâmpadas de parede quentes */
  for (const [y, z] of [[2.4, -0.5], [4.4, -4.5]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), emissor('#ffd8a0', 7)); b.position.set(LARG / 2 - 0.05, y, z); scene.add(b);
    const l = new THREE.PointLight('#ffc888', 6, 7, 1.6); l.position.set(LARG / 2 - 0.25, y, z); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.003; scene.add(l); }
  scene.add(new THREE.HemisphereLight('#6a5a48', '#100a06', 1.6)); const enche = new THREE.PointLight('#ffc888', 4, 6, 1.6); enche.position.set(0.3, 2.6, 1.6); scene.add(enche);
  const ag = [[E.AGENTE_A, 0.12, 0], [E.AGENTE_B, -0.22, 0.9]].map(([o, x, atraso]) => { const p = recorte({ ...o, costas: true }, { altura: 1.84, res: 1.2 }); p.mesh.position.x = x; scene.add(p.mesh); return { p, x, atraso }; });
  ES = { scene, ag, RISE, RUN, visual: { exposicao: 1.6, ao: 0.7, aoRaio: 0.35, bloom: { forca: 0.6, raio: 0.5, limiar: 1.1 }, vinheta: 0.65 } };
  return ES;
}
const escadaPlanos = [
  plano(32, montarEscada, { pos: [0.1, 1.75, 2.6], alvo: [0, 2.0, -2.5], mm: 26 }, (S, t, tl) => {
    for (const a of S.ag) { const zf = -0.9 - tl * 0.95 + a.atraso * 0.75; /* rodada 4: começam mais acima para as botas aparecerem nos degraus */ /* ~0,95 m/s na horizontal */
      const i = Math.max(0, (0.6 - zf) / S.RUN); a.p.mesh.position.set(a.x, (Math.max(0, Math.floor(i + 0.5)) + 1) * S.RISE /* rodada 4: pisa no topo do degrau (antes afundava um degrau e escondia as botas) */ + Math.abs(Math.sin(tl * 6.5 + a.atraso)) * 0.03, zf); }
  }),
];

export const planos = [...patioPlanos, ...fotoPlanos, ...quartoPlanos, ...escadaPlanos];
