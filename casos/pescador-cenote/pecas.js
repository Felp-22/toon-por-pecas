/* Peças do caso pescador-cenote: o mundo em corte lateral e os personagens, montados por peças 2D.
   Coordenadas do mundo em PLANO.md (chão em y = 0, água do cenote em y = -2,2). */
import { THREE, lerp, clamp } from '../../nucleo/core.js';
import { forma, circulo, retangulo, traco, pontosCirculo, pontosRet, suavizar, recortarY } from '../../nucleo/plano2d.js';
import { C } from './estilo.js';

export const AGUA_Y = -2.2;
let semente = 11; const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const at = (o, x, y, z = 0, rot = 0, s = 1) => { o.position.set(x, y, z); o.rotation.z = rot; o.scale.setScalar(s); return o; };
const fino = { largura: 4 }, finissimo = { largura: 3 };
/* stencil: água e túnel marcam 1; luzes e raios só aparecem onde há 1 */
const marcarStencil = (g) => { const m = g.userData.malha.material; Object.assign(m, { stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp, stencilFunc: THREE.AlwaysStencilFunc }); };
export const soNaAgua = (g) => g.traverse(o => { if (o.material) Object.assign(o.material, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.KeepStencilOp }); });

/* ---------- cavidade do cenote (sino) e túnel ---------- */
export const PAREDE_CENOTE = [[-2.6, 0], [-2.75, -0.8], [-2.9, -1.6], [-3.3, -2.6], [-3.9, -3.6], [-4.5, -5.0], [-4.9, -6.8], [-5.0, -8.6], [-4.7, -10.4], [-4.1, -12.0], [-3.2, -13.3], [-1.8, -14.0], [0.2, -14.3], [2.4, -14.2], [4.6, -13.9], [6.6, -13.3], [7.8, -12.5], [8.5, -11.6]];
export const PAREDE_DIREITA = [[8.7, -10.5], [8.9, -9.4], [8.7, -7.8], [8.1, -6.2], [7.2, -4.6], [6.0, -3.2], [4.9, -2.0], [4.4, -1.0], [4.2, 0]];
export const FENDA = { x: 8.6, y: -11.05 };
export const TUNEL_TOPO = [[8.7, -10.5], [9.5, -10.25], [10.2, -10.75], [11.0, -10.45], [11.8, -11.1], [12.7, -10.9], [13.5, -11.6], [14.6, -11.4], [15.6, -12.2], [17, -12.0]];
export const TUNEL_BASE = [[17, -13.4], [15.8, -13.5], [14.8, -12.9], [13.6, -13.0], [12.8, -12.5], [11.9, -12.7], [11.0, -12.1], [10.1, -12.4], [9.3, -11.9], [8.5, -11.6]];
export const PEDRAS = [[-1.5, -13.75, 0.95, 0.62], [1.6, -13.85, 1.15, 0.7], [4.4, -13.45, 0.85, 0.6]];

function irregular(rx, ry, n, amp) { return Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, k = 1 + (rnd() - 0.5) * amp; return [Math.cos(a) * rx * k, Math.sin(a) * ry * k]; }); }

