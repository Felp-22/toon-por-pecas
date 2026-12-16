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
  /* (o retângulo antigo de sombra foi trocado pelo escuro dos túneis em profundezas(): ele vazava como um bloco cinza sobre a água e os ramos) */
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
  const masc = new THREE.Group(); masc.add(at(retangulo(0.46, 0.21, C.vidro, { contorno: { cor: C.faixa, largura: 6 }, r: 0.07 }), 0, 0, 0)); masc.add(at(traco([[-0.21, 0], [-0.31, -0.02]], { cor: C.preto, largura: 5 }), 0, 0, -0.002)); at(masc, 0.05, 0.2, 0.03); cab.add(masc);
  g.userData = { cab, masc, olhos: [oE, oD], bracoD };
  g.userData.pose = ({ t = 0, mascara = 0, olhar = [0.3, -0.3], agacha = 0, bracos = 0 }) => {
    cab.position.y = 1.6 + Math.sin(t * 2.3) * 0.012 - agacha * 0.12; masc.position.y = lerp(0.2, 0.02, mascara);
    for (const o of [oE, oD]) o.userData.pupila.position.set(olhar[0] * 0.025, olhar[1] * 0.025, 0.003);
    bracoD.rotation.z = lerp(0.05, 1.2, bracos);
  };
  return g;
}

/* mergulhador nadando: corpo na horizontal, cabeça para +x (origem no meio do corpo).
   o: cores { roupa, faixa, garrafa, nadadeira }, capacete (com lâmpada), arpao, saco. Pernas em 3 partes (coxa, canela, nadadeira) com ondulação. */
