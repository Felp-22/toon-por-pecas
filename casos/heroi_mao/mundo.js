/* Peças comuns dos lugares do Mao: céu, sol com sombra, bando de pardais, chama, lanterna de papel e o
   enquadramento "enq" (pés na altura certa da tela, cabeça onde se quer). */
import * as THREE from 'three';
import { ceuDia } from './texturas_vila.js';
import { ceuNoturno } from './texturas.js';
import { texPardal, tela, textura } from './desenhos.js';

let _ceu = {};
export function ceu(tipo) { if (!_ceu[tipo]) _ceu[tipo] = tipo === 'noite' ? ceuNoturno() : ceuDia(31, tipo === 'nublado' ? 1 : 0); return _ceu[tipo]; }

/* enquadramento de uma pessoa (ou objeto) de altura "alto" no ponto [x, z]:
   pés na linha yPe da tela (antes do palco), topo na linha yTopo; ang = de onde a câmera olha (0 = de +z); dx desloca na tela (m) */
export function enq([x, z], { alto = 1.68, yPe = 1300, yTopo = 560, mm = 35, ang = 0, dx = 0, sobe = 0, y0 = 0 } = {}) {
  const f = 960 * mm / 18, d = alto * f / (yPe - yTopo), cy = (yPe - 960) * d / f + y0;
  const px = x + Math.sin(ang) * d, pz = z + Math.cos(ang) * d, rx = Math.cos(ang), rz = -Math.sin(ang);
  return { pos: [px + rx * dx, cy + sobe, pz + rz * dx], alvo: [x + rx * dx, cy, z + rz * dx], mm };
}

/* sol (ou lua) com sombra macia, e luz de céu */
export function luzes(scene, { alvo = [0, 0, 0], area = 12 } = {}) {
  const sol = new THREE.DirectionalLight('#fff0d6', 3.0); sol.position.set(alvo[0] + 7, 11, alvo[2] + 8); sol.target.position.set(...alvo);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const s = sol.shadow.camera; s.left = s.bottom = -area; s.right = s.top = area; s.near = 1; s.far = 50; sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.02; sol.shadow.radius = 4;
  const hemi = new THREE.HemisphereLight('#cfe6ff', '#8a6a40', 1.1);
  scene.add(sol, sol.target, hemi);
  return { sol, hemi };
}
/* clima: 'dia' | 'noite' | 'nublado' */
export function clima(L, scene, modo) {
  scene.background = ceu(modo); scene.environment = null;
  if (modo === 'dia') { L.sol.color.set('#fff0d6'); L.sol.intensity = 3.0; L.hemi.color.set('#cfe6ff'); L.hemi.groundColor.set('#8a6a40'); L.hemi.intensity = 1.15; scene.fog.color.set('#d9dfe2'); scene.fog.density = 0.012; scene.userData.exposicao = 1.0; }
  if (modo === 'nublado') { L.sol.color.set('#e8e8ea'); L.sol.intensity = 0.9; L.hemi.color.set('#d4d8de'); L.hemi.groundColor.set('#6e6252'); L.hemi.intensity = 1.6; scene.fog.color.set('#bfc3c6'); scene.fog.density = 0.02; scene.userData.exposicao = 1.0; }
  if (modo === 'noite') { L.sol.color.set('#9fb8ff'); L.sol.intensity = 0.9; L.hemi.color.set('#6a84c0'); L.hemi.groundColor.set('#3a2c30'); L.hemi.intensity = 1.0; scene.fog.color.set('#18203a'); scene.fog.density = 0.02; scene.userData.exposicao = 1.35; }
  scene.userData.modo = modo;
}

/* bando de pardais: sprites (sempre de frente para a câmera), espelhados conforme a direção do voo na tela */
const _r = new THREE.Vector3(), _d = new THREE.Vector3();
export function bando(scene, n, tam = 0.26) {
  const T = texPardal(), aves = [];
  for (let i = 0; i < n; i++) {
    const mat = new THREE.SpriteMaterial({ map: T.pousado, alphaTest: 0.5, color: new THREE.Color(0.95, 0.95, 0.95), fog: true });
    const s = new THREE.Sprite(mat); s.scale.set(tam * 4 / 3, tam, 1); s.visible = false; scene.add(s);
    aves.push({ s, mat, dir: new THREE.Vector3(1, 0, 0), tam });
  }
  return {
    aves,
    esconder() { aves.forEach(a => a.s.visible = false); },
    /* estado: 'voo' | 'pousado' | 'cansado'; fase: batida de asa (s * freq); dir: direção do movimento no mundo */
    por(i, pos, { estado = 'voo', fase = 0, dir = [1, 0, 0], tam } = {}) {
      const a = aves[i]; a.s.visible = true; a.s.position.set(...pos); a.dir.set(...dir); if (tam) a.tam = tam;
      a.mat.map = estado === 'pousado' ? T.pousado : estado === 'cansado' ? (Math.floor(fase * 2) % 2 ? T.cansado : T.voo[1]) : T.voo[Math.floor(fase * 3) % 3];
    },
    atualizar(cam) {
      _r.setFromMatrixColumn(cam.matrixWorld, 0);
      for (const a of aves) if (a.s.visible) { const lado = a.dir.dot(_r) >= 0 ? 1 : -1; a.s.scale.set(lado * a.tam * 4 / 3, a.tam, 1); }
    },
  };
}

