/* Peças do caso menino-errado-po: corredor, fachada com varanda, Timmy e a mulher alta.
   Medidas em metros. Frente dos personagens = +z. Dentro de casa: parede da porta em z = 0, corredor em z > 0. */
import { THREE, T, B, box, cyl, sph, cone, lathe, torus, grp, plane, ctex, Tube, lerp, clamp, addOutline } from '../../nucleo/core.js';
import { C } from './estilo.js';
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- texturas ---------- */
function estrelas(x, w, h) {
  x.fillStyle = C.pijama; x.fillRect(0, 0, w, h);
  const est = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); };
  x.fillStyle = C.estrela; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) est((i + (j % 2) * 0.5) * w / 4 + 16, j * h / 4 + 32, 18);
}
const texPijama = () => ctex(256, 256, estrelas, { rep: [2, 2] });
const texTabuas = (base, esc, n = 10) => ctex(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); x.fillStyle = esc; for (let i = 0; i < n; i++) x.fillRect(0, i * h / n, w, 3); }, { rep: [3, 3] });
const texPiso = () => ctex(256, 256, (x, w, h) => { x.fillStyle = C.piso; x.fillRect(0, 0, w, h); x.fillStyle = C.pisoEsc; for (let i = 0; i < 8; i++) { x.fillRect(i * w / 8, 0, 3, h); x.fillRect(i * w / 8, ((i * 97) % 256), w / 8, 3); } }, { rep: [4, 4] });

/* Painel aceso com sombra: cortina ou vidro fosco. desenhar(sombra) recebe { x, y, s, incl, bob, vis } em fração do painel. */
export function painelAceso(w, h, tipo) {
  const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w); const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  mesh.desenhar = (sb) => {
    const W = c.width, H = c.height;
    if (tipo === 'cortina') {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffc066'); g.addColorStop(0.5, C.cortina); g.addColorStop(1, '#e07f28'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 9; i++) { const gx = x.createLinearGradient(i * W / 9, 0, (i + 1) * W / 9, 0); gx.addColorStop(0, 'rgba(150,60,10,0.0)'); gx.addColorStop(0.5, 'rgba(150,60,10,0.28)'); gx.addColorStop(1, 'rgba(150,60,10,0.0)'); x.fillStyle = gx; x.fillRect(i * W / 9, 0, W / 9, H); }
    } else {
      const g = x.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, H * 0.8); g.addColorStop(0, '#fff2c8'); g.addColorStop(1, '#d9b974'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.strokeStyle = 'rgba(120,90,40,0.25)'; x.lineWidth = 2; for (let i = 1; i < 3; i++) { x.beginPath(); x.moveTo(i * W / 3, 0); x.lineTo(i * W / 3, H); x.stroke(); } x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke();
    }
    if (sb && sb.vis > 0) {
      x.save(); x.globalAlpha = sb.vis * (tipo === 'cortina' ? 0.72 : 0.8); x.fillStyle = tipo === 'cortina' ? C.cortinaSombra : C.vidroSombra;
      x.filter = `blur(${tipo === 'cortina' ? 6 : 5}px)`; x.translate(sb.x * W, sb.y * H + (sb.bob || 0) * H); x.rotate(sb.incl || 0); const s = sb.s * H;
      x.beginPath(); x.ellipse(0, -0.62 * s, 0.42 * s, 0.07 * s, 0, 0, 7); x.fill();           // aba do chapéu
      x.beginPath(); x.ellipse(0, -0.7 * s, 0.17 * s, 0.11 * s, 0, 0, 7); x.fill();            // copa
      x.beginPath(); x.ellipse(0, -0.5 * s, 0.12 * s, 0.14 * s, 0, 0, 7); x.fill();            // cabeça
      x.beginPath(); x.moveTo(-0.17 * s, -0.5 * s); x.lineTo(0.17 * s, -0.5 * s); x.lineTo(0.2 * s, 0.1 * s); x.lineTo(-0.2 * s, 0.1 * s); x.fill(); // cabelo
      x.beginPath(); x.moveTo(-0.1 * s, -0.36 * s); x.quadraticCurveTo(-0.3 * s, -0.3 * s, -0.3 * s, 0); x.lineTo(-0.36 * s, 1.2 * s); x.lineTo(0.36 * s, 1.2 * s); x.lineTo(0.3 * s, 0); x.quadraticCurveTo(0.3 * s, -0.3 * s, 0.1 * s, -0.36 * s); x.fill(); // corpo
      x.restore();
    }
    tex.needsUpdate = true;
  };
  mesh.desenhar(null); return mesh;
}