export function mergulhador(o = {}) {
  const k = { roupa: C.roupa, faixa: C.faixa, garrafa: C.garrafa, nadadeira: C.nadadeira, capacete: false, arpao: true, saco: true, ...o };
  const g = new THREE.Group(); const z = (n) => n * 0.01; const corpo = new THREE.Group(); g.add(corpo);
  const pernas = [0, 1].map(i => {
    const coxa = new THREE.Group(), canela = new THREE.Group(), pe = new THREE.Group();
    coxa.add(at(retangulo(0.34, 0.15, k.roupa, { contorno: fino, r: 0.07 }), -0.15, 0, 0));
    canela.add(at(retangulo(0.32, 0.13, k.roupa, { contorno: fino, r: 0.06 }), -0.14, 0, 0.001));
    pe.add(at(forma([[0.02, 0.07], [-0.44, 0.19], [-0.5, -0.15], [0.02, -0.07]], k.nadadeira, { contorno: fino }), 0, 0, 0.002));
    at(pe, -0.28, 0, 0); canela.add(pe); at(canela, -0.3, 0, 0); coxa.add(canela);
    at(coxa, -0.4, i ? -0.06 : 0.04, z(i ? 4 : 1)); corpo.add(coxa); return { coxa, canela, pe };
  });
  corpo.add(at(retangulo(1.0, 0.36, k.roupa, { contorno: fino, r: 0.16 }), 0, 0, z(5)));
  corpo.add(at(retangulo(0.78, 0.07, k.faixa, { contorno: false }), 0.02, -0.03, z(6)));
  corpo.add(at(retangulo(0.56, 0.17, k.garrafa, { contorno: fino, r: 0.08 }), -0.06, 0.25, z(3)));
  corpo.add(at(retangulo(0.08, 0.1, C.valvula, { contorno: finissimo }), 0.25, 0.27, z(3) + 0.004));
  const saco = new THREE.Group(); saco.add(at(forma(suavizar([[-0.1, 0], [0.1, 0], [0.13, -0.18], [0, -0.28], [-0.13, -0.18]], 4), C.saco, { contorno: fino, opacidade: 0.95 }), 0, 0, 0)); at(saco, -0.2, -0.17, z(7)); corpo.add(saco); saco.visible = k.saco;
  /* cabeça: capuz escuro, máscara grande com olho e reflexo, bocal do regulador */
  const cab = new THREE.Group(); at(cab, 0.62, 0.04, z(8)); corpo.add(cab);
  cab.add(at(circulo(0.25, k.roupa, { contorno: fino }), 0, 0, 0));
  cab.add(at(circulo(0.13, C.pele, { contorno: fino }), 0.11, -0.1, 0.004));
  cab.add(at(retangulo(0.3, 0.23, C.vidro, { contorno: { cor: k.faixa === C.faixa ? C.faixa : k.faixa, largura: 6 }, r: 0.07 }), 0.15, 0.07, 0.01));
  cab.add(at(forma([[0.04, 0.15], [0.1, 0.15], [0.03, 0.0], [-0.01, 0.0]], '#ffffff', { contorno: false, opacidade: 0.75 }), 0.02, 0, 0.0115));
  const ol = at(olho(0.065), 0.19, 0.07, 0.012); cab.add(ol);
  const boca = new THREE.Group(); boca.add(at(retangulo(0.1, 0.08, C.valvula, { contorno: finissimo, r: 0.03 }), 0, 0, 0)); at(boca, 0.24, -0.13, 0.014); cab.add(boca);
  const bocaAberta = at(circulo(0.06, '#3a1414', { contorno: finissimo, ry: 0.075 }), 0.22, -0.14, 0.015); bocaAberta.visible = false; cab.add(bocaAberta);
  let lampada = null;
  if (k.capacete) { cab.add(at(forma(suavizar([[-0.27, 0.02], [-0.22, 0.2], [0, 0.31], [0.22, 0.22], [0.28, 0.06]], 5, false).concat([[0.28, 0.02]]), C.capacete, { contorno: fino }), 0, 0.03, 0.02));
    cab.add(at(retangulo(0.1, 0.09, C.lanterna, { contorno: finissimo, r: 0.02 }), 0.18, 0.27, 0.022)); lampada = new THREE.Group(); at(lampada, 0.23, 0.27, 0.03); cab.add(lampada); }
  const braco = new THREE.Group(); braco.add(at(retangulo(0.5, 0.13, k.roupa, { contorno: fino, r: 0.06 }), 0.22, 0, 0)); braco.add(at(circulo(0.075, C.pele, { contorno: fino }), 0.48, 0, 0.004));
  braco.add(at(retangulo(0.11, 0.09, C.lanterna, { contorno: finissimo }), 0.36, 0.0, 0.006));
  const arpao = new THREE.Group(); arpao.add(at(retangulo(1.05, 0.06, C.arpao, { contorno: fino }), 0.45, 0, 0)); arpao.add(at(forma([[0.97, 0.05], [1.12, 0], [0.97, -0.05]], C.valvula, { contorno: fino }), 0, 0, 0.002)); at(arpao, 0.45, -0.04, 0.008); braco.add(arpao); arpao.visible = k.arpao;
  at(braco, 0.32, -0.08, z(9)); corpo.add(braco);
  g.userData = { corpo, pernas, braco, arpao, cab, saco, olho: ol, boca, bocaAberta, lampada, lanterna: [0.32 + 0.36, -0.08] };
  /* pose: t, chute (ritmo), mira 0..1, dir 1|-1, angulo do corpo, semArpao, braco (rotação extra), olhar [dx,dy], grita 0|1, regulador 0..1 (tira o bocal) */
  g.userData.pose = ({ t = 0, chute = 1, mira = 0, angulo = 0, dir = 1, semArpao = false, bracoExtra = 0, olhar = [1, 0], grita = 0, semBocal = false, parado = false }) => {
    const a = parado ? 0.25 : Math.min(1, chute), ph = t * 7 * (parado ? 0.5 : chute);
    pernas.forEach(({ coxa, canela, pe }, i) => { const sn = i ? -1 : 1;
      coxa.rotation.z = sn * Math.sin(ph) * 0.24 * a; canela.rotation.z = -0.06 + sn * Math.sin(ph - 0.9) * 0.32 * a; pe.rotation.z = sn * Math.sin(ph - 1.7) * 0.42 * a; });
    corpo.position.y = Math.sin(ph) * 0.025 * a;
    braco.rotation.z = lerp(-0.25, 0.0, mira) + Math.sin(t * 3) * 0.03 + bracoExtra; arpao.visible = k.arpao && !semArpao;
    ol.userData.pupila.position.set(olhar[0] * 0.03, olhar[1] * 0.03, 0.003);
    boca.visible = !grita && !semBocal; bocaAberta.visible = !!grita;
    g.scale.x = dir; corpo.rotation.z = angulo + Math.sin(ph + 0.5) * 0.03 * a;
  };
  return g;
}
export const erastoNadando = () => mergulhador();