export function mundo() {
  const g = new THREE.Group();
  /* céu e morros */
  g.add(at(forma([[-60, 0], [80, 0], [80, 40], [-60, 40]], C.ceuAlto, { contorno: false, degrade: [[0, C.ceuBaixo], [14, C.ceuAlto]] }), 0, 0, 0));
  const morro = (x0, x1, h, cor, z) => { const p = [[x0, -0.5]]; for (let x = x0; x <= x1; x += 1.5) p.push([x, h * (0.55 + 0.45 * Math.sin(x * 0.21 + h) * Math.sin(x * 0.07))]); p.push([x1, -0.5]); g.add(at(forma(p, cor, { contorno: false }), 0, 0, z)); };
  morro(-60, 80, 3.2, C.morroLonge, 0.2); morro(-60, 80, 1.8, C.morroPerto, 0.3);
  /* mata (atrás dos personagens) */
  const arvore = (x, s, z = 1) => { const a = new THREE.Group(); a.add(at(retangulo(0.32, 2.4, C.tronco, { contorno: fino }), 0, 1.2, 0));
    [[0, 3.0, 1.15, C.copaEscura], [-0.7, 2.5, 0.85, C.copa], [0.75, 2.6, 0.9, C.copa], [0.1, 3.35, 0.8, C.copaClara]].forEach(([cx, cy, r, c], i) => a.add(at(forma(irregular(r, r * 0.85, 14, 0.12).map(([px, py]) => [px, py]), c, { contorno: fino }), cx, cy, 0.01 * (i + 1))));
    g.add(at(a, x, 0, z, 0, s)); };
  const palmeira = (x, s, z = 1) => { const a = new THREE.Group(); const tr = suavizar([[0, 0], [0.15, 1.5], [0.05, 3.0]], 6, false); a.add(traco(tr, { cor: C.tronco, largura: 14 }));
    for (let k = 0; k < 6; k++) { const ang = -0.3 + k * (Math.PI + 0.6) / 5; const f = [[0, 0], [Math.cos(ang) * 0.8, Math.sin(ang) * 0.3 + 0.25], [Math.cos(ang) * 1.6, Math.sin(ang) * 0.5 - 0.15], [Math.cos(ang) * 0.8, Math.sin(ang) * 0.3 + 0.05]]; a.add(at(forma(f, k % 2 ? C.copa : C.copaClara, { contorno: fino }), 0.05, 3.0, 0.02 + k * 0.001)); }
    g.add(at(a, x, 0, z, 0, s)); };
  [-16, -11.5, -8.2, 6.8, 11, 15.5, 22, 28, 35].forEach((x, i) => (i % 3 === 1 ? palmeira : arvore)(x, 0.8 + rnd() * 0.35, 1 + i * 0.01));
  const arbusto = (x, s) => g.add(at(forma(suavizar([[-0.8, 0], [-0.7, 0.4], [-0.2, 0.65], [0.3, 0.55], [0.75, 0.35], [0.85, 0]], 5, false).concat([[0.85, 0], [-0.8, 0]]), C.arbusto, { contorno: fino }), x, -0.05, 1.5, 0, s));
  [-13.5, -9.8, -6.2, 5.4, 9.2, 13.2, 18.5].forEach(x => arbusto(x, 0.7 + rnd() * 0.5));
  /* rocha em faixas (corte lateral) */
  const tops = [0, -1.6, -3.6, -6.2, -9.0, -12.0, -15.5, -19.5, -60];
  for (let i = 0; i < 8; i++) { const yT = tops[i], yB = tops[i + 1]; const p = []; for (let x = -60; x <= 80; x += 2) p.push([x, yT + (i ? Math.sin(x * 0.37 + i) * 0.25 : 0)]); p.push([80, yB - 0.4], [-60, yB - 0.4]);
    g.add(at(forma(p, C.rocha[i], { contorno: false }), 0, 0, 2 + i * 0.001)); }
  for (let k = 0; k < 260; k++) { const x = -30 + rnd() * 80, y = -0.6 - rnd() * 30; g.add(at(forma(irregular(0.08 + rnd() * 0.12, 0.05 + rnd() * 0.06, 7, 0.4), '#000000', { contorno: false, opacidade: 0.07 }), x, y, 2.05)); }
  /* grama na borda do chão (com a boca do cenote aberta) */
  const borda = (x0, x1) => { g.add(at(forma([[x0, -0.22], [x1, -0.22], [x1, 0], [x0, 0]], C.grama, { contorno: false }), 0, 0, 2.2)); g.add(at(traco([[x0, 0], [x1, 0]], { largura: 6 }), 0, 0, 2.21)); };
  borda(-60, -2.6); borda(4.2, 80);
  /* cavidade: ar dentro da boca, água, túnel */
  const cav = [...PAREDE_CENOTE, ...PAREDE_DIREITA, [4.2, 0.05], [-2.6, 0.05]];
  g.add(at(forma(recortarY(cav, AGUA_Y, 'acima'), C.arDentro, { contorno: false, degrade: [[0, C.ceuBaixo], [AGUA_Y, C.arDentro]] }), 0, 0, 3));
  const agua = forma(recortarY(cav, AGUA_Y, 'abaixo'), C.aguaTopo, { contorno: false, degrade: [[AGUA_Y, C.aguaTopo], [-14.5, C.aguaFundo]] }); marcarStencil(agua); g.add(at(agua, 0, 0, 3));
  const tunel = forma([...TUNEL_TOPO, ...TUNEL_BASE], C.tunel, { contorno: false, degrade: [[0, C.tunel]] }); marcarStencil(tunel); g.add(at(tunel, 0, 0, 3.01));
  /* contornos das paredes */
  g.add(at(traco(PAREDE_CENOTE.concat([[8.5, -11.6]]), { largura: 7 }), 0, 0, 3.4));
  g.add(at(traco(PAREDE_DIREITA, { largura: 7 }), 0, 0, 3.4));
  g.add(at(traco(TUNEL_TOPO, { largura: 7 }), 0, 0, 3.4)); g.add(at(traco(TUNEL_BASE, { largura: 7 }), 0, 0, 3.4));
  g.add(at(traco([[-3.2, AGUA_Y], [5.4, AGUA_Y]], { cor: C.aguaLinha, largura: 5 }), 0, 0, 3.3));
  /* sombra que escurece o túnel ao fundo */
  const fundoT = forma([[11, -9], [18, -9], [18, -14], [11, -14]], C.tunelFundo, { contorno: false, opacidade: 0.6 }); soNaAgua(fundoT); g.add(at(fundoT, 2.5, 0, 3.05));
  /* pedras do fundo e algas */
  PEDRAS.forEach(([x, y, rx, ry], i) => { g.add(at(forma(suavizar(irregular(rx, ry, 9, 0.25), 4), i % 2 ? C.pedra : C.pedraClara, { contorno: { largura: 6 } }), x, y, 4 + i * 0.01)); });
  const algas = []; [[-3.6, -13.2], [-2.6, -13.9], [0.3, -14.2], [3.0, -14.1], [5.6, -13.6], [6.9, -13.1], [-4.4, -11.4]].forEach(([x, y], i) => {
    for (let k = 0; k < 3; k++) { const h = 0.7 + rnd() * 0.8; const fol = new THREE.Group(); fol.add(at(forma([[-0.06, 0], [0.06, 0], [0.03, h], [-0.03, h * 0.97]], k % 2 ? C.alga : C.algaClara, { contorno: finissimo }), 0, 0, 0)); at(fol, x + (k - 1) * 0.16, y, 4.3 + i * 0.01 + k * 0.001); fol.userData.fase = rnd() * 6; g.add(fol); algas.push(fol); } });
  /* raios de luz (só dentro da água) */
  const raios = []; for (let k = 0; k < 7; k++) { const x = -6 + k * 2.3; const r = forma([[x, AGUA_Y], [x + 0.7 + rnd() * 0.5, AGUA_Y], [x + 4.6, -15], [x + 3.6, -15]], C.raio, { contorno: false, opacidade: 0.06 + rnd() * 0.04 }); soNaAgua(r); g.add(at(r, 0, 0, 3.2)); raios.push(r); }
  /* partículas na água */
  const part = []; for (let k = 0; k < 70; k++) { const p = circulo(0.03 + rnd() * 0.03, '#ffffff', { contorno: false, opacidade: 0.35 }); soNaAgua(p); p.userData.base = [-5 + rnd() * 14, -2.6 - rnd() * 11.5]; p.userData.fase = rnd() * 6; g.add(at(p, 0, 0, 3.25)); part.push(p); }
  g.userData.animar = (t) => {
    for (const f of algas) f.rotation.z = Math.sin(t * 1.3 + f.userData.fase) * 0.12;
    raios.forEach((r, k) => { r.position.x = Math.sin(t * 0.25 + k) * 0.5; });
    for (const p of part) { const [x, y] = p.userData.base; p.position.set(x + Math.sin(t * 0.4 + p.userData.fase) * 0.3, y + ((t * 0.08 + p.userData.fase) % 1) * 0.6, 3.25); }
  };
  return g;
}

