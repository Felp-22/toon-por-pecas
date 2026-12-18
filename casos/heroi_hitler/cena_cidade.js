/* A rua do prédio da família. Um só cenário de rua, em duas épocas:
   P17 (1939, noite): holofotes cruzam o céu e as janelas se apagam uma a uma (blecaute).
   P27-P29 (1944, dia, com escombros): a fila de meninos e velhos; seu pai ao lado de um menino de dezesseis;
   o homem da mesa entrega um fuzil velho ao seu pai. Ninguém usa braçadeira, emblema ou farda reconhecível. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { recorte, bracoAte, figurante } from './recortes.js';
import { plano, suave } from './luz.js';
import * as E from './elenco.js';
import { caixaEm, emissor, piscar, lerp } from './objetos.js';

let C = null;
function montar() {
  if (C) return C;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0a1022');
  const caixa = caixaEm(scene), r = T.rng(77);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(14, 60), T.material(T.repetir(T.paralelepipedo(3), 6, 24), { roughness: 0.8 })); chao.rotation.x = -Math.PI / 2; chao.position.set(0, 0, -10); chao.receiveShadow = true; scene.add(chao);
  for (const s of [-1, 1]) caixa(2.2, 0.16, 60, T.material(T.repetir(T.rebocoClaro(81, '#8a8478'), 1, 20)), s * 5.0, 0.08, -10);
  /* prédios dos dois lados: 4 andares, janelas com luz própria (apagáveis) */
  const janelas = [], fachadas = [];
  for (const s of [-1, 1]) for (let b = 0; b < 5; b++) {
    const z = 4 - b * 8, cor = ['#8a5a3a', '#7a6a4a', '#9a6a4a', '#6a5a4a', '#8a6a5a'][(b + (s > 0 ? 2 : 0)) % 5];
    const f = caixa(4, 13, 7.6, T.material(T.repetir(T.rebocoPredio({ base: cor, seed: 90 + b + (s > 0 ? 10 : 0) }), 2, 4)), s * 8.1, 6.5, z); fachadas.push(f);
    caixa(0.3, 0.3, 7.7, new THREE.MeshStandardMaterial({ color: '#3a2a20' }), s * 6.0, 12.8, z);
    for (let a = 0; a < 4; a++) for (let k = 0; k < 3; k++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.5), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
      m.position.set(s * 6.08, 2.2 + a * 3, z - 2.4 + k * 2.4); m.rotation.y = -s * Math.PI / 2; scene.add(m);
      caixa(0.12, 0.1, 1.2, new THREE.MeshStandardMaterial({ color: '#d8d0c0' }), s * 6.06, 1.42 + a * 3, z - 2.4 + k * 2.4);
      janelas.push({ m, apaga: r(), quente: new THREE.Color('#ffc874').multiplyScalar(1.6 + r()), dia: new THREE.Color('#2a3440').multiplyScalar(0.8 + 0.4 * r()) });
    }
  }
  /* postes */
  const postes = []; for (const z of [2, -8, -18]) for (const s of [-1, 1]) {
    caixa(0.12, 4.2, 0.12, new THREE.MeshStandardMaterial({ color: '#1a1a1e', metalness: 0.6, roughness: 0.4 }), s * 4.6, 2.1, z);
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), emissor('#ffe2b0', 6)); l.position.set(s * 4.6, 4.3, z); scene.add(l);
    const p = new THREE.PointLight('#ffcf98', 20, 12, 1.6); p.position.set(s * 4.6, 4.1, z); scene.add(p); postes.push({ l, p });
  }
  /* holofotes antiaéreos: cones de luz no céu */
  const feixes = []; for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(); g.position.set(-14 + i * 9, 0, -40 - (i % 2) * 8); scene.add(g);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 0.15, 70, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#cfe0ff', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    cone.position.y = 35; g.add(cone); feixes.push({ g, f: i * 1.7 });
  }
  const lua = new THREE.DirectionalLight('#8aa0d8', 0.9); lua.position.set(-10, 30, 10); scene.add(lua);
  const sol = new THREE.DirectionalLight('#ffe8c8', 0); sol.position.set(3, 30, 12); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, far: 80 }); sol.target.position.set(0, 0, -4); scene.add(sol, sol.target);
  const hemi = new THREE.HemisphereLight('#9ab0d0', '#3a3028', 0.5); scene.add(hemi);
  const enche = new THREE.PointLight('#fff0dc', 0, 14, 1.2); enche.position.set(0.5, 2.8, 1.5); scene.add(enche);
  /* escombros (1944): pilhas de tijolo e vigas, e um prédio sem o topo */
  const entulho = new THREE.Group(); scene.add(entulho); const ce = caixaEm(entulho), tij = T.material(T.tijolo(107));
  for (let i = 0; i < 70; i++) { const s = i % 2 ? -1 : 1, b = ce(0.3 + r() * 0.6, 0.2 + r() * 0.4, 0.3 + r() * 0.5, i % 5 ? tij : new THREE.MeshStandardMaterial({ color: '#5a4a3a' }), s * (3.4 + r() * 1.2), 0.1 + r() * 0.5, -6 - r() * 10); b.rotation.set(r(), r(), r()); }
  for (let i = 0; i < 4; i++) { const v = ce(0.2, 0.2, 3, new THREE.MeshStandardMaterial({ color: '#3a2a1a' }), -3.6 + i * 0.3, 0.6 + i * 0.2, -9 - i); v.rotation.set(0.4, 0.3 * i, 0.5); }
  /* a fila de 1944: meninos e velhos; seu pai é o 4º, o menino de dezesseis o 5º */
  const fila = []; const tipos = [figurante(501), { ...E.MENINO16, seed: 502, corBone: '#4a3a2a' }, { ...figurante(503), velho: true, corCabelo: '#c8c4bc' }, E.AVO, E.MENINO16, { ...figurante(506), velho: true, corCabelo: '#a7a49b', barba: true }, { ...E.MENINO16, seed: 507, cabelo: 'curto', corCabelo: '#3d2b1f' }];
  tipos.forEach((o, i) => { const h = o === E.AVO ? 1.7 : (o.velho ? 1.68 : 1.62); const rr = recorte(o, { altura: h, res: o === E.AVO || o === E.MENINO16 ? 1.5 : 1.0 }); rr.mesh.position.set(-3.0 + i * 0.85, 0.16, -4.5); scene.add(rr.mesh); fila.push({ o, r: rr, f: i * 0.41 }); });
  /* mesa do homem que distribui, com fuzis velhos encostados */
  const mesa = new THREE.Group(); mesa.position.set(3.6, 0.16, -3.2); scene.add(mesa); const cm = caixaEm(mesa), mad = T.material(T.madeira(41, [90, 60, 34]));
  cm(1.4, 0.05, 0.7, mad, 0, 0.78, 0); for (const [x, z] of [[-0.64, -0.3], [0.64, -0.3], [-0.64, 0.3], [0.64, 0.3]]) cm(0.05, 0.78, 0.05, mad, x, 0.39, z);
  const fuzil = () => { const g = new THREE.Group(); const c2 = caixaEm(g); c2(0.05, 0.05, 1.0, new THREE.MeshStandardMaterial({ color: '#2a2a2e', metalness: 0.7, roughness: 0.5 }), 0, 0, 0.2); c2(0.07, 0.11, 0.42, new THREE.MeshStandardMaterial({ color: '#6a4424', roughness: 0.6 }), 0, -0.03, -0.45); return g; };
  for (let i = 0; i < 4; i++) { const f = fuzil(); f.position.set(-0.4 + i * 0.25, 0.84, 0); f.rotation.set(0, 0.2, Math.PI / 2); mesa.add(f); }
  const dist = recorte(E.DISTRIBUIDOR, { altura: 1.76, res: 1.4 }); dist.mesh.position.set(3.6, 0.16, -3.75); scene.add(dist.mesh);
  const fuzilMao = fuzil(); scene.add(fuzilMao);
  C = { scene, enche, janelas, postes, feixes, lua, sol, hemi, entulho, fila, dist, fuzilMao, fachadas, visual: { exposicao: 1.0, bloom: { forca: 0.8, raio: 0.6, limiar: 0.9 }, vinheta: 0.5 } };
  return C;
}
const ceuNoite = new THREE.Color('#0a1022'), ceuDia = new THREE.Color('#8aa6c4');
function epoca(C, dia) {
  C.scene.background = dia ? ceuDia : ceuNoite; C.scene.fog = dia ? new THREE.Fog('#a8b4c0', 18, 60) : null;
  C.sol.intensity = dia ? 2.8 : 0; C.lua.intensity = dia ? 0 : 0.9; C.hemi.intensity = dia ? 2.0 : 0.5; C.enche.intensity = dia ? 10 : 0;
  C.postes.forEach(p => { p.p.intensity = dia ? 0 : 20; p.l.visible = !dia; });
  C.feixes.forEach(f => f.g.visible = !dia); C.entulho.visible = dia;
  C.fila.forEach(p => p.r.mesh.visible = dia); C.dist.mesh.visible = dia; C.fuzilMao.visible = dia;
  if (dia) C.janelas.forEach(j => j.m.material.color.copy(j.dia));
}
function rede(p, a, t) { const q = Math.floor(t * 15); if (p._q === q) return; p._q = q; p.r.redesenhar({ piscar: piscar(t, p.f || 0), ...a }); }
/* P17: câmera alta olhando a rua; as janelas apagam em sequência e os feixes varrem o céu */
const p17 = plano(17, montar, { pos: [0, 9, 12], alvo: [0, 5.5, -16], mm: 24 }, (C, t, tl) => {
  epoca(C, false);
  C.feixes.forEach(f => f.g.rotation.set(0.25 * Math.sin(t * 0.6 + f.f), 0, 0.45 * Math.sin(t * 0.8 + f.f)));
  const u = suave((tl - 0.4) / 1.5);
  C.janelas.forEach(j => j.m.material.color.copy(j.apaga < u ? new THREE.Color('#050608') : j.quente));
  C.postes.forEach(p => { p.p.intensity = 20 * (1 - u); p.l.visible = u < 0.95; });
});
function fila(C, t, tl) { epoca(C, true); C.fila.forEach((p, i) => { p.r.mesh.position.y = 0.16; rede(p, { braco: [0.12, 0.05, 0.12, 0.05], olhar: 0.3 * Math.sin(i), boca: 0 }, t); }); if (!C.dist.ok) { C.dist.ok = 1; C.dist.redesenhar({ braco: [0.12, 0.05, 0.12, 0.05] }); } C.fuzilMao.position.set(3.4, 1.0, -3.2); C.fuzilMao.rotation.set(0, 0.2, Math.PI / 2); }
/* P27: a fila inteira, de frente, câmera desliza de lado */
const p27 = plano(27, montar, { pos: [0.6, 1.6, 2.6], alvo: [0.0, 1.2, -4.5], mm: 26 }, (C, t, tl) => fila(C, t, tl), {
  mover(c, tl, t, M) { const u = suave(tl / (M.fim - M.ini)); c.fov = 2 * Math.atan(18 / 26) * 180 / Math.PI; c.position.set(lerp(-1.6, 1.0, u), 1.55, 2.4); c.lookAt(lerp(-1.2, 0.8, u), 1.2, -4.5); } });