/* ---------- corredor ---------- */
export function corredor(scene) {
  const g = grp(scene); const L = 2.3, FUNDO = 6;
  const piso = plane(2 * L + 2, FUNDO + 2, T('#ffffff', { map: texPiso() }), { parent: g, rot: [-Math.PI / 2, 0, 0], pos: [0, 0, FUNDO / 2 - 0.5] });
  const matParede = T(C.parede);
  /* parede da porta (z = 0) com vãos da porta (x 0.35..1.35, y 0..2.2) e da janela (x 1.65..2.25? -> ver janela) */
  const parede = (w, h, cx, cy) => box(w, h, 0.16, C.parede, { parent: g, pos: [cx, cy, -0.08], r: 0, out: false });
  parede(L + 0.35 + 1.0, 3.0, (-L - 1 + 0.35) / 2, 1.5);                 // esquerda da porta
  parede(1.0, 0.8, 0.85, 2.6);                                           // acima da porta
  parede(0.42, 3.0, 1.56, 1.5);                                          // entre porta e janela
  parede(L + 1 - 2.77, 3.0, (2.77 + L + 1) / 2, 1.5);                    // direita da janela
  parede(1.0, 0.9, 2.27, 0.45); parede(1.0, 0.75, 2.27, 2.62);            // abaixo e acima da janela
  /* paredes laterais e teto */
  box(0.16, 3.0, FUNDO, C.parede, { parent: g, pos: [-L - 0.08, 1.5, FUNDO / 2], r: 0, out: false });
  box(0.16, 3.0, FUNDO, C.parede, { parent: g, pos: [L + 1.0, 1.5, FUNDO / 2], r: 0, out: false });
  box(2 * L + 2, 0.12, FUNDO, C.teto, { parent: g, pos: [0, 3.06, FUNDO / 2], r: 0, out: false, cast: false });
  /* lambri e rodapé na parede da porta */
  for (const [w, cx] of [[L + 0.35, (-L + 0.35) / 2], [0.3, 1.5], [L + 1 - 2.8, (2.8 + L + 1) / 2]]) {
    box(w, 0.9, 0.03, C.lambri, { parent: g, pos: [cx, 0.45, 0.015], r: 0 });
    box(w, 0.05, 0.05, C.rodape, { parent: g, pos: [cx, 0.92, 0.03], r: 0 });
  }
  box(0.03, 0.9, FUNDO, C.lambri, { parent: g, pos: [-L + 0.015, 0.45, FUNDO / 2], r: 0 });
  box(0.05, 0.05, FUNDO, C.rodape, { parent: g, pos: [-L + 0.03, 0.92, FUNDO / 2], r: 0 });
  /* porta (vão x 0.35..1.35) */
  const porta = grp(g, [0.85, 0, 0]);
  box(0.9, 2.12, 0.06, C.porta, { parent: porta, pos: [0, 1.06, 0.0], r: 0.01 });
  for (const [px, py, pw, ph] of [[0, 0.5, 0.62, 0.62]]) box(pw, ph, 0.02, C.portaEsc, { parent: porta, pos: [px, py, 0.035], r: 0.005 });
  const vidro = painelAceso(0.56, 0.68, 'vidro'); vidro.position.set(0, 1.55, 0.035); porta.add(vidro);
  box(0.62, 0.04, 0.04, C.portaEsc, { parent: porta, pos: [0, 1.91, 0.04], r: 0 }); box(0.62, 0.04, 0.04, C.portaEsc, { parent: porta, pos: [0, 1.19, 0.04], r: 0 });
  box(0.04, 0.72, 0.04, C.portaEsc, { parent: porta, pos: [-0.3, 1.55, 0.04], r: 0 }); box(0.04, 0.72, 0.04, C.portaEsc, { parent: porta, pos: [0.3, 1.55, 0.04], r: 0 });
  sph(0.035, C.macaneta, { parent: porta, pos: [0.36, 1.0, 0.07] }); box(0.05, 0.14, 0.02, C.macaneta, { parent: porta, pos: [0.36, 1.0, 0.04], r: 0.01 });
  /* batente */
  box(0.08, 2.24, 0.06, C.batente, { parent: g, pos: [0.33, 1.12, 0.03], r: 0.01 }); box(0.08, 2.24, 0.06, C.batente, { parent: g, pos: [1.37, 1.12, 0.03], r: 0.01 }); box(1.12, 0.08, 0.06, C.batente, { parent: g, pos: [0.85, 2.24, 0.03], r: 0.01 });
  /* linha de sal na soleira */
  const sal = grp(g, [0.85, 0, 0.13]);
  for (let i = 0; i < 46; i++) sph(0.014 + (i * 37 % 7) * 0.002, C.sal, { parent: sal, pos: [-0.5 + i / 45, 0.008, ((i * 53) % 9 - 4) * 0.006], out: false, seg: 6, seg2: 4 });
  box(1.0, 0.012, 0.05, C.sal, { parent: sal, pos: [0, 0.006, 0], r: 0, out: false });
  /* capacho */
  box(0.8, 0.02, 0.45, '#5b4a2e', { parent: g, pos: [0.85, 0.01, 0.42], r: 0.005 });
  /* janela com cortina (vão x 1.77..2.77, y 0.9..2.25) */
  const cortina = painelAceso(0.94, 1.29, 'cortina'); cortina.position.set(2.27, 1.575, 0.0); g.add(cortina);
  box(1.08, 0.07, 0.1, C.janelaMoldura, { parent: g, pos: [2.27, 0.88, 0.04], r: 0.01 }); box(1.08, 0.07, 0.06, C.janelaMoldura, { parent: g, pos: [2.27, 2.27, 0.03], r: 0.01 });
  box(0.07, 1.42, 0.06, C.janelaMoldura, { parent: g, pos: [1.74, 1.575, 0.03], r: 0.01 }); box(0.07, 1.42, 0.06, C.janelaMoldura, { parent: g, pos: [2.8, 1.575, 0.03], r: 0.01 });
  cyl(0.015, 0.015, 1.2, '#2a2a2a', { parent: g, pos: [2.27, 2.34, 0.08], rot: [0, 0, Math.PI / 2] });
  /* tapete vermelho do pé da escada até o capacho */
  box(0.9, 0.015, 3.4, C.tapete, { parent: g, pos: [0.0, 0.008, 2.6], rot: [0, 0.22, 0], r: 0 });
  box(0.78, 0.017, 3.28, '#b7313b', { parent: g, pos: [0.0, 0.009, 2.6], rot: [0, 0.22, 0], r: 0, out: false });
  /* porta-guarda-chuva com dois guarda-chuvas e a espingarda (coronha para cima) */
  const pgc = grp(g, [0.0, 0, 0.32]);
  cyl(0.15, 0.13, 0.55, C.guardaChuva, { parent: pgc, pos: [0, 0.275, 0] }); torus(0.15, 0.015, C.guardaChuvaAro, { parent: pgc, pos: [0, 0.55, 0], rot: [Math.PI / 2, 0, 0] });
  cyl(0.15, 0.13, 0.02, '#14243a', { parent: pgc, pos: [0, 0.545, 0], out: false });
  const gc = (cx, cz, cor, rz) => { const u = grp(pgc, [cx, 0.3, cz], [0, 0, rz]); cone(0.07, 0.6, cor, { parent: u, pos: [0, 0.35, 0], rot: [Math.PI, 0, 0] }); cyl(0.012, 0.012, 0.5, C.cabo, { parent: u, pos: [0, 0.7, 0] }); torus(0.045, 0.012, C.cabo, { parent: u, pos: [0.045, 0.95, 0], arc: Math.PI, rot: [0, 0, 0] }); };
  gc(-0.05, -0.03, C.gc1, 0.12); gc(0.06, 0.04, C.gc2, -0.08);
  const espingarda = criarEspingarda(); espingarda.position.set(0.0, 0.25, 0.02); espingarda.rotation.set(0, 0, -0.05); pgc.add(espingarda);
  /* cabideiro na parede entre porta e janela, com dois casacos */
  const cab = grp(g, [1.56, 1.78, 0.04]);
  box(0.4, 0.06, 0.04, C.cabide, { parent: cab, pos: [0, 0, 0], r: 0.01 });
  for (const s of [-1, 1]) cyl(0.012, 0.012, 0.09, '#c8a04a', { parent: cab, pos: [s * 0.1, 0, 0.05], rot: [Math.PI / 2, 0, 0] });
  const casaco = (sx, cor) => { const c = grp(cab, [sx, -0.05, 0.08]); lathe([[0.02, -0.75], [0.17, -0.72], [0.15, -0.3], [0.13, -0.08], [0.05, 0]], cor, { parent: c, scl: [1, 1, 0.45] }); box(0.07, 0.25, 0.03, cor, { parent: c, pos: [0, -0.1, 0.06], r: 0.01 }); return c; };
  casaco(-0.1, C.casaco1); casaco(0.1, C.casaco2);
  /* escada com corrimão no lado esquerdo */
  const esc = grp(g, [-L + 0.5, 0, 1.4]);
  for (let i = 0; i < 9; i++) box(0.95, 0.2, 0.3, i % 2 ? C.escada : '#86522b', { parent: esc, pos: [0.0, 0.1 + i * 0.2, 2.2 - i * 0.3], r: 0.01 });
  box(0.95, 1.8, 2.7, C.paredeEsc, { parent: esc, pos: [0, 0.0, 0.85], r: 0, out: false }); // vão de baixo
  const corr = grp(esc, [0.5, 0, 0]);
  cyl(0.06, 0.06, 1.1, C.corrimao, { parent: corr, pos: [0, 0.55, 2.35] }); sph(0.08, C.corrimao, { parent: corr, pos: [0, 1.12, 2.35] });
  for (let i = 0; i < 8; i++) cyl(0.02, 0.02, 0.85, '#e9dcc2', { parent: corr, pos: [0, 0.2 + i * 0.2 + 0.42, 2.05 - i * 0.3] });
  const trilho = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.95, 12), T(C.corrimao)); trilho.position.set(0, 1.83, 1.0); trilho.rotation.x = Math.atan2(2.4, 0.3 * 8 / 0.2 * 0.2) ; trilho.rotation.x = -Math.atan2(0.2, 0.3) + Math.PI / 2; corr.add(trilho);
  /* quadro na parede esquerda */
  const qd = grp(g, [-L + 0.03, 1.75, 3.6], [0, Math.PI / 2, 0]); box(0.6, 0.45, 0.03, C.quadro, { parent: qd, r: 0.01 }); box(0.5, 0.35, 0.01, '#2c4a5a', { parent: qd, pos: [0, 0, 0.02], r: 0, out: false });
  /* luminária pendente */
  const lum = grp(g, [0.15, 3.0, 1.9]);
  cyl(0.006, 0.006, 0.6, '#111', { parent: lum, pos: [0, -0.3, 0], out: false });
  lathe([[0.21, -0.2], [0.2, -0.18], [0.08, -0.03], [0.03, 0]], C.luminaria, { parent: lum, pos: [0, -0.6, 0], mat: { side: THREE.DoubleSide } });
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), B(C.lampada)); bulbo.position.set(0, -0.76, 0); lum.add(bulbo);
  return { g, porta, vidro, cortina, sal, pgc, espingarda, cab, lum };
}