/* ---------- personagens ---------- */
function olho(r = 0.065) { const o = new THREE.Group(); o.add(circulo(r, C.branco, { contorno: finissimo })); const p = circulo(r * 0.55, C.preto, { contorno: false }); p.position.z = 0.003; o.add(p); o.userData.pupila = p; return o; }

/* pai em pé (origem nos pés) */
export function pai() {
  const g = new THREE.Group(); const z = (k) => k * 0.01;
  [-0.13, 0.13].forEach((x, i) => { g.add(at(retangulo(0.17, 0.62, C.calca, { contorno: fino }), x, 0.36, z(1 + i))); g.add(at(retangulo(0.26, 0.1, C.sapato, { contorno: fino, r: 0.04 }), x + 0.04, 0.05, z(3 + i))); });
  g.add(at(retangulo(0.6, 0.66, C.camisa, { contorno: fino, r: 0.08 }), 0, 0.98, z(5)));
  g.add(at(traco([[0, 0.68], [0, 1.28]], { cor: '#c9c3b2', largura: 3 }), 0, 0, z(6)));
  [0.84, 1.0, 1.16].forEach((y, i) => g.add(at(circulo(0.022, '#c9c3b2', { contorno: false }), 0.07, y, z(6) + 0.001 * i)));
  const bracoE = new THREE.Group(); bracoE.add(at(retangulo(0.15, 0.55, C.camisa, { contorno: fino, r: 0.06 }), 0, -0.25, 0)); bracoE.add(at(circulo(0.08, C.pelePai, { contorno: fino }), 0, -0.55, 0.004)); at(bracoE, -0.36, 1.25, z(7));
  const bracoD = new THREE.Group(); bracoD.add(at(retangulo(0.15, 0.55, C.camisa, { contorno: fino, r: 0.06 }), 0, -0.25, 0)); bracoD.add(at(circulo(0.08, C.pelePai, { contorno: fino }), 0, -0.55, 0.004)); at(bracoD, 0.36, 1.25, z(14));
  g.add(bracoE, bracoD);
  const cab = new THREE.Group(); at(cab, 0, 1.6, z(8)); g.add(cab);
  cab.add(at(circulo(0.31, C.pelePai, { contorno: fino }), 0, 0, 0));
  const oE = at(olho(), -0.06, 0.04, 0.01), oD = at(olho(), 0.13, 0.04, 0.01); cab.add(oE, oD);
  cab.add(at(forma(suavizar([[-0.04, -0.09], [0.1, -0.07], [0.24, -0.1], [0.2, -0.16], [0.1, -0.13], [0.0, -0.16]], 4), C.bigode, { contorno: false }), 0, 0, 0.02));
  const boca = at(traco([[0.04, -0.21], [0.16, -0.2]], { largura: 3 }), 0, 0, 0.02); cab.add(boca);
  cab.add(at(forma([[-0.55, 0.2], [0.6, 0.2], [0.52, 0.29], [-0.47, 0.29]], C.chapeu, { contorno: fino }), 0, 0, 0.03));
  cab.add(at(retangulo(0.42, 0.3, C.chapeu, { contorno: fino, r: 0.1 }), 0.02, 0.42, 0.028));
  cab.add(at(retangulo(0.44, 0.07, C.chapeuFita, { contorno: false }), 0.02, 0.31, 0.035));
  g.userData = { cab, bracoD, bracoE, olhos: [oE, oD], boca };
  /* pose: olhar (dx, dy em -1..1), maoTesta 0..1, respira (t) */
  g.userData.pose = ({ t = 0, olhar = [0.3, -0.4], maoTesta = 0, preocupado = 0 }) => {
    const r = Math.sin(t * 2.1) * 0.012; cab.position.y = 1.6 + r; g.children[0].scale.y = 1;
    for (const o of [oE, oD]) o.userData.pupila.position.set(olhar[0] * 0.025, olhar[1] * 0.025, 0.003);
    bracoD.rotation.z = lerp(0.05, 2.6, maoTesta); bracoD.position.set(0.36, 1.25, 0.14);
    cab.rotation.z = -0.12 * preocupado;
  };
  return g;
}

