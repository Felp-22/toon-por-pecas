/* Duda de frente, com copo e canudo. A mão do copo é própria: quatro dedos dão a volta pela frente do copo. */
import { THREE } from '../../nucleo/core.js'; import { ELENCO } from '../steph-01/estilo.js';
import { personagem, V, Mx, me, esf, cil, cap, anel, caixa, G } from '../steph-01/pecas.js';
export function montarDuda(cena) {
  const d = personagem('voce', ELENCO.voce), U = d.userData; cena.add(d);
  const X = 0.78, Y = 2.96, Z = 0.98;
  U.pose({ maos: [[-0.95, 1.8, 0.35], [X + 0.27, Y - 0.12, Z - 0.1]], cot: [[-1, -0.5, -0.3], [1, -0.75, 0.1]], cab: [0.0, 0, 0.06], tronco: [0, 0, -0.02] });
  U.exp({ pal: [0.24, 0.0], olhar: [0, 0], sobr: [0, 0.07, 0], boca: { ab: 0, so: 0.85, to: 0.55 } });
  const pele = Mx({ color: ELENCO.voce.pele, roughness: 0.55, sheen: 0.4, sheenColor: '#ff8a66', sheenRoughness: 0.5 });
  const mao = U.tronco.children.filter(o => o.isGroup && o.children.length === 7)[1]; mao.children.slice(1, 6).forEach(o => (o.visible = false));
  const c = G(d, [X, Y, Z], [0.06, 0, 0.07]);
  const vidro = Mx({ color: '#ffffff', transparent: true, opacity: 0.14, roughness: 0.08, clearcoat: 1, depthWrite: false });
  me(cil(0.235, 0.18, 0.62), Mx({ color: '#8fd420', roughness: 0.18, clearcoat: 0.8, emissive: '#4f9a00', emissiveIntensity: 0.3 }), c, [0, -0.02, 0]);
  const cp = me(cil(0.285, 0.205, 0.86), vidro, c, [0, 0.06, 0]); cp.geometry = new THREE.CylinderGeometry(0.285, 0.205, 0.86, 64, 1, true); cp.castShadow = false; me(anel(0.285, 0.02), Mx({ color: '#ffffff', roughness: 0.15, clearcoat: 1 }), c, [0, 0.49, 0], [Math.PI / 2, 0, 0]);
  const gelo = Mx({ color: '#fff6e0', roughness: 0.1, clearcoat: 1 }); me(caixa(0.17, 0.17, 0.17, 0.04), gelo, c, [-0.09, 0.32, 0.08], [0.4, 0.5, 0.2]); me(caixa(0.16, 0.16, 0.16, 0.04), gelo, c, [0.1, 0.31, 0.02], [0.2, 0.9, 0.5]);
  const canudo = new THREE.CatmullRomCurve3([V(0.08, -0.2, 0), V(-0.05, 0.4, 0.03), V(-0.1, 0.66, 0.05), V(-0.16, 0.76, 0.05), V(-0.3, 0.82, 0.03)], false, 'catmullrom', 0.3);
  me(new THREE.TubeGeometry(canudo, 60, 0.042, 16), Mx({ color: '#17b8ad', roughness: 0.3, clearcoat: 0.5 }), c);
  for (let i = 0; i < 4; i++) { const y = 0.14 - i * 0.125, R = 0.262 - i * 0.008 + 0.025, P = []; for (let k = 0; k <= 14; k++) { const a = -0.25 + (2.2 - i * 0.07) * k / 14; P.push(V(Math.cos(a) * R, y, Math.sin(a) * R)); } me(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 40, 0.066, 18), pele, c); me(esf(0.066, 20, 14), pele, c, P[14].toArray()); me(esf(0.066, 20, 14), pele, c, P[0].toArray()); }
  me(esf(0.2), pele, c, [0.33, -0.05, -0.04], null, [0.75, 1.3, 0.95]);
  return { cam: { at: [0.1, 4.12, 0], px: 545, sx: 540, sy: 960, pitch: 0.03 }, luz: { dir: [-0.6, 0.62, 1], i: 2.5, cor: '#ffe2cc', ceu: '#ffe0ec', chao: '#e08ab0', h: 1.5, contra: ['#ffd0e6', 1.0], area: 6, raio: 2.2 } };
}