export function criarEspingarda() {
  const e = grp(null); // origem na coronha; cano para +y
  box(0.05, 0.28, 0.045, C.coronha, { parent: e, pos: [0, 0.14, 0], r: 0.015 });
  box(0.045, 0.16, 0.05, '#3a3d44', { parent: e, pos: [0, 0.35, 0], r: 0.008 });
  cyl(0.018, 0.018, 0.55, C.cano, { parent: e, pos: [0.0, 0.7, 0.008] }); cyl(0.016, 0.016, 0.42, C.cano, { parent: e, pos: [0, 0.6, -0.022] });
  box(0.05, 0.16, 0.06, C.coronha, { parent: e, pos: [0, 0.6, -0.022], r: 0.012 }); // telha da bomba
  return e;
}

/* ---------- fachada e varanda (vista de fora; parede em z = 0, rua em z < 0) ---------- */
export function fachada(scene) {
  const g = grp(scene);
  const matTab = T('#ffffff', { map: texTabuas(C.tabua, C.tabuaEsc, 12) });
  const pf = (w, h, cx, cy) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.16), matTab); m.position.set(cx, cy, -0.08); m.receiveShadow = true; g.add(m); };
  pf(4.5, 3.4, -1.9, 1.7); pf(1.0, 1.2, 0.85, 2.8); pf(0.42, 3.4, 1.56, 1.7); pf(2.5, 3.4, 4.0, 1.7); pf(1.0, 0.9, 2.27, 0.45); pf(1.0, 1.15, 2.27, 2.82);
  /* telhado da varanda */
  box(6.5, 0.12, 2.6, '#2b2730', { parent: g, pos: [0.9, 3.15, -1.25], r: 0.02 });
  for (const x of [-1.6, 3.4]) box(0.14, 3.1, 0.14, '#d8d2c4', { parent: g, pos: [x, 1.55, -2.4], r: 0.02 });
  /* piso da varanda e degraus */
  const matPiso = T('#ffffff', { map: texTabuas(C.varanda, '#3e3128', 8) });
  const piso = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.12, 2.6), matPiso); piso.position.set(0.9, -0.06, -1.25); piso.receiveShadow = true; g.add(piso);
  for (let i = 0; i < 3; i++) box(1.6, 0.16, 0.35, '#4d3d31', { parent: g, pos: [0.85, -0.2 - i * 0.16, -2.7 - i * 0.35], r: 0.01 });
  /* porta vista de fora (a frente da porta é -z) */
  const porta = grp(g, [0.85, 0, 0], [0, Math.PI, 0]);
  box(0.9, 2.12, 0.06, C.porta, { parent: porta, pos: [0, 1.06, 0.0], r: 0.01 });
  const vidro = painelAceso(0.56, 0.68, 'vidro'); vidro.position.set(0, 1.55, 0.035); porta.add(vidro);
  box(0.62, 0.62, 0.02, C.portaEsc, { parent: porta, pos: [0, 0.5, 0.035], r: 0.005 });
  sph(0.035, C.macaneta, { parent: porta, pos: [0.36, 1.0, 0.07] });
  box(0.08, 2.24, 0.06, C.batente, { parent: g, pos: [0.33, 1.12, -0.03], r: 0.01 }); box(0.08, 2.24, 0.06, C.batente, { parent: g, pos: [1.37, 1.12, -0.03], r: 0.01 }); box(1.12, 0.08, 0.06, C.batente, { parent: g, pos: [0.85, 2.24, -0.03], r: 0.01 });
  /* janela acesa por dentro */
  const jan = painelAceso(0.94, 1.29, 'cortina'); jan.position.set(2.27, 1.575, -0.001); jan.rotation.y = Math.PI; g.add(jan);
  box(1.08, 0.07, 0.1, C.janelaMoldura, { parent: g, pos: [2.27, 0.88, -0.04], r: 0.01 }); box(1.08, 0.07, 0.06, C.janelaMoldura, { parent: g, pos: [2.27, 2.27, -0.03], r: 0.01 });
  box(0.07, 1.42, 0.06, C.janelaMoldura, { parent: g, pos: [1.74, 1.575, -0.03], r: 0.01 }); box(0.07, 1.42, 0.06, C.janelaMoldura, { parent: g, pos: [2.8, 1.575, -0.03], r: 0.01 });
  /* lanterna da varanda ao lado da porta (lado oposto à janela) */
  const lant = grp(g, [-0.05, 1.95, -0.12]);
  box(0.16, 0.26, 0.16, '#1a1a1e', { parent: lant, r: 0.01 }); const luz = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.12), B(C.lanterna)); lant.add(luz);
  cone(0.13, 0.08, '#1a1a1e', { parent: lant, pos: [0, 0.17, 0], seg: 4, rot: [0, Math.PI / 4, 0] });
  /* capacho de fora */
  box(0.8, 0.02, 0.45, '#5b4a2e', { parent: g, pos: [0.85, 0.01, -0.4], r: 0.005 });
  /* arbustos */
  for (const [x, s] of [[-1.2, 0.5], [-0.75, 0.38], [3.0, 0.45]]) sph(s, C.grama, { parent: g, pos: [x, s * 0.6, -0.4] });
  return { g, porta, vidro, jan, lant };
}