/* Erasto em pé, de frente, máscara na testa (origem nos pés) */
export function erastoEmPe() {
  const g = new THREE.Group(); const z = (k) => k * 0.01;
  [-0.12, 0.12].forEach((x, i) => { g.add(at(retangulo(0.17, 0.6, C.roupa, { contorno: fino }), x, 0.36, z(1 + i))); g.add(at(forma([[-0.1, 0.08], [0.12, 0.08], [0.32, -0.02], [0.3, 0.02], [-0.12, 0.0]], C.nadadeira, { contorno: fino }), x, 0.02, z(3 + i))); });
  g.add(at(retangulo(0.56, 0.66, C.roupa, { contorno: fino, r: 0.08 }), 0, 0.98, z(5)));
  g.add(at(retangulo(0.08, 0.6, C.faixa, { contorno: false }), -0.17, 0.98, z(6)));
  g.add(at(retangulo(0.3, 0.4, C.garrafa, { contorno: fino, r: 0.1 }), -0.3, 1.05, z(0.5)));
  const bracoD = new THREE.Group(); bracoD.add(at(retangulo(0.15, 0.55, C.roupa, { contorno: fino, r: 0.06 }), 0, -0.25, 0)); bracoD.add(at(circulo(0.08, C.pele, { contorno: fino }), 0, -0.55, 0.004));
  bracoD.add(at(retangulo(0.06, 1.3, C.arpao, { contorno: fino }), 0.02, -0.3, 0.006)); at(bracoD, 0.34, 1.25, z(14));
  const bracoE = new THREE.Group(); bracoE.add(at(retangulo(0.15, 0.55, C.roupa, { contorno: fino, r: 0.06 }), 0, -0.25, 0)); bracoE.add(at(circulo(0.08, C.pele, { contorno: fino }), 0, -0.55, 0.004)); at(bracoE, -0.34, 1.25, z(7));
  g.add(bracoD, bracoE);
  const cab = new THREE.Group(); at(cab, 0, 1.6, z(8)); g.add(cab);
  cab.add(at(circulo(0.3, C.pele, { contorno: fino }), 0, 0, 0));
  cab.add(at(forma(suavizar([[-0.3, 0.02], [-0.2, 0.26], [0.05, 0.33], [0.27, 0.2], [0.3, 0.05], [0.1, 0.14], [-0.15, 0.12]], 4), C.roupa, { contorno: fino }), 0, 0, 0.005));
  const oE = at(olho(), -0.04, -0.02, 0.01), oD = at(olho(), 0.14, -0.02, 0.01); cab.add(oE, oD);
  cab.add(at(traco([[0.0, -0.17], [0.08, -0.19], [0.15, -0.16]], { largura: 3 }), 0, 0, 0.02));
  const masc = new THREE.Group(); masc.add(at(retangulo(0.42, 0.17, C.vidro, { contorno: { cor: C.faixa, largura: 5 }, r: 0.06 }), 0, 0, 0)); masc.add(at(traco([[-0.21, 0], [-0.31, -0.02]], { cor: C.preto, largura: 5 }), 0, 0, -0.002)); at(masc, 0.05, 0.2, 0.03); cab.add(masc);
  cab.add(at(traco([[0.27, 0.12], [0.33, 0.32], [0.3, 0.45]], { cor: C.faixa, largura: 6 }), 0, 0, 0.025));
  g.userData = { cab, masc, olhos: [oE, oD], bracoD };
  g.userData.pose = ({ t = 0, mascara = 0, olhar = [0.3, -0.3], agacha = 0, bracos = 0 }) => {
    cab.position.y = 1.6 + Math.sin(t * 2.3) * 0.012 - agacha * 0.12; masc.position.y = lerp(0.2, 0.02, mascara);
    for (const o of [oE, oD]) o.userData.pupila.position.set(olhar[0] * 0.025, olhar[1] * 0.025, 0.003);
    bracoD.rotation.z = lerp(0.05, 1.2, bracos);
  };
  return g;
}

