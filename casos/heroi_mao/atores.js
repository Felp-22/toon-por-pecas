/* Atores: cada pessoa é montada UMA vez no lugar e fica na mesma posição em todos os planos daquele lugar.
   O recorte gira só em torno do eixo vertical para olhar a câmera; quando a câmera passa para trás da pessoa,
   aparece o desenho de costas (o mesmo personagem). Objetos de mão (panela, tambor, bandeira...) são desenhados junto. */
import * as THREE from 'three';
import { recorte, desenharPessoa, bracoAte } from './recortes.js';

const TINTA = '#2a1b14';
const el = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, Math.PI * 2); };
const ct = (c, lw = 4) => { c.lineWidth = lw; c.strokeStyle = TINTA; c.lineJoin = 'round'; c.stroke(); };

/* ---------- objetos de mão (coordenadas da figura 500 x 1000) ---------- */
export const PROPS = {
  panela(c, { x, y, ang = 0 }) {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = '#5c6068'; c.beginPath(); c.moveTo(-70, 0); c.lineTo(-60, 78); c.quadraticCurveTo(0, 100, 60, 78); c.lineTo(70, 0); c.closePath(); c.fill(); ct(c);
    const g = c.createLinearGradient(-70, 0, 70, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.3, 'rgba(255,255,255,0.45)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-66, 4, 132, 80);
    c.fillStyle = '#2b2d33'; el(c, 0, 0, 72, 16); c.fill(); ct(c, 3.5); c.fillStyle = '#8d939c'; el(c, 0, -2, 64, 11); c.fill();
    for (const s of [-1, 1]) { c.fillStyle = '#2b2d33'; c.fillRect(s * 70 - (s > 0 ? 0 : 22), 10, 22, 12); }
    c.restore();
  },
  vara(c, { x1, y1, x2, y2, cor = '#7a5226', larg = 11 }) { c.save(); c.lineCap = 'round'; c.strokeStyle = TINTA; c.lineWidth = larg + 6; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = cor; c.lineWidth = larg; c.stroke(); c.restore(); },
  tambor(c, { x, y }) {
    c.save(); c.translate(x, y);
    c.strokeStyle = '#6a2a18'; c.lineWidth = 10; c.beginPath(); c.moveTo(-90, -40); c.lineTo(-30, -300); c.moveTo(90, -40); c.lineTo(30, -300); c.stroke();
    c.fillStyle = '#c0261e'; c.beginPath(); c.moveTo(-100, -30); c.quadraticCurveTo(-118, 50, -100, 130); c.lineTo(100, 130); c.quadraticCurveTo(118, 50, 100, -30); c.closePath(); c.fill(); ct(c);
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(-70, -20, 26, 140);
    c.fillStyle = '#e4cfa0'; el(c, 0, -30, 100, 22); c.fill(); ct(c, 3.5);
    c.fillStyle = '#e0b12a'; for (let i = -4; i <= 4; i++) { el(c, i * 22, -8 + Math.abs(i) * 1.5, 5, 5); c.fill(); el(c, i * 22, 120 - Math.abs(i) * 1.5, 5, 5); c.fill(); }
    c.restore();
  },
  bandeira(c, { x, y, fase = 0 }) {
    PROPS.vara(c, { x1: x, y1: y + 50, x2: x - 20, y2: 16, larg: 9 });
    c.save(); c.fillStyle = '#e02a22'; c.beginPath(); const x0 = x - 20, y0 = 20, L = 210, H = 120;
    c.moveTo(x0, y0); for (let i = 0; i <= 10; i++) { const u = i / 10; c.lineTo(x0 - L * u, y0 + Math.sin(fase * 6.28 + u * 5) * 16 * u); }
    for (let i = 10; i >= 0; i--) { const u = i / 10; c.lineTo(x0 - L * u, y0 + H + Math.sin(fase * 6.28 + u * 5 + 0.6) * 16 * u); }
    c.closePath(); c.fill(); ct(c, 3.5); c.restore();
  },
  tijolo(c, { x, y, ang = 0 }) { c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = '#9a5a36'; c.fillRect(-62, -26, 124, 52); c.strokeStyle = TINTA; c.lineWidth = 4; c.strokeRect(-62, -26, 124, 52); c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(-62, 10, 124, 16); c.restore(); },
  enxada(c, { x, y, ang = 0 }) {
    c.save(); c.translate(x, y); c.rotate(ang);
    PROPS.vara(c, { x1: 0, y1: 120, x2: 0, y2: -230 });
    c.fillStyle = '#6a6e76'; c.beginPath(); c.moveTo(-8, -236); c.lineTo(-8, -196); c.lineTo(-120, -170); c.lineTo(-130, -214); c.closePath(); c.fill(); ct(c, 3.5);
    c.restore();
  },
  /* tigela vazia segurada (casa) */
  tigela(c, { x, y }) { c.save(); c.fillStyle = '#e9e2d2'; c.beginPath(); c.moveTo(x - 60, y); c.quadraticCurveTo(x, y + 70, x + 60, y); c.closePath(); c.fill(); ct(c, 3.5); c.fillStyle = '#3a5a9a'; c.fillRect(x - 46, y + 14, 92, 6); c.restore(); },
};

/* ---------- poses prontas ---------- */
const br = (xl, yl, xr, yr) => [...bracoAte(-1, xl, yl), ...bracoAte(1, xr, yr)];
export const POSE = {
  solto: () => ({ braco: [0.12, 0.05, 0.12, 0.05] }),
  /* bater panela: panela na mão esquerda (da imagem), colher de pau batendo no ritmo f (0..1) */
  panela(f) { const b = Math.pow(Math.abs(Math.sin(f * Math.PI)), 0.6), xr = 205 + 120 * b, yr = 535 - 110 * b;
    return { braco: br(150, 560, xr, yr), frente: true, boca: 0.5, props: [{ tipo: 'panela', x: 175, y: 575, ang: -0.1 }, { tipo: 'vara', x1: xr, y1: yr, x2: xr - 95 + 40 * b, y2: yr + 40 - 90 * b }] }; },
  /* tambor na barriga, duas baquetas alternando */
  tambor(f) { const a = Math.abs(Math.sin(f * Math.PI)), b = Math.abs(Math.cos(f * Math.PI));
    const xl = 175, yl = 520 - 110 * a, xr = 325, yr = 520 - 110 * b;
    return { braco: br(xl, yl, xr, yr), frente: true, boca: 0.4, props: [{ tipo: 'tambor', x: 250, y: 640 }, { tipo: 'vara', x1: xl, y1: yl, x2: xl + 50, y2: yl + 70 - 60 * a, larg: 9 }, { tipo: 'vara', x1: xr, y1: yr, x2: xr - 50, y2: yr + 70 - 60 * b, larg: 9 }] }; },
  /* bandeira para o alto, balançando */
  bandeira(f) { const s = Math.sin(f * Math.PI * 2), xr = 360 + 40 * s;
    return { braco: [...bracoAte(-1, 150, 600), ...bracoAte(1, xr, 190)], boca: 0.6, props: [{ tipo: 'bandeira', x: xr, y: 190, fase: f }] }; },
  /* vara comprida para o ninho (a vara 3D sai das mãos) */
  vara: (f = 0) => ({ braco: br(300, 300 - 30 * f, 330, 250 - 30 * f), frente: true }),
  /* braço parado com a palma para frente: "não" */
  nao(f) { const s = Math.sin(f * Math.PI * 2) * 25; return { braco: [...bracoAte(-1, 150, 600), ...bracoAte(1, 380 + s, 240)], boca: 0.4, humor: 'brava' }; },
  orelhas: () => ({ braco: br(128, 190, 372, 190), frente: true, piscar: 0.85 }),
  tijolo(f) { const y = 520 + 40 * Math.sin(f * Math.PI); return { braco: br(185, y, 315, y), frente: true, props: [{ tipo: 'tijolo', x: 250, y: y + 18 }] }; },
  /* jogar a enxada: f 0 = enxada atrás da cabeça, 1 = braço esticado e mão vazia */
  jogar(f) { const xr = 330 + 90 * f, yr = 180 + 260 * f; return { braco: [...bracoAte(-1, 150, 600), ...bracoAte(1, xr, yr)], props: f < 0.55 ? [{ tipo: 'enxada', x: xr, y: yr, ang: -0.9 + 2.2 * f }] : [] }; },
  ombros: () => ({ braco: br(70, 470, 430, 470), humor: 'preocupada' }),
  olharBaixo: () => ({ braco: [0.12, 0.05, 0.12, 0.05], olhar: 0, humor: 'preocupada' }),
  maosMesa: () => ({ braco: br(190, 560, 310, 560), frente: true, humor: 'preocupada' }),
};

/* ator: o = desenho; pos = [x, z] no chão; opções: altura, res, rumo (direção para onde olha, rad; 0 = +z), y (altura do chão) */
const _v = new THREE.Vector3();
export function ator(scene, o, pos, { altura = 1.7, res = 1, rumo = 0, y = 0, corte = 1, sombra = true } = {}) {
  const desenho = (costas) => {
    const oo = costas ? { ...o, costas: true } : o;
    return (c, an) => {
      const a2 = { ...an }; const props = a2.props || [];
      const ooo = a2.humor ? { ...oo, humor: a2.humor } : oo;
      if (costas) for (const p of props) PROPS[p.tipo](c, p);
      desenharPessoa(c, ooo, a2);
      if (!costas) for (const p of props) PROPS[p.tipo](c, p);
    };
  };
  const g = new THREE.Group(); g.position.set(pos[0], y, pos[1]); scene.add(g);
  const F = recorte({ desenho: desenho(false) }, { altura, res, corte, sombra, largura: 560 });
  const B = recorte({ desenho: desenho(true) }, { altura, res, corte, sombra, largura: 560 });
  g.add(F.mesh, B.mesh); B.mesh.visible = false;
  let chave = '', sujo = { F: false, B: true }, anim = POSE.solto();
  F.redesenhar(anim);
  const A = {
    g, F, B, o, rumo,
    pose(a) { const k = JSON.stringify(a); if (k === chave) return; chave = k; anim = a; sujo = { F: true, B: true }; },
    atualizar(cam) {
      _v.copy(cam.position); g.worldToLocal(_v);
      const frente = Math.sin(A.rumo) * _v.x + Math.cos(A.rumo) * _v.z >= 0;
      const yaw = Math.atan2(_v.x, _v.z);
      F.mesh.rotation.y = B.mesh.rotation.y = yaw;
      F.mesh.visible = frente; B.mesh.visible = !frente;
      const lado = frente ? 'F' : 'B';
      if (sujo[lado]) { (frente ? F : B).redesenhar(anim); sujo[lado] = false; }
    },
  };
  return A;
}