/* P28: o menino de dezesseis e seu pai lado a lado, o menino engole seco, seu pai olha para ele */
const p28 = plano(28, montar, { pos: [0.4, 1.4, -2.3], alvo: [0.4, 1.3, -4.5], mm: 32 }, (C, t, tl) => {
  fila(C, t, tl);
  const avo = C.fila[3], men = C.fila[4]; avo.o.humor = 'preocupada';
  rede(avo, { braco: [0.12, 0.05, ...bracoAte(1, 470, 380)], olhar: 1 }, t); rede(men, { braco: [0.12, 0.05, 0.12, 0.05], olhar: tl > 1.2 ? -1 : 0, boca: 0 }, t);
});
/* P29: o homem da mesa estende um fuzil velho e seu pai pega */
const p29 = plano(29, montar, { pos: [2.6, 1.55, -0.6], alvo: [2.0, 1.15, -4.2], mm: 30 }, (C, t, tl) => {
  fila(C, t, tl);
  const avo = C.fila[3]; avo.r.mesh.position.set(2.1, 0.16, -3.85);
  const u = suave((tl - 0.3) / 0.9);
  C.fuzilMao.position.set(lerp(3.2, 2.45, u), lerp(0.95, 1.05, u), -3.6); C.fuzilMao.rotation.set(0, Math.PI / 2, lerp(Math.PI / 2, 0.5, u));
  const q = Math.floor(t * 15);
  if (C.dist._q !== q) { C.dist._q = q; C.dist.ok = 1; C.dist.redesenhar({ braco: [...bracoAte(-1, lerp(200, 40, u), 560), 0.12, 0.05], olhar: -1, piscar: piscar(t) }); }
  rede(avo, { braco: [0.12, 0.05, ...bracoAte(1, lerp(330, 470, u), lerp(620, 520, u))], olhar: 0.8 }, t);
});
export const planos = [p17, p27, p28, p29];