/* chama (sprite aditivo) */
let _ch = null;
export function texChama() {
  if (_ch) return _ch;
  const cv = tela(128, 256), c = cv.getContext('2d');
  const g = c.createRadialGradient(64, 190, 4, 64, 160, 120); g.addColorStop(0, 'rgba(255,250,210,1)'); g.addColorStop(0.25, 'rgba(255,200,80,0.95)'); g.addColorStop(0.55, 'rgba(255,90,20,0.6)'); g.addColorStop(1, 'rgba(160,20,0,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(64, 4); c.bezierCurveTo(10, 120, 0, 200, 64, 252); c.bezierCurveTo(128, 200, 118, 120, 64, 4); c.fill();
  _ch = textura(cv); return _ch;
}
export function chamas(grupo, n, { raio = 0.25, alto = 0.6, cor = 2.2 } = {}) {
  const lista = [];
  for (let i = 0; i < n; i++) { const m = new THREE.SpriteMaterial({ map: texChama(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: new THREE.Color(cor, cor, cor) });
    const s = new THREE.Sprite(m); s.center.set(0.5, 0.02); grupo.add(s); lista.push({ s, a: i * 2.39, r: raio * (0.3 + 0.7 * ((i * 0.618) % 1)) }); }
  return { lista, animar(t, k = 1) { for (const f of lista) { const fl = 0.75 + 0.25 * Math.sin(t * 13 + f.a * 3) + 0.15 * Math.sin(t * 29 + f.a);
    f.s.position.set(Math.cos(f.a + t * 0.8) * f.r, 0, Math.sin(f.a + t * 0.8) * f.r); f.s.scale.set(alto * 0.5 * k * fl, alto * k * fl, 1); f.s.visible = k > 0.02; } } };
}
/* faíscas */
export function faiscas(grupo, n) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ color: new THREE.Color(3, 1.6, 0.5), size: 0.035, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(g, m); grupo.add(pts);
  return { pts, animar(t, forca = 1) { for (let i = 0; i < n; i++) { const fase = ((t * 0.7 + i * 0.137) % 1), a = i * 2.4; const r = 0.05 + fase * 0.25 * forca;
    p[i * 3] = Math.cos(a) * r; p[i * 3 + 1] = fase * 1.4 * forca; p[i * 3 + 2] = Math.sin(a) * r; } g.attributes.position.needsUpdate = true; m.opacity = forca; pts.visible = forca > 0.02; } };
}

/* lanterna vermelha de papel com luz de verdade (halo pelo bloom) */
export function lanterna(scene, pos, { luz = 3, alcance = 7 } = {}) {
  const g = new THREE.Group(); g.position.set(...pos); scene.add(g);
  const papel = new THREE.MeshStandardMaterial({ color: '#d21e16', emissive: new THREE.Color('#ff3a1a'), emissiveIntensity: 2.4, roughness: 0.7 });
  const corpo = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), papel); corpo.scale.set(1, 0.85, 1); g.add(corpo);
  const ouro = new THREE.MeshStandardMaterial({ color: '#c9a23a', roughness: 0.4, metalness: 0.6 });
  for (const y of [0.17, -0.17]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 16), ouro); t.position.y = y; g.add(t); }
  for (let i = 0; i < 8; i++) { const fio = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.004, 4, 32, Math.PI), new THREE.MeshStandardMaterial({ color: '#7a0a06' })); fio.rotation.y = i * Math.PI / 8; fio.rotation.z = Math.PI / 2; fio.scale.set(0.85, 1, 1); g.add(fio); }
  const borla = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.04, 0.22, 8), new THREE.MeshStandardMaterial({ color: '#e0b030' })); borla.position.y = -0.32; g.add(borla);
  const cordao = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.3, 4), new THREE.MeshStandardMaterial({ color: '#222' })); cordao.position.y = 0.33; g.add(cordao);
  const pl = new THREE.PointLight('#ff6a3a', luz, alcance, 1.6); pl.position.y = -0.05; g.add(pl);
  return { g, papel, pl };
}

/* cartaz colado na parede: plano com textura de canvas, levemente ondulado */
export function cartaz(scene, cv, { w, h, pos, rot = 0 }) {
  const geo = new THREE.PlaneGeometry(w, h, 8, 8); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.004 * Math.sin(p.getX(i) * 9) * Math.cos(p.getY(i) * 7));
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: textura(cv), roughness: 0.75 })); m.position.set(...pos); m.rotation.y = rot; m.receiveShadow = true; scene.add(m); return m;
}