/* Erasto nadando: corpo na horizontal, cabeça para +x (origem no meio do corpo) */
export function erastoNadando() {
  const g = new THREE.Group(); const z = (k) => k * 0.01; const corpo = new THREE.Group(); g.add(corpo);
  const pernas = [0, 1].map(i => { const p = new THREE.Group(); p.add(at(retangulo(0.56, 0.14, C.roupa, { contorno: fino, r: 0.06 }), -0.26, 0, 0)); p.add(at(forma([[0, 0.07], [-0.42, 0.2], [-0.46, -0.16], [0, -0.07]], C.nadadeira, { contorno: fino }), -0.52, 0, 0.005)); at(p, -0.42, i ? -0.06 : 0.04, z(i ? 4 : 1)); corpo.add(p); return p; });
  corpo.add(at(retangulo(1.0, 0.36, C.roupa, { contorno: fino, r: 0.16 }), 0, 0, z(5)));
  corpo.add(at(retangulo(0.78, 0.06, C.faixa, { contorno: false }), 0.02, -0.03, z(6)));
  corpo.add(at(retangulo(0.56, 0.17, C.garrafa, { contorno: fino, r: 0.08 }), -0.06, 0.25, z(3)));
  corpo.add(at(retangulo(0.08, 0.1, C.valvula, { contorno: finissimo }), 0.25, 0.27, z(3) + 0.004));
  const saco = new THREE.Group(); saco.add(at(forma(suavizar([[-0.1, 0], [0.1, 0], [0.13, -0.18], [0, -0.28], [-0.13, -0.18]], 4), C.saco, { contorno: fino, opacidade: 0.95 }), 0, 0, 0)); at(saco, -0.2, -0.17, z(7)); corpo.add(saco);
  const cab = new THREE.Group(); at(cab, 0.62, 0.04, z(8)); corpo.add(cab);
  cab.add(at(circulo(0.23, C.roupa, { contorno: fino }), 0, 0, 0));
  cab.add(at(circulo(0.16, C.pele, { contorno: false }), 0.07, -0.02, 0.004));
  cab.add(at(retangulo(0.2, 0.15, C.vidro, { contorno: { cor: C.faixa, largura: 5 }, r: 0.05 }), 0.13, 0.04, 0.01));
  const ol = at(olho(0.045), 0.15, 0.04, 0.016); cab.add(ol);
  cab.add(at(traco([[0.02, 0.2], [0.06, 0.42], [0.14, 0.46]], { cor: C.faixa, largura: 6 }), 0, 0, -0.003));
  const braco = new THREE.Group(); braco.add(at(retangulo(0.5, 0.13, C.roupa, { contorno: fino, r: 0.06 }), 0.22, 0, 0)); braco.add(at(circulo(0.075, C.pele, { contorno: fino }), 0.48, 0, 0.004));
  braco.add(at(retangulo(0.11, 0.09, C.lanterna, { contorno: finissimo }), 0.36, 0.0, 0.006));
  const arpao = new THREE.Group(); arpao.add(at(retangulo(1.05, 0.06, C.arpao, { contorno: fino }), 0.45, 0, 0)); arpao.add(at(forma([[0.97, 0.05], [1.12, 0], [0.97, -0.05]], C.valvula, { contorno: fino }), 0, 0, 0.002)); at(arpao, 0.45, -0.04, 0.008); braco.add(arpao);
  at(braco, 0.32, -0.08, z(9)); corpo.add(braco);
  g.userData = { corpo, pernas, braco, arpao, cab, saco, lanterna: [0.32 + 0.36, -0.08] };
  /* pose: t, chute (velocidade do chute), mira 0..1, dir 1|-1 (vira para a esquerda), angulo do corpo */
  g.userData.pose = ({ t = 0, chute = 1, mira = 0, angulo = 0, dir = 1, semArpao = false }) => {
    pernas[0].rotation.z = Math.sin(t * 7 * chute) * 0.28 * Math.min(1, chute); pernas[1].rotation.z = -Math.sin(t * 7 * chute) * 0.28 * Math.min(1, chute);
    braco.rotation.z = lerp(-0.25, 0.0, mira) + Math.sin(t * 3) * 0.03; arpao.visible = !semArpao;
    g.scale.x = dir; corpo.rotation.z = angulo;
  };
  return g;
}

