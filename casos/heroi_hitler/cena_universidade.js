/* Átrio da universidade em Munique (fevereiro de 1943). Um só cenário: piso de mármore, colunas, balcão no alto, janelões.
   P23: os dois irmãos jogam panfletos do balcão; P24: os panfletos caem e uma estudante pega um;
   P25: os dois são levados por dois homens de casaco (de costas, sem emblema); P26: o calendário da parede vai de 18 a 22.
   Os nomes deles não aparecem; nada de piada. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { recorte, bracoAte, figurante } from './recortes.js';
import { plano, suave } from './luz.js';
import * as E from './elenco.js';
import { caixaEm, emissor, piscar, lerp, pendente, calendario, texDe, tela } from './objetos.js';

const ALT = 4.0; /* altura do balcão */
let U = null;
function folhaTex() {
  const cv = tela(256, 360), c = cv.getContext('2d'); c.fillStyle = '#f6f1e4'; c.fillRect(0, 0, 256, 360);
  c.fillStyle = '#2a2a2a'; for (let i = 0; i < 16; i++) c.fillRect(24, 40 + i * 19, 150 + ((i * 37) % 60), 7);
  return texDe(cv);
}
function montar() {
  if (U) return U;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0a0a0c');
  const caixa = caixaEm(scene), r = T.rng(88);
  const mar = T.material(T.repetir(T.marmore(105, '#d9d2c4'), 3, 3), { roughness: 0.22 });
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), T.material(T.repetir(T.xadrez(59), 7, 7), { roughness: 0.25 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; scene.add(piso);
  const parede = T.material(T.repetir(T.marmore(106, '#cbbf9e'), 3, 2), { roughness: 0.4 });
  caixa(14, 10, 0.3, parede, 0, 5, -5); for (const s of [-1, 1]) caixa(0.3, 10, 14, parede, s * 6, 5, 0);
  caixa(14, 0.3, 14, T.material(T.repetir(T.rebocoClaro(61, '#d8ccb0'), 4, 4)), 0, 10, 0);
  /* janelões altos no fundo: luz de inverno */
  for (const x of [-3.6, 0, 3.6]) { const j = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 3.6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#dfe8f4').multiplyScalar(0.75) })); j.position.set(x, 6.8, -4.84); scene.add(j);
    caixa(0.08, 3.6, 0.06, new THREE.MeshStandardMaterial({ color: '#3a3a40' }), x, 6.8, -4.8); caixa(2.0, 0.08, 0.06, new THREE.MeshStandardMaterial({ color: '#3a3a40' }), x, 6.8, -4.8); }
  /* colunas e balcão com balaustrada */
  for (const x of [-4.2, -1.4, 1.4, 4.2]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, ALT, 28), mar); c.position.set(x, ALT / 2, -1.6); c.castShadow = c.receiveShadow = true; scene.add(c); caixa(0.9, 0.3, 0.9, mar, x, ALT - 0.15, -1.6); }
  caixa(12, 0.3, 3.4, mar, 0, ALT + 0.15, -3.3);
  for (let x = -5.6; x <= 5.6; x += 0.3) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.8, 10), mar); b.position.set(x, ALT + 0.7, -1.7); b.castShadow = true; scene.add(b); }
  caixa(12, 0.12, 0.3, mar, 0, ALT + 1.16, -1.7);
  /* luz: lustres fortes e a luz fria das janelas */
  pendente(scene, -2.8, 7.2, 1.2, 10, { k: 18, alcance: 14, angulo: 1.0 }); pendente(scene, 2.8, 7.2, 1.2, 10, { k: 18, alcance: 14, angulo: 1.0, sombra: false });
  const jan = new THREE.DirectionalLight('#dfe8ff', 1.6); jan.position.set(-2, 9, -3); jan.target.position.set(0, 0, 2); scene.add(jan, jan.target);
  scene.add(new THREE.HemisphereLight('#a8a090', '#2a2418', 1.2));
  const frente = new THREE.PointLight('#ffe2c0', 14, 16, 1.3); frente.position.set(0.5, 3.0, 5.5); scene.add(frente);
  const balc = new THREE.SpotLight('#ffe2c0', 25, 10, 0.5, 0.5, 1.2); balc.position.set(0, 6.5, 2.5); balc.target.position.set(0, ALT + 1, -1.9); scene.add(balc, balc.target);
  /* calendário na coluna da direita, na altura dos olhos */
  const cals = {}; for (const d of [18, 19, 20, 21]) cals[d] = calendario(d, false); cals[22] = calendario(22, true);
  const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.52), new THREE.MeshStandardMaterial({ map: cals[18], roughness: 0.7, emissive: '#ffffff', emissiveMap: cals[18], emissiveIntensity: 0.12 })); cal.position.set(4.2, 1.7, -1.23); scene.add(cal);
  const folhaVirando = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.52), new THREE.MeshStandardMaterial({ map: cals[18], roughness: 0.7, side: THREE.DoubleSide })); folhaVirando.geometry.translate(0, -0.26, 0); folhaVirando.position.set(4.2, 1.96, -1.22); scene.add(folhaVirando);
  /* panfletos */
  const ft = folhaTex(), folhas = []; for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.21), new THREE.MeshStandardMaterial({ map: ft, side: THREE.DoubleSide, roughness: 0.7 })); m.castShadow = true; scene.add(m);
    folhas.push({ m, x0: -1.6 + r() * 3.2, z0: -1.9 + r() * 0.3, x1: -3 + r() * 6, z1: -0.8 + r() * 4.2, a: r() * 6, d: r() * 0.9, rot: r() * 3 }); }
  /* gente: os irmãos no balcão; estudantes no átrio; os dois homens de casaco */
  const irmao = recorte(E.IRMAO, { altura: 1.78, res: 1.4 }), irma = recorte(E.IRMA, { altura: 1.66, res: 1.4 });
  const irmaoC = recorte({ ...E.IRMAO, costas: true }, { altura: 1.78, res: 1.2 }), irmaC = recorte({ ...E.IRMA, costas: true }, { altura: 1.66, res: 1.2 });
  const agentes = E.AGENTES.map(o => recorte({ ...o, costas: true }, { altura: 1.82, res: 1.2 }));
  const estudantes = [0, 1, 2, 3, 4].map(i => { const o = { ...figurante(600 + i), cabelo: i === 0 ? 'longo' : ['curto', 'repartido', 'bone', 'curto'][i % 4], roupa: i === 0 ? 'casaco' : ['casaco', 'terno', 'sueter', 'colete'][i % 4], velho: false, barba: false }; if (i === 0) o.corRoupa = '#7a3a2a';
    const rr = recorte(o, { altura: 1.64 + (i % 3) * 0.06, res: i === 0 ? 1.4 : 1.0 }); rr.mesh.position.set([0.6, -2.4, 2.6, -1.2, 3.4][i], 0, [1.6, 0.6, 0.2, 2.8, 2.2][i]); scene.add(rr.mesh); return { o, r: rr, f: i * 0.6 }; });
  const folhaMao = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.21), new THREE.MeshStandardMaterial({ map: ft, side: THREE.DoubleSide, roughness: 0.7, emissive: '#ffffff', emissiveMap: ft, emissiveIntensity: 0.1 })); scene.add(folhaMao);
  for (const m of [irmao.mesh, irma.mesh, irmaoC.mesh, irmaC.mesh, ...agentes.map(a => a.mesh)]) scene.add(m);
  U = { scene, irmao, irma, irmaoC, irmaC, agentes, estudantes, folhas, folhaMao, cal, cals, folhaVirando,
    visual: { exposicao: 0.85, bloom: { forca: 0.5, raio: 0.5, limiar: 1.1 }, vinheta: 0.5 } };
  return U;
}
const desenha = (r, a, t, f = 0) => { const q = Math.floor(t * 15); if (r._q === q) return; r._q = q; r.redesenhar({ piscar: piscar(t, f), ...a }); };
/* tempo do roteiro em que os panfletos são jogados */
const T0 = 45.1;
function base(U, t, m) {
  const levados = m === 'levados';
  U.irmao.mesh.visible = U.irma.mesh.visible = !levados && m !== 'cal'; U.irmaoC.mesh.visible = U.irmaC.mesh.visible = levados; U.agentes.forEach(a => a.mesh.visible = levados);
  U.irmao.mesh.position.set(-0.45, ALT + 0.3, -1.85); U.irma.mesh.position.set(0.35, ALT + 0.3, -1.85);
  /* panfletos: saem das mãos no balcão e planam até o chão, girando; ficam no chão depois */
  U.folhas.forEach(f => { const u = Math.min(1, Math.max(0, (t - T0 - f.d) / 2.2)), w = suave(u);
    f.m.visible = t > T0 + f.d - 0.05; f.m.position.set(lerp(f.x0, f.x1, w) + 0.25 * Math.sin(u * 9 + f.a) * (1 - u), lerp(ALT + 1.4, 0.006, u * u * 0.4 + w * 0.6), lerp(f.z0, f.z1, w));
    f.m.rotation.set(u >= 1 ? -Math.PI / 2 : u * 7 + f.a, u >= 1 ? 0 : u * 5, f.rot); });
  U.estudantes.forEach((s, i) => desenha(s.r, { braco: [0.12, 0.05, 0.12, 0.05], olhar: Math.sin(i * 2) * 0.5 }, t, s.f));
  U.folhaMao.visible = false;
  U.cal.material.map = U.cal.material.emissiveMap = U.cals[18]; U.folhaVirando.visible = false;
}
/* P23: os dois no balcão jogam os panfletos para o alto */
const p23 = plano(23, montar, { pos: [0.2, 2.4, 4.6], alvo: [0, 4.6, -2.0], mm: 28 }, (U, t, tl) => {
  base(U, t, 'balcao');
  const jog = (k) => { const u = ((t - T0 + k * 0.3) % 0.9 + 0.9) % 0.9 / 0.9; const s = Math.sin(u * Math.PI); return [...bracoAte(-1, 140 - 40 * s, 400 - 160 * s), ...bracoAte(1, 360 + 40 * s, 400 - 160 * s)]; };
  desenha(U.irmao, { braco: jog(0), maoE: 'aberta', maoD: 'aberta', olhar: 0.3 }, t); desenha(U.irma, { braco: jog(1), olhar: -0.3 }, t, 0.7);
});
/* P24: no átrio, os panfletos caem; a estudante de casaco vermelho pega um e lê */
const p24 = plano(24, montar, { pos: [1.4, 1.5, 4.4], alvo: [0.5, 1.4, 1.0], mm: 30 }, (U, t, tl) => {
  base(U, t, 'balcao');
  const s = U.estudantes[0], u = suave((tl - 0.4) / 0.6);
  desenha(s.r, { braco: [0.12, 0.05, ...bracoAte(1, lerp(330, 300, u), lerp(620, 420, u))], olhar: u > 0.7 ? -0.2 : 0.5, frente: true }, t, s.f);
  U.folhaMao.visible = true; const p = s.r.mesh.position; U.folhaMao.position.set(p.x + 0.07, lerp(0.02, 1.0, u), p.z + 0.08); U.folhaMao.rotation.set(lerp(-Math.PI / 2, -0.3, u), 0, 0);
});
/* P25: os dois saem do átrio de costas, cada um com um homem de casaco ao lado */
const p25 = plano(25, montar, { pos: [0, 1.6, 5.0], alvo: [0, 1.3, -1.0], mm: 30 }, (U, t, tl) => {
  base(U, t, 'levados');
  const z = 1.6 - tl * 0.55;
  U.irmaoC.mesh.position.set(-0.75, 0, z); U.agentes[0].mesh.position.set(-1.2, 0, z + 0.15);
  U.irmaC.mesh.position.set(0.55, 0, z - 0.1); U.agentes[1].mesh.position.set(1.0, 0, z + 0.05);
  [U.irmaoC, U.irmaC, ...U.agentes].forEach((r, i) => { r.mesh.position.y = 0.02 * Math.abs(Math.sin(t * 5 + i)); });
  desenha(U.agentes[0], { braco: [0.12, 0.05, ...bracoAte(1, 420, 420)] }, t); desenha(U.agentes[1], { braco: [...bracoAte(-1, 80, 420), 0.12, 0.05] }, t);
  desenha(U.irmaoC, { braco: [0.12, 0.05, 0.12, 0.05] }, t); desenha(U.irmaC, { braco: [0.12, 0.05, 0.12, 0.05] }, t);
  /* as outras pessoas olham para eles */
  U.estudantes.forEach((s, i) => { s.r.mesh.visible = true; });
});
/* P26: close no calendário da coluna: as folhas viram de 18 a 22; o 22 é vermelho */
const p26 = plano(26, montar, { pos: [4.2, 1.72, -0.15], alvo: [4.2, 1.7, -1.23], mm: 35 }, (U, t, tl) => {
  base(U, t, 'cal');
  const passo = 0.36, k = Math.min(4, Math.floor(tl / passo)), u = (tl - k * passo) / passo, dia = 18 + k;
  U.cal.material.map = U.cal.material.emissiveMap = U.cals[Math.min(22, dia + (k < 4 ? 1 : 0))];
  if (k < 4) { U.folhaVirando.visible = true; U.folhaVirando.material.map = U.cals[dia]; U.folhaVirando.rotation.set(-suave(u) * Math.PI * 0.95, 0, 0); U.folhaVirando.position.z = -1.21 + 0.01; }
});
export const planos = [p23, p24, p25, p26];