/* ---------- Timmy ---------- */
export function timmy() {
  const g = grp(null); const corpo = grp(g); const P = {};
  const mPij = T('#ffffff', { map: texPijama() });
  /* pernas e pantufas */
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.14, 6, 14), mPij); m.position.set(s * 0.085, 0.16, 0); m.castShadow = true; corpo.add(m); addOutline(m); box(0.12, 0.08, 0.2, C.pantufa, { parent: corpo, pos: [s * 0.085, 0.04, 0.03], r: 0.035 }); }
  /* tronco */
  const tronco = grp(corpo, [0, 0.27, 0]); P.tronco = tronco;
  const tor = new THREE.Mesh(new THREE.LatheGeometry([[0.0, 0], [0.17, 0.0], [0.2, 0.08], [0.2, 0.22], [0.16, 0.33], [0.06, 0.37], [0.0, 0.37]].map(p => new THREE.Vector2(p[0], p[1])), 28), mPij);
  tor.scale.set(1, 1, 0.82); tor.castShadow = true; tronco.add(tor); addOutline(tor, true);
  box(0.16, 0.03, 0.08, C.punho, { parent: tronco, pos: [0, 0.35, 0.09], r: 0.012 });
  /* bolso no peito (onde fica o celular) */
  box(0.09, 0.08, 0.02, '#1b2748', { parent: tronco, pos: [-0.08, 0.24, 0.165], r: 0.008 }); P.bolso = V3(-0.08, 0.51, 0.17);
  /* cabeça */
  const cab = grp(tronco, [0, 0.62, 0.0]); P.cabeca = cab;
  sph(0.27, C.pele, { parent: cab, seg: 36, seg2: 24 });
  sph(0.05, C.peleEsc, { parent: cab, pos: [0, -0.02, 0.265], out: false });             // nariz
  for (const s of [-1, 1]) sph(0.05, C.pele, { parent: cab, pos: [s * 0.265, 0.0, 0.0], scl: [0.5, 1, 0.8] }); // orelhas
  for (const s of [-1, 1]) { const b = sph(0.045, '#f0a08a', { parent: cab, pos: [s * 0.15, -0.07, 0.215], out: false }); b.scale.set(1, 0.6, 0.4); b.material = T('#f0a08a', { transparent: true, opacity: 0.6 }); }
  const boca = box(0.07, 0.012, 0.01, '#5a2a22', { parent: cab, pos: [0, -0.115, 0.245], r: 0.004, out: false }); P.boca = boca;
  /* franja */
  for (let i = 0; i < 5; i++) { const f = sph(0.055, C.cabelo, { parent: cab, pos: [-0.12 + i * 0.06, 0.155, 0.2 - Math.abs(i - 2) * 0.015] }); f.scale.set(1, 0.55, 0.6); }
  /* olhos com pálpebra */
  P.olhos = [];
  for (const s of [-1, 1]) {
    const o = grp(cab, [s * 0.095, 0.035, 0.225]);
    sph(0.07, C.olho, { parent: o, scl: [1, 1.15, 0.6] });
    const pup = sph(0.024, C.pupila, { parent: o, pos: [0, 0, 0.04], out: false, scl: [1, 1.2, 0.6] });
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), T(C.pele, { side: THREE.DoubleSide })); lid.scale.set(1, 1.15, 0.66); o.add(lid);
    const sob = box(0.09, 0.014, 0.02, C.cabelo, { parent: o, pos: [0, 0.098, 0.045], r: 0.005, out: false }); sob.rotation.z = s * -0.05;
    P.olhos.push({ o, pup, lid, sob, s });
  }
  /* gorro */
  const gor = grp(cab, [0, 0.07, -0.01], [-0.18, 0, 0]);
  sph(0.29, C.gorro, { parent: gor, theta: 1.15, seg: 32, seg2: 14 });
  cyl(0.285, 0.29, 0.09, C.gorroFaixa, { parent: gor, pos: [0, 0.29 * Math.cos(1.15) - 0.02, 0], open: false, seg: 32 });
  sph(0.075, C.gorroFaixa, { parent: gor, pos: [0, 0.33, 0] });
  /* braços em tubo, reconstruídos a cada quadro a partir de ombro, cotovelo e pulso */
  P.bracos = [];
  for (const s of [-1, 1]) {
    const tb = new Tube(mPij, 12, 12); tronco.add(tb.mesh);
    const mao = grp(tronco); sph(0.055, C.pele, { parent: mao }); P.bracos.push({ tb, mao, s });
  }
  cab.traverse(m => { if (m.isMesh) { m.receiveShadow = false; m.castShadow = false; } });
  g.P = P; return g;
}