/* peixe (pargo prateado com faixa amarela), cabeça para +x */
export function peixe() {
  const g = new THREE.Group(); const cauda = new THREE.Group();
  cauda.add(at(forma([[0, 0], [-0.26, 0.17], [-0.21, 0], [-0.26, -0.17]], C.peixeBarbatana, { contorno: fino }), 0, 0, 0)); at(cauda, -0.36, 0, 0); g.add(cauda);
  g.add(at(forma([[-0.1, 0.12], [0.06, 0.26], [0.16, 0.13]], C.peixeBarbatana, { contorno: fino }), 0, 0, 0.005));
  g.add(at(forma(suavizar([[-0.38, 0], [-0.1, 0.15], [0.25, 0.13], [0.42, 0.01], [0.25, -0.12], [-0.1, -0.13]], 5), C.peixe, { contorno: fino }), 0, 0, 0.01));
  g.add(at(forma([[-0.33, 0.0], [0.3, 0.02], [0.3, -0.04], [-0.33, -0.04]], C.peixeFaixa, { contorno: false }), 0, 0, 0.015));
  g.add(at(olho(0.04), 0.27, 0.04, 0.02));
  g.userData.pose = ({ t = 0, nado = 1, dir = 1, angulo = 0 }) => { cauda.rotation.z = Math.sin(t * 14 * nado) * 0.35; g.scale.x = dir; g.rotation.z = angulo * dir; };
  return g;
}

