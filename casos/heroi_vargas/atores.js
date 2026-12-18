/* Atores: cada pessoa é montada UMA vez no lugar e fica na mesma posição em todos os planos daquele lugar.
   O recorte gira só em torno do eixo vertical para olhar a câmera; quando a câmera passa para trás da pessoa,
   aparece o desenho de costas (o mesmo personagem). Objetos de mão (charuto, jornal, tesoura, carimbo) são desenhados junto. */
import * as THREE from 'three';
import { recorte, desenharPessoa, bracoAte } from './recortes.js';
import { charuto } from './elenco.js';

const TINTA = '#2a1b14';
const el = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, Math.PI * 2); };
const ct = (c, lw = 4) => { c.lineWidth = lw; c.strokeStyle = TINTA; c.lineJoin = 'round'; c.stroke(); };

/* ---------- objetos de mão (coordenadas da figura 500 x 1000) ---------- */
export const PROPS = {
  charuto(c, { brasa = 1 }) { charuto(c, brasa); },
  vara(c, { x1, y1, x2, y2, cor = '#7a5226', larg = 11 }) { c.save(); c.lineCap = 'round'; c.strokeStyle = TINTA; c.lineWidth = larg + 6; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = cor; c.lineWidth = larg; c.stroke(); c.restore(); },
  /* jornal aberto segurado na frente do peito; corte 0..1 = quanto da manchete já saiu */
  jornal(c, { x = 250, y = 560, corte = 0 }) {
    c.save(); c.translate(x, y); c.fillStyle = '#f2ead6'; c.beginPath(); c.rect(-150, -120, 300, 210); c.fill(); ct(c, 4);
    c.fillStyle = '#111'; c.fillRect(-130, -104, 260, 18); if (corte < 1) { c.fillStyle = '#222'; c.fillRect(-130 + 260 * corte, -74, 260 * (1 - corte), 26); }
    if (corte > 0) { c.fillStyle = '#3a2a1a'; c.fillRect(-130, -74, 260 * corte, 26); }
    c.fillStyle = '#6a6660'; for (let i = 0; i < 6; i++) c.fillRect(-130, -36 + i * 18, 120, 7), c.fillRect(10, -36 + i * 18, 120, 7);
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -120); c.lineTo(0, 90); c.stroke(); c.restore();
  },
  tesoura(c, { x, y, abre = 0.3 }) {
    c.save(); c.translate(x, y); c.rotate(-0.5);
    for (const s of [-1, 1]) { c.save(); c.rotate(s * abre * 0.5); c.fillStyle = '#c9ccd2'; c.beginPath(); c.moveTo(0, 0); c.lineTo(96, s * 6); c.lineTo(0, s * 12); c.closePath(); c.fill(); ct(c, 2.5);
      c.strokeStyle = '#1a1a1a'; c.lineWidth = 7; c.beginPath(); c.arc(-24, s * 14, 13, 0, 7); c.stroke(); c.restore(); }
    c.restore();
  },
  carimbo(c, { x, y }) { c.save(); c.translate(x, y); c.fillStyle = '#5a3a20'; c.beginPath(); c.roundRect(-16, -70, 32, 60, 10); c.fill(); ct(c, 3); c.fillStyle = '#2a2a2a'; c.fillRect(-40, -12, 80, 18); ct(c, 3); c.fillStyle = '#d0141a'; c.fillRect(-38, 6, 76, 6); c.restore(); },
};

/* ---------- poses prontas ---------- */
const br = (xl, yl, xr, yr) => [...bracoAte(-1, xl, yl), ...bracoAte(1, xr, yr)];
export const POSE = {
  solto: (extra = {}) => ({ braco: [0.12, 0.05, 0.12, 0.05], ...extra }),
  colo: (extra = {}) => ({ braco: br(200, 600, 300, 600), frente: true, ...extra }),
  /* girar o botão do rádio: braço direito (da imagem) esticado para o lado */
  botao: (f = 0, extra = {}) => ({ braco: [...bracoAte(-1, 150, 600), ...bracoAte(1, 470, 520 + 6 * Math.sin(f * 12))], ...extra }),
  /* cortar o jornal: jornal nas duas mãos, a tesoura abrindo e fechando */
  cortar: (f, corte) => { const ab = 0.15 + 0.35 * Math.abs(Math.sin(f * Math.PI * 3)); return { braco: br(120, 520, 330, 470), frente: true, props: [{ tipo: 'jornal', x: 220, y: 560, corte }, { tipo: 'tesoura', x: 330, y: 470, abre: ab }] }; },
  /* carimbar: mão sobe e desce (u 0 = em cima, 1 = embaixo) */
  carimbar: (u) => { const y = 380 + 250 * u; return { braco: [...bracoAte(-1, 150, 600), ...bracoAte(1, 360, y)], props: [{ tipo: 'carimbo', x: 360, y: y + 40 }] }; },
  /* susto: mãos perto do rosto, sobrancelha preocupada, olhando para o lado */
  susto: (olhar = -1) => ({ braco: br(150, 300, 350, 300), frente: true, humor: 'preocupada', olhar, boca: 0.5 }),
  dormir: () => ({ braco: br(200, 600, 300, 600), frente: true, piscar: 1, boca: 0.15 }),
  /* andar: braços balançando (f = passo) */
  andar: (f) => { const s = Math.sin(f * Math.PI * 2) * 0.25; return { braco: [0.12 + s, 0.1, 0.12 - s, 0.1] }; },
  /* aceno (Vargas) com charuto */
  acenar: (f) => { const s = Math.sin(f * Math.PI * 2) * 25; return { braco: [...bracoAte(-1, 150, 600), ...bracoAte(1, 400 + s, 230)], props: [{ tipo: 'charuto' }] }; },
  charuto: () => ({ braco: [0.12, 0.05, 0.12, 0.05], props: [{ tipo: 'charuto' }] }),
  /* apontar para frente/lado (policial) */
  apontar: (f = 0) => ({ braco: [...bracoAte(-1, 150, 600), ...bracoAte(1, 480, 330 + 10 * Math.sin(f * 8))], boca: 0.5 }),
  /* braços cruzados na frente: guarda parado */
  guarda: () => ({ braco: br(300, 520, 200, 520), frente: true }),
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