/* pessoa em pé, de lado/frente (origem nos pés). o: pele, camisa, calca, sapato, cabelo, chapeu ('palha'|'bone'|'capacete'), boneCor, vestido, xale, bigode, barba, mergulho (roupa + garrafa + nadadeiras), garrafa */
export function pessoa(o = {}) {
  const k = { pele: C.pele, camisa: '#4d7fb8', calca: '#3b3f4a', sapato: C.sapato, cabelo: '#2a1d16', chapeu: null, boneCor: C.marinha, vestido: null, xale: null, bigode: false, barba: false, mergulho: false, garrafa: C.garrafa, faixa: C.faixa, ...o };
  const g = new THREE.Group(); const z = (n) => n * 0.01; const corpo = new THREE.Group(); g.add(corpo);
  const pernas = [-0.12, 0.12].map((x, i) => { const p = new THREE.Group(); p.add(at(retangulo(0.17, 0.66, k.mergulho ? k.camisa : k.calca, { contorno: fino, r: 0.05 }), 0, -0.33, 0));
    if (k.mergulho) p.add(at(forma([[-0.1, 0.08], [0.12, 0.08], [0.36, -0.02], [0.34, 0.03], [-0.12, 0.0]], k.faixa === C.faixa ? C.nadadeira : k.faixa, { contorno: fino }), 0, -0.68, 0.002));
    else p.add(at(retangulo(0.26, 0.1, k.sapato, { contorno: fino, r: 0.04 }), 0.04, -0.66, 0.002));
    at(p, x, 0.7, z(1 + i)); corpo.add(p); return p; });
  if (k.vestido) corpo.add(at(forma([[-0.34, 0.25], [0.34, 0.25], [0.24, 1.3], [-0.24, 1.3]], k.vestido, { contorno: fino }), 0, 0, z(5)));
  else corpo.add(at(retangulo(0.58, 0.66, k.camisa, { contorno: fino, r: 0.08 }), 0, 0.98, z(5)));
  if (k.mergulho) { corpo.add(at(retangulo(0.08, 0.6, k.faixa, { contorno: false }), -0.17, 0.98, z(6))); corpo.add(at(retangulo(0.3, 0.5, k.garrafa, { contorno: fino, r: 0.12 }), -0.33, 1.02, z(0.5))); }
  if (k.xale) corpo.add(at(forma([[-0.33, 1.28], [0.33, 1.28], [0.3, 1.02], [0, 0.86], [-0.3, 1.02]], k.xale, { contorno: fino }), 0, 0, z(6)));
  const mkBraco = (x, zz, cor) => { const b = new THREE.Group(); b.add(at(retangulo(0.15, 0.55, cor, { contorno: fino, r: 0.06 }), 0, -0.25, 0)); b.add(at(circulo(0.08, k.pele, { contorno: fino }), 0, -0.55, 0.004)); at(b, x, 1.25, zz); corpo.add(b); return b; };
  const corBraco = k.vestido ? (k.xale || k.vestido) : k.camisa;
  const bracoE = mkBraco(-0.35, z(4), corBraco), bracoD = mkBraco(0.35, z(14), corBraco);
  const fone = at(retangulo(0.09, 0.2, '#22252c', { contorno: finissimo, r: 0.02 }), 0, -0.6, 0.006); fone.visible = false; bracoD.add(fone);
  const cab = new THREE.Group(); at(cab, 0, 1.6, z(8)); corpo.add(cab);
  if (k.cabelo && !k.chapeu) cab.add(at(forma(suavizar([[-0.33, -0.25], [-0.36, 0.1], [-0.1, 0.36], [0.2, 0.32], [0.33, 0.08], [0.1, 0.16], [-0.18, 0.05], [-0.2, -0.3]], 4), k.cabelo, { contorno: fino }), 0, 0, -0.004));
  cab.add(at(circulo(0.3, k.pele, { contorno: fino }), 0, 0, 0));
  if (k.cabelo && !k.chapeu) cab.add(at(forma(suavizar([[-0.3, 0.05], [-0.22, 0.27], [0.05, 0.34], [0.27, 0.2], [0.3, 0.08], [0.05, 0.17], [-0.2, 0.15]], 4), k.cabelo, { contorno: fino }), 0, 0, 0.005));
  const oE = at(olho(), -0.05, 0.03, 0.01), oD = at(olho(), 0.13, 0.03, 0.01); cab.add(oE, oD);
  if (k.bigode) cab.add(at(forma(suavizar([[-0.04, -0.09], [0.1, -0.07], [0.24, -0.1], [0.2, -0.16], [0.1, -0.13], [0.0, -0.16]], 4), k.cabelo, { contorno: false }), 0, 0, 0.02));
  if (k.barba) cab.add(at(forma(suavizar([[-0.26, -0.02], [-0.1, -0.12], [0.18, -0.1], [0.28, -0.04], [0.2, -0.24], [0.02, -0.33], [-0.2, -0.22]], 4), k.barba === true ? '#7a5a3a' : k.barba, { contorno: fino }), 0, 0, 0.015));
  const boca = at(traco([[0.03, -0.18], [0.15, -0.17]], { largura: 3 }), 0, 0, 0.02); cab.add(boca);
  const bocaTriste = at(traco([[0.03, -0.2], [0.09, -0.16], [0.15, -0.2]], { largura: 3 }), 0, 0, 0.02); bocaTriste.visible = false; cab.add(bocaTriste);
  if (k.chapeu === 'palha') { cab.add(at(forma([[-0.55, 0.2], [0.6, 0.2], [0.52, 0.29], [-0.47, 0.29]], C.chapeu, { contorno: fino }), 0, 0, 0.03)); cab.add(at(retangulo(0.42, 0.3, C.chapeu, { contorno: fino, r: 0.1 }), 0.02, 0.42, 0.028)); }
  if (k.chapeu === 'bone') { cab.add(at(forma(suavizar([[-0.31, 0.08], [-0.25, 0.3], [0.05, 0.38], [0.28, 0.25], [0.31, 0.1]], 4, false).concat([[0.31, 0.08]]), k.boneCor, { contorno: fino }), 0, 0, 0.03)); cab.add(at(forma([[0.15, 0.08], [0.5, 0.05], [0.48, 0.12], [0.15, 0.15]], k.boneCor, { contorno: fino }), 0, 0, 0.031)); }
  let masc = null;
  if (k.chapeu === 'capacete') { cab.add(at(forma(suavizar([[-0.32, 0.02], [-0.27, 0.26], [0, 0.4], [0.27, 0.27], [0.33, 0.05]], 5, false).concat([[0.33, 0.02]]), C.capacete, { contorno: fino }), 0, 0.03, 0.03)); cab.add(at(retangulo(0.12, 0.1, C.lanterna, { contorno: finissimo, r: 0.02 }), 0.12, 0.38, 0.033));
    masc = new THREE.Group(); masc.add(at(retangulo(0.44, 0.2, C.vidro, { contorno: { cor: k.faixa, largura: 6 }, r: 0.07 }), 0, 0, 0)); at(masc, 0.05, 0.22, 0.04); cab.add(masc); }
  g.userData = { cab, bracoD, bracoE, olhos: [oE, oD], boca, pernas, fone, masc, corpo };
  g.userData.pose = ({ t = 0, andar = 0, dir = 1, olhar = [0.3, -0.3], maoTesta = 0, maoRosto = 0, telefone = 0, nega = 0, triste = 0, cabecaBaixa = 0, agacha = 0, mascara = 0, bracoE: bE = 0 }) => {
    const ph = t * 8.5; pernas[0].rotation.z = Math.sin(ph) * 0.42 * andar; pernas[1].rotation.z = -Math.sin(ph) * 0.42 * andar;
    corpo.position.y = Math.abs(Math.sin(ph)) * 0.05 * andar - agacha * 0.18; g.scale.x = dir;
    bracoE.rotation.z = -Math.sin(ph) * 0.35 * andar + bE; bracoD.rotation.z = Math.sin(ph) * 0.35 * andar;
    if (maoTesta) bracoD.rotation.z = lerp(bracoD.rotation.z, 2.6, maoTesta);
    if (maoRosto) bracoD.rotation.z = lerp(bracoD.rotation.z, 2.85, maoRosto);
    if (telefone) bracoD.rotation.z = lerp(bracoD.rotation.z, 2.75, telefone); fone.visible = telefone > 0.5;
    cab.position.y = 1.6 + Math.sin(t * 2.2) * 0.012; cab.rotation.z = -0.3 * cabecaBaixa + Math.sin(t * 13) * 0.16 * nega;
    for (const o of [oE, oD]) o.userData.pupila.position.set(olhar[0] * 0.025, olhar[1] * 0.025, 0.003);
    boca.visible = triste < 0.5; bocaTriste.visible = triste >= 0.5;
    if (masc) masc.position.y = lerp(0.22, 0.03, mascara);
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
  const brilho = circulo(0.12, C.luz, { contorno: false, opacidade: 0.45, aditivo: true }); soNaAgua(brilho); g.add(brilho);
  return g;
}

/* ---------- subsolo: labirinto, fissura, gruta seca (PLANO.md, seção 1) ---------- */
/* tubo: polígono de largura w em volta de uma linha central suavizada; devolve { pts, esq, dir } */
function tubo(centro, w) {
  const c = suavizar(centro, 6, false); const esq = [], dir = [];
  c.forEach((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
    const ww = w / 2 * (1 + 0.13 * Math.sin(i * 1.7) * Math.sin(i * 0.53 + 1)); esq.push([p[0] + nx * ww, p[1] + ny * ww]); dir.push([p[0] - nx * ww, p[1] - ny * ww]); });
  return { pts: [...esq, ...dir.slice().reverse()], esq, dir, centro: c };
}
export const RAMOS = [
  [[[16.4, -12.72], [19, -13.2], [20.5, -14.5], [21.1, -15.6]], 1.3],
  [[[21.1, -15.6], [22.1, -17.6], [24, -19.6], [26.5, -20.5], [28.5, -22.4], [30, -23.6], [31.6, -24.2]], 1.25],
  [[[21.1, -15.6], [23.5, -15.2], [26, -16.5], [27.5, -18.8], [28.4, -21.6]], 1.1],
  [[[21.1, -15.6], [19.6, -17.6], [19.8, -20.5], [21.5, -22.6], [24, -23.6], [26.5, -25.1], [29, -25.1], [30.3, -24.1]], 1.1],
  [[[26, -16.5], [28.5, -15.0], [30.2, -15.6]], 0.9],
  [[[19.8, -20.5], [17.6, -21.5], [16.2, -21.0]], 0.9],
];
export const FISSURA = [[31.6, -24.2], [32.2, -21], [32.6, -17], [33.0, -13.6], [33.05, -12.0]];
export const GRUTA = [[26.5, -11.8], [26.9, -9.6], [27.8, -7.2], [29.4, -5.4], [31.9, -4.5], [35, -4.05], [38, -4.35], [41, -5.1], [43.1, -6.9], [44, -9.3], [43.6, -11.8], [40, -12.3], [36, -12.4], [33.6, -12.05], [32.5, -12.05], [29, -12.4]];
export const LAGOA_Y = -11.3;
export const ARPAO_CHAO = [24.1, -20.05], GARRAFA_CHAO = [30.0, -24.32], SACO_CHAO = [30.75, -24.25];

export function profundezas() {
  const g = new THREE.Group(); const tubos = RAMOS.map(([c, w]) => tubo(c, w)); const fis = tubo(FISSURA, 0.75);
  /* borda escura (fica embaixo) e miolo (stencil 1 para a luz) */
  for (const [c, w] of [...RAMOS, [FISSURA, 0.75]]) { const t2 = tubo(c, w + 0.16); g.add(at(forma(t2.pts, C.contorno, { contorno: false }), 0, 0, 3.006)); }
  for (const tb of [...tubos, fis]) { const f = forma(tb.pts, C.tunel, { contorno: false }); marcarStencil(f); g.add(at(f, 0, 0, 3.012)); }
  /* pontas de rocha afiadas nas paredes (entre x 18 e 23) */
  const pontas = new THREE.Group(); g.add(pontas);
  [tubos[0], tubos[1]].forEach(tb => { [tb.esq, tb.dir].forEach((borda, lado) => { for (let i = 2; i < borda.length - 2; i += 2) { const p = borda[i]; if (p[0] < 17.6 || p[0] > 23.6) continue;
    const q = tb.centro[i]; let dx = q[0] - p[0], dy = q[1] - p[1]; const L = Math.hypot(dx, dy); dx /= L; dy /= L; const h = 0.22 + rnd() * 0.2, b = 0.1;
    pontas.add(at(forma([[p[0] - dy * b, p[1] + dx * b], [p[0] + dx * h, p[1] + dy * h], [p[0] + dy * b, p[1] - dx * b]], C.rocha[6], { contorno: { largura: 4 } }), 0, 0, 3.4)); } }); });
  /* gruta seca: ar escuro, lagoa, estalactites */
  const gr = forma(GRUTA, C.grutaAr, { contorno: { largura: 8 } }); marcarStencil(gr); g.add(at(gr, 0, 0, 3.02));
  const lag = forma(recortarY(GRUTA, LAGOA_Y, 'abaixo'), C.grutaLagoa, { contorno: false }); marcarStencil(lag); g.add(at(lag, 0, 0, 3.03));
  g.add(at(traco([[26.7, LAGOA_Y], [43.7, LAGOA_Y]], { cor: '#7fd3d8', largura: 4 }), 0, 0, 3.04));
  [[29, -5.2, 0.9], [30.6, -4.7, 1.3], [32.4, -4.4, 0.8], [34.5, -4.1, 1.5], [36.4, -4.1, 1.0], [38.3, -4.4, 1.7], [40.2, -4.85, 0.9], [41.8, -5.6, 1.2]].forEach(([x, y, h]) => g.add(at(forma([[x - 0.3, y + 0.1], [x + 0.3, y + 0.1], [x + 0.04, y - h]], C.rocha[5], { contorno: { largura: 5 } }), 0, 0, 3.035)));
  [[30, -12.2, 0.9], [39.5, -12.2, 1.2], [42.4, -11.9, 0.7]].forEach(([x, y, h]) => g.add(at(forma([[x - 0.35, y], [x + 0.35, y], [x + 0.03, y + h]], C.rocha[5], { contorno: { largura: 5 } }), 0, 0, 3.036)));
  /* frente da lagoa (cobre o corpo de quem está dentro d'água) */
  const lagFrente = forma(recortarY(GRUTA, LAGOA_Y, 'abaixo'), C.grutaLagoa, { contorno: false, opacidade: 0.6 }); g.add(at(lagFrente, 0, 0, 6.55));
  /* escuro dos túneis: tudo o que está lá dentro fica apagado, menos onde a lanterna bate */
  const escTun = new THREE.Group(); g.add(escTun);
  for (const pts of [[...TUNEL_TOPO, ...TUNEL_BASE], ...tubos.map(t => t.pts), fis.pts]) escTun.add(at(forma(pts, '#040812', { contorno: false, opacidade: 0.5 }), 0, 0, 6.3));
  /* escuro geral (lanterna apagada, gruta escura como breu) */
  const escuro = forma([[-80, -80], [120, -80], [120, 80], [-80, 80]], '#020306', { contorno: false, opacidade: 0 }); g.add(at(escuro, 0, 0, 6.9));
  g.userData = { tubos, fis, escuro, escTun, lagFrente };
  g.userData.escuro = (v) => { escuro.userData.malha.material.opacity = v; escuro.visible = v > 0.003; };
  g.userData.tunelEscuro = (v) => escTun.children.forEach(c => c.userData.malha.material.opacity = v);
  return g;
}

/* céu da noite (fica por cima do céu do dia; opacidade anima) */
export function ceuNoite() {
  /* tinta azul-escura por cima da superfície (mata, chão, céu) e estrelas/lua por cima dela; nada disso entra na caverna (y < -0,3) */
  const g = new THREE.Group(); const tinta = forma([[-80, -0.3], [120, -0.3], [120, 40], [-80, 40]], '#0a1430', { contorno: false, opacidade: 0 }); g.add(at(tinta, 0, 0, 4.9));
  const est = []; for (let k = 0; k < 90; k++) { const s = circulo(0.03 + rnd() * 0.04, '#ffffff', { contorno: false, opacidade: 0 }); g.add(at(s, -40 + rnd() * 90, 5 + rnd() * 14, 4.95)); s.userData.f = rnd() * 6; est.push(s); }
  const lua = circulo(0.7, '#f5f0d8', { contorno: false, opacidade: 0 }); g.add(at(lua, 6.5, 9.5, 4.96));
  g.userData.noite = (n, t = 0, tom = 0.62) => { tinta.userData.malha.material.opacity = n * tom; g.visible = n > 0.003; lua.userData.malha.material.opacity = n;
    for (const s of est) s.userData.malha.material.opacity = n * (0.55 + 0.45 * Math.sin(t * 2 + s.userData.f)); };
  return g;
}

/* objetos deixados na caverna */
export function arpaoSolto() { const g = new THREE.Group(); g.add(at(retangulo(1.05, 0.07, C.arpao, { contorno: fino }), 0, 0, 0)); g.add(at(forma([[0.5, 0.06], [0.68, 0], [0.5, -0.06]], C.valvula, { contorno: fino }), 0, 0, 0.002)); g.add(at(retangulo(0.18, 0.13, '#2b2e35', { contorno: fino, r: 0.03 }), -0.42, -0.05, 0.003)); return g; }
export function garrafaReserva() { const g = new THREE.Group(); g.add(at(retangulo(0.62, 0.2, C.garrafa, { contorno: fino, r: 0.09 }), 0, 0, 0)); g.add(at(retangulo(0.09, 0.12, C.valvula, { contorno: finissimo }), 0.34, 0, 0.002)); g.add(at(retangulo(0.4, 0.04, '#ffffff', { contorno: false, opacidade: 0.5 }), -0.02, 0.05, 0.003)); return g; }
export function sacoPeixes() { const g = new THREE.Group(); g.add(at(forma(suavizar([[-0.28, 0.08], [0.25, 0.1], [0.32, -0.08], [0.05, -0.16], [-0.3, -0.08]], 4), C.saco, { contorno: fino, opacidade: 0.9 }), 0, 0, 0));
  for (let k = 0; k < 3; k++) g.add(at(forma(suavizar([[-0.1, 0], [0, 0.04], [0.1, 0], [0, -0.04]], 3), C.peixe, { contorno: finissimo }), -0.12 + k * 0.12, -0.02 + (k % 2) * 0.05, 0.002 + k * 0.001));
  for (let k = 0; k < 5; k++) g.add(at(traco([[-0.28 + k * 0.14, 0.1], [-0.22 + k * 0.12, -0.12]], { cor: '#163a2f', largura: 2 }), 0, 0, 0.006)); return g; }
export function estaca() { const g = new THREE.Group(); g.add(at(retangulo(0.1, 0.5, '#8a6a45', { contorno: fino }), 0, 0.15, 0)); return g; }
/* cabo-guia laranja: aparece aos poucos (u = 0..1 do comprimento) */
export function caboGuia(pts) { const c = suavizar(pts, 5, false); const l = traco(c, { cor: C.cabo, largura: 5 }); const n = c.length - 1;
  l.userData.progresso = (u) => { l.geometry.instanceCount = Math.max(0, Math.round(n * clamp(u))); l.visible = u > 0; }; l.userData.pontos = c; return l; }
/* nuvem de lodo (uma bolota) */
export const lodo = (r) => circulo(r, C.lodo, { contorno: false, opacidade: 0.0 });
/* traço da correnteza */
export const risco = (L) => traco([[0, 0], [0, L]], { cor: '#cfefff', largura: 4, opacidade: 0.5 });
/* anel de som (grito) */
export const anel = () => traco(pontosCirculo(1, 1, 48), { cor: '#ffffff', largura: 5, fechado: true, opacidade: 0.8 });