/* pose do Timmy: { olhar:[x,y] (-1..1), palp:0..1 (1 = fechado), cabeca:[rx,ry,rz], tronco:[rx,ry], bracos: 'cruzados' | {d:[cot,pulso], e:[...]} } */
const OMBRO = 0.29;
export function poseTimmy(tm, p) {
  const P = tm.P;
  P.cabeca.rotation.set(...(p.cabeca || [0, 0, 0])); P.tronco.rotation.set(...(p.tronco || [0, 0, 0]));
  for (const ol of P.olhos) {
    const [ox, oy] = p.olhar || [0, 0]; ol.pup.position.set(ox * 0.03, oy * 0.03 - 0.008, 0.04);
    ol.lid.rotation.x = lerp(-Math.PI / 2, Math.PI / 2, p.palp ?? 0.5) - 0.05;
  }
  const br = p.bracos || 'cruzados';
  for (const b of P.bracos) {
    const s = b.s; const om = V3(s * 0.17, OMBRO, 0.0); let co, pu;
    if (br === 'cruzados') { co = V3(s * 0.22, 0.16, 0.1); pu = V3(-s * 0.07, s > 0 ? 0.21 : 0.19, s > 0 ? 0.21 : 0.24); }
    else { const q = br[s > 0 ? 'd' : 'e']; co = V3(...q[0]); pu = V3(...q[1]); }
    const mid = om.clone().lerp(co, 0.5).add(V3(s * 0.01, 0, 0));
    b.tb.update([om, mid, co, co.clone().lerp(pu, 0.5), pu], u => 0.055 - 0.012 * u);
    b.mao.position.copy(pu);
  }
}

