/* Peças comuns aos takes 9 a 35: poses (sentado, de pé, aplaudindo), figurinos do resto do elenco e gotas de suor. */
import { THREE, sph, mixPose, clamp, ease } from '../../../nucleo/core.js';
import { boneco, FIGURINO } from '../pecas.js';

export const ELENCO = {
  voceGorro: { ...FIGURINO.voce, nome: 'voceGorro', gorro: '#6a6a70' },
  diretor: { nome: 'diretor', roupa: '#5d6066', manga: '#5d6066', colete: '#55585e', camisa: '#efece2', calca: '#4a4d52', penteado: 'lados', cabelo: '#9a978f', oculos: true, larg: 1.14, botoes: '#2a2a2a', sapato: '#1a1a1a' },
  oficialA: { nome: 'oficialA', roupa: '#3e4148', manga: '#3e4148', colete: '#373a40', camisa: '#e8e4da', calca: '#2e3035', penteado: 'curto', cabelo: '#3a2e26', bigode: '#3a2e26', larg: 1.05 },
  oficialB: { nome: 'oficialB', roupa: '#6a5f50', manga: '#6a5f50', golaAlta: '#5e5446', cinto: '#2a1f16', calca: '#3a352e', penteado: 'paraTras', cabelo: '#2a2420', botas: true, larg: 1.08 },
  orador: { nome: 'orador', roupa: '#6b4a30', manga: '#6b4a30', golaAlta: '#5e4028', placket: '#5e4028', bolsos: '#5e4028', bolsoG: true, aba: '#553a24', botoes: '#c9a447', cinto: '#2a1c12', calca: '#2e2a26', botas: true, penteado: 'curto', cabelo: '#2a211c', bigode: '#2a211c', larg: 1.06 },
  agente: { nome: 'agente', roupa: '#2e3035', manga: '#2e3035', casacoLongo: '#2e3035', cinto: '#141414', botoes: '#8a8a8a', calca: '#22242a', botas: true, quepe: '#2c4c8e', faixaQuepe: '#b01e24', larg: 1.1 },
};
const ROUPAS = ['#4d5866', '#6a5642', '#57603f', '#3f4a5c', '#70604e', '#5c4a52', '#45524a', '#7a6a58'];
const CABELOS = ['#2a211c', '#4a3626', '#1c1a19', '#6a5038', '#8a8780'];
/* operário/operária n (variação determinística) */
export function operario(n) {
  const r = ROUPAS[n % ROUPAS.length], mulher = n % 4 === 1;
  const o = { nome: 'op' + n, roupa: r, manga: r, calca: mulher ? '#e8c6a6' : ['#2b2c33', '#3a3530', '#2e3238'][n % 3], cabelo: CABELOS[n % CABELOS.length], larg: 0.98 + (n % 3) * 0.06 };
  if (mulher) { o.saia = r; o.lenco = ['#c9a23a', '#a8443a', '#7a8a9a'][n % 3]; }
  else { o.penteado = 'curto'; if (n % 3 === 0) o.bone = '#4a4a50'; if (n % 5 === 2) o.bigode = o.cabelo; if (n % 4 === 3) o.gorro = '#5a5a60'; }
  return boneco(o);
}

/* poses base. Mãos espalmadas viradas uma para a outra, à frente do peito. */
export const SENTADO = { bE: [-0.55, 0, 0.12], bD: [-0.55, 0, -0.12], cE: 0.95, cD: 0.95, mE: [0, 0, 0], mD: [0, 0, 0], pE: [-1.5, 0.06], pD: [-1.5, -0.06], jE: 1.5, jD: 1.5, tronco: [0, 0, 0], cabeca: [0, 0, 0], y: -0.17 };
export const DE_PE = { bE: [0, 0, 0.12], bD: [0, 0, -0.12], cE: 0.15, cD: 0.15, mE: [0, 0, 0], mD: [0, 0, 0], pE: [0, 0], pD: [0, 0], jE: 0, jD: 0, tronco: [0, 0, 0], cabeca: [0, 0, 0], y: 0 };
/* aplauso: f em ciclos (batidas); abre 0..1 */
export function aplauso(f, base = DE_PE, forca = 1) {
  const a = Math.pow(Math.abs(Math.sin(f * Math.PI)), 0.7) * forca; /* 0 = mãos juntas */
  return { ...base, bE: [-1.05, 0.0, -0.52 + a * 0.3], bD: [-1.05, 0.0, 0.52 - a * 0.3], cE: 1.15, cD: 1.15, mE: [0, 0, -0.5], mD: [0, 0, 0.5] };
}
export const sentadoAplaudindo = (f) => aplauso(f, SENTADO);
/* transição genérica */
export const mix = (a, b, u) => mixPose(a, b, ease(clamp(u)));

/* gotas de suor presas na cabeça de um boneco */
export function suor(b, n = 3) {
  const gs = []; const mat = new THREE.MeshToonMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.85 });
  for (let i = 0; i < n; i++) { const g = new THREE.Mesh(new THREE.SphereGeometry(b.R * 0.07, 12, 10), mat); g.scale.set(0.8, 1.3, 0.6); b.hd.add(g); gs.push(g); }
  return (t, vis = true) => gs.forEach((g, i) => { g.visible = vis; const f = (t * 0.6 + i / n) % 1; const R = b.R; const x = [-0.68, 0.68, 0.12, -0.3][i % 4] * R; const y = R * (1.55 - f * 0.75);
    g.position.set(x, y, Math.sqrt(Math.max(0, 1.04 * R * R - x * x - (y - 0.95 * R) ** 2)) * 0.95 + R * 0.03); });
}
export { boneco };