/* bolha */
export function bolha(r) { const g = new THREE.Group(); g.add(circulo(r, C.bolha, { contorno: { cor: C.bolha, largura: 3 }, opacidade: 0.22 })); g.add(at(circulo(r * 0.3, C.bolha, { contorno: false, opacidade: 0.8 }), r * 0.35, r * 0.35, 0.003)); return g; }
/* gota do respingo */
export const gota = (r) => circulo(r, C.aguaLinha, { contorno: { cor: '#2b8fa0', largura: 3 } });
/* coroa de água do respingo (origem na superfície; escala anima) */
export function coroa() { const p = [[-0.9, 0]]; for (let k = 0; k <= 8; k++) { const x = -0.8 + k * 0.2; p.push([x - 0.06, k % 2 ? 0.35 : 0.75 + (k % 3) * 0.15], [x + 0.06, 0.25]); } p.push([0.9, 0]);
  return forma(p, C.aguaLinha, { contorno: { cor: '#2b8fa0', largura: 4 } }); }
/* cone de luz da lanterna (aponta para +x, origem na lanterna) */
export function luzLanterna() {
  const g = new THREE.Group();
  for (let k = 0; k < 4; k++) { const a = 0.18 + k * 0.07, L = 3.2 - k * 0.5; const c = forma([[0, 0.03], [L, Math.tan(a) * L], [L, -Math.tan(a) * L], [0, -0.03]], C.luz, { contorno: false, opacidade: 0.13, aditivo: true }); soNaAgua(c); g.add(at(c, 0, 0, k * 0.001)); }
  const brilho = circulo(0.22, C.luz, { contorno: false, opacidade: 0.5, aditivo: true }); soNaAgua(brilho); g.add(brilho);
  return g;
}