/* ---------- a mulher alta ---------- */
export function mulher() {
  const g = grp(null); const P = {};
  const corpo = grp(g); P.corpo = corpo;
  lathe([[0.0, 0.0], [0.5, 0.0], [0.52, 0.06], [0.42, 0.5], [0.3, 1.1], [0.2, 1.55], [0.17, 1.75], [0.19, 1.9], [0.12, 1.98], [0.0, 2.0]], C.vestido, { parent: corpo, scl: [1, 1, 0.7], seg: 32 });
  torus(0.51, 0.025, C.vestidoEsc, { parent: corpo, pos: [0, 0.05, 0], rot: [Math.PI / 2, 0, 0], scl: [1, 0.7, 1] });
  const topo = grp(corpo, [0, 1.98, 0]); P.topo = topo; // pescoço: curva o tronco de cima
  cyl(0.045, 0.05, 0.12, C.rosto, { parent: topo, pos: [0, 0.05, 0] });
  const cab = grp(topo, [0, 0.2, 0.0]); P.cabeca = cab;
  sph(0.13, C.rosto, { parent: cab, scl: [0.9, 1.15, 0.95] });
  /* cabelo: casca preta atrás e nos lados, até a cintura */
  { const pts = [[0.2, -1.0], [0.21, -0.6], [0.18, -0.2], [0.155, 0.02], [0.14, 0.1], [0.08, 0.15], [0.0, 0.16]].map(p => new THREE.Vector2(p[0], p[1]));
    const pend = grp(cab); P.cabelo = pend;
    const cb = new THREE.Mesh(new THREE.LatheGeometry(pts, 28, Math.PI * 0.2, Math.PI * 1.6), T(C.cabeloPreto, { side: THREE.DoubleSide })); cb.castShadow = true; addOutline(cb); pend.add(cb);
    const topoCab = new THREE.Mesh(new THREE.SphereGeometry(0.135, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), T(C.cabeloPreto)); topoCab.position.y = 0.01; topoCab.scale.set(0.95, 1.15, 1.0); addOutline(topoCab); cab.add(topoCab); }
  /* rosto: olhos fundos, pupilas brancas pequenas, boca fina */
  P.olhos = [];
  for (const s of [-1, 1]) {
    const o = sph(0.032, '#2a2730', { parent: cab, pos: [s * 0.045, 0.02, 0.11], scl: [1, 1.3, 0.5], out: false });
    const pu = sph(0.009, '#ffffff', { parent: cab, pos: [s * 0.045, 0.02, 0.128], out: false }); P.olhos.push({ o, pu });
  }
  P.boca = box(0.05, 0.008, 0.01, C.boca, { parent: cab, pos: [0, -0.075, 0.118], r: 0.003, out: false });
  /* chapéu de aba larga */
  const ch = grp(cab, [0, 0.13, 0], [-0.08, 0, 0]); P.chapeu = ch;
  cyl(0.37, 0.37, 0.018, C.chapeu, { parent: ch, pos: [0, 0, 0], seg: 40 });
  cyl(0.15, 0.165, 0.15, C.chapeu, { parent: ch, pos: [0, 0.08, 0], seg: 32 });
  cyl(0.168, 0.168, 0.04, C.chapeuFita, { parent: ch, pos: [0, 0.03, 0], seg: 32 });
  /* braços compridos em tubo; mãos pálidas com dedos longos */
  P.bracos = [];
  const mManga = T(C.vestido);
  for (const s of [-1, 1]) {
    const tb = new Tube(mManga, 14, 12); topo.add(tb.mesh);
    const mao = grp(topo); sph(0.04, C.rosto, { parent: mao, scl: [0.8, 1.2, 0.6] });
    for (let i = 0; i < 4; i++) cyl(0.008, 0.006, 0.14, C.rosto, { parent: mao, pos: [(i - 1.5) * 0.014, -0.08, 0.0], rot: [0, 0, (i - 1.5) * 0.06] });
    P.bracos.push({ tb, mao, s });
  }
  g.P = P; return g;
}
/* pose da mulher: { curva: rad (pescoço/tronco de cima para frente), cabeca:[rx,ry,rz], bracos:{d:[cot,pulso,rotMao], e:[...]}, susto:0..1 } */
export function poseMulher(m, p) {
  const P = m.P; P.topo.rotation.set(p.curva || 0, 0, p.incl || 0); P.cabeca.rotation.set(...(p.cabeca || [0, 0, 0]));
  P.cabelo.rotation.set(-(p.curva || 0) - (p.cabeca ? p.cabeca[0] : 0), 0, -(p.incl || 0) - (p.cabeca ? p.cabeca[2] : 0)); // cabelo cai na vertical
  const su = p.susto || 0;
  for (const o of P.olhos) { o.o.scale.set(1 + su * 0.4, 1.3 + su * 0.6, 0.5); o.pu.scale.setScalar(1 + su * 0.6); }
  P.boca.scale.set(1 - su * 0.3, 1 + su * 5, 1);
  const br = p.bracos || {};
  for (const b of P.bracos) {
    const s = b.s; const q = br[s > 0 ? 'd' : 'e'] || [[s * 0.2, -0.5, 0.02], [s * 0.22, -0.95, 0.05], 0];
    const om = V3(s * 0.15, -0.06, 0); const co = V3(...q[0]); const pu = V3(...q[1]);
    b.tb.update([om, om.clone().lerp(co, 0.5), co, co.clone().lerp(pu, 0.5), pu], u => 0.04 - 0.012 * u);
    b.mao.position.copy(pu); b.mao.rotation.set(q[2] || 0, 0, 0);
  }
}
