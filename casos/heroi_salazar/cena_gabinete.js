/* P28: gabinete do Salazar: ele à mesa, e o calendário da parede vira de 1932 a 1968 em "trinta e seis anos".
   P29: terraço à beira-mar (Estoril, verão de 1968): a cadeira de lona dele cede em "cadeira"; a imagem congela antes da queda,
   fica vermelha e o carimbo "1968" bate em "sessenta e oito". Sem piada além do fato.
   Escala (erro 7): mesa 0,76 m, calendário 0,4 x 0,52 m, cadeira de lona com assento a 0,38 m, balaustrada 0,95 m. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { recorte, bracoAte } from './recortes.js';
import { plano, suave } from './luz.js';
import { desenharSalazar } from './elenco.js';
import { caixaEm, emissor, lerp, tela, texDe, papel, pendente, calendarioAno, retratoSalazar } from './objetos.js';

const TETO = 3.4, MESA = 0.76;
let G = null;
function montar() {
  if (G) return G;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0a0604');
  const caixa = caixaEm(scene);
  /* ---- gabinete (em volta da origem) ---- */
  const lamb = T.material(T.repetir(T.madeira(101, [86, 50, 28]), 3, 1), { roughness: 0.5 });
  const pp = T.material(T.repetir(T.papelParede(141, '#7a2a24', '#6a2420', '#c9a23a', '#3a4a2a'), 2.5, 1.4), { roughness: 0.85 });
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(8, 7), T.material(T.repetir(T.espinhaDePeixe(103, [0.85, 0.5, 0.28]), 4, 3), { roughness: 0.45 }));
  piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, 0); piso.receiveShadow = true; scene.add(piso);
  caixa(7, TETO, 0.1, pp, 0, TETO / 2, -2.2); caixa(7, 1.3, 0.05, lamb, 0, 0.65, -2.13);
  caixa(0.1, TETO, 6, pp, -3.0, TETO / 2, 0.6); caixa(0.05, 1.3, 6, lamb, -2.93, 0.65, 0.6);
  caixa(0.1, TETO, 6, pp, 3.0, TETO / 2, 0.6); caixa(0.05, 1.3, 6, lamb, 2.93, 0.65, 0.6);
  caixa(7, 0.1, 7, T.material(T.repetir(T.rebocoClaro(105, '#e8dcc0'), 2, 2)), 0, TETO, 0.6);
  /* janela alta com cortina de veludo e luz de fim de tarde */
  const vidro = (() => { const cv = tela(256, 512), c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#f6c88a'); g.addColorStop(1, '#f8e8c8'); c.fillStyle = g; c.fillRect(0, 0, 256, 512); return texDe(cv); })();
  const jan = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.2), new THREE.MeshBasicMaterial({ map: vidro, color: new THREE.Color(1.5, 1.5, 1.5) })); jan.position.set(-1.7, 1.9, -2.14); scene.add(jan);
  const branco = new THREE.MeshStandardMaterial({ color: '#efe6d0', roughness: 0.6 });
  for (const x of [-2.28, -1.7, -1.12]) caixa(0.06, 2.3, 0.06, branco, x, 1.9, -2.1); for (const y of [0.8, 1.9, 3.0]) caixa(1.2, 0.06, 0.06, branco, -1.7, y, -2.1);
  const cort = T.material(T.repetir(T.veludo(107, [110, 20, 24], 12), 1, 1), { roughness: 0.9 });
  for (const x of [-2.5, -0.9]) caixa(0.35, 2.7, 0.08, cort, x, 1.85, -2.0);
  /* estante de livros à direita */
  caixa(1.6, 2.4, 0.4, lamb, 2.0, 1.2, -1.95);
  const r = T.rng(109); for (let p = 0; p < 4; p++) for (let i = 0; i < 12; i++) caixa(0.1, 0.3 + r() * 0.08, 0.26, new THREE.MeshStandardMaterial({ color: ['#6a1e1e', '#1e3a5a', '#2a4a2a', '#8a6a2a'][(i + p) % 4], roughness: 0.7 }), 1.3 + i * 0.12, 0.35 + p * 0.55 + 0.17, -1.85);
  /* calendário grande na parede (vira os anos) e o retrato */
  const cal = calendarioAno(); const calM = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.52), papel(cal.t, 0.12)); calM.position.set(0.95, 1.75, -2.13); scene.add(calM);
  caixa(0.46, 0.58, 0.03, lamb, 0.95, 1.75, -2.15);
  /* mesa de trabalho: tampo de couro verde, papéis, tinteiro, candeeiro verde */
  const mesaMad = T.material(T.madeira(111, [70, 38, 20]));
  caixa(1.7, 0.06, 0.85, mesaMad, 0, MESA - 0.03, -0.9); caixa(1.6, 0.68, 0.75, mesaMad, 0, 0.36, -0.95);
  caixa(1.2, 0.005, 0.55, new THREE.MeshStandardMaterial({ color: '#1e4a2e', roughness: 0.5 }), 0, MESA + 0.003, -0.85);
  for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.29), new THREE.MeshStandardMaterial({ color: '#d8d2c2', roughness: 0.9 })); f.rotation.x = -Math.PI / 2; f.rotation.z = (i - 2) * 0.08; f.position.set(-0.35 + i * 0.02, MESA + 0.006 + i * 0.002, -0.7); scene.add(f); }
  const lampVerde = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.12, 0.1, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#1e6a3a', roughness: 0.3, side: THREE.DoubleSide })); lampVerde.position.set(0.55, MESA + 0.4, -1.0); scene.add(lampVerde);
  caixa(0.02, 0.38, 0.02, new THREE.MeshStandardMaterial({ color: '#c9a23a', metalness: 0.8, roughness: 0.3 }), 0.55, MESA + 0.19, -1.05);
  const lb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), emissor('#ffe7bf', 8)); lb.position.set(0.55, MESA + 0.36, -1.0); scene.add(lb);
  const lpt = new THREE.PointLight('#ffd49a', 2.2, 3, 1.6); lpt.position.set(0.55, MESA + 0.3, -0.95); scene.add(lpt);
  /* cadeira de espaldar alto atrás dele */
  caixa(0.6, 1.2, 0.08, T.material(T.veludo(113, [90, 20, 24], 6)), 0, 1.0, -1.75);
  const luz = pendente(scene, 0, 2.6, -0.6, TETO, { k: 4 });
  const sol = new THREE.SpotLight('#ffc888', 30, 12, 0.6, 0.5, 1.2); sol.position.set(-1.7, 2.6, -3.5); sol.target.position.set(0.2, 0.6, 0.2); scene.add(sol, sol.target);
  scene.add(new THREE.HemisphereLight('#ffe8d0', '#3a2414', 0.9));
  const enche = new THREE.PointLight('#ffe0c0', 3.2, 8, 1.4); enche.position.set(0.3, 1.8, 1.6); scene.add(enche);
  const sal = { h: 1.7 }; sal.r = recorte({ desenho: (c, a) => desenharSalazar(c, a, { sentado: true }) }, { altura: 1.7, corte: 0.66, res: 1.6, largura: 800, pernas: { calca: '#24262e', assento: 0.5 } }); scene.add(sal.r.mesh);
  sal.r.mesh.position.set(0, 0.5, -1.45);

  /* ---- terraço do forte no Estoril (x em torno de 20) ---- */
  const X = 20;
  const ter = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), T.material(T.repetir(T.calcada(115), 4, 4), { roughness: 0.8 })); ter.rotation.x = -Math.PI / 2; ter.position.set(X, 0, 0); ter.receiveShadow = true; scene.add(ter);
  const marC = (() => { const cv = tela(256, 512), c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#4a98e0'); g.addColorStop(0.55, '#bfe0f6'); g.addColorStop(0.56, '#1e5a8a'); g.addColorStop(1, '#2a78a8'); c.fillStyle = g; c.fillRect(0, 0, 256, 512);
    c.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 60; i++) c.fillRect(Math.random() * 256, 300 + Math.random() * 200, 18, 2); return texDe(cv); })();
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.MeshBasicMaterial({ map: marC, color: new THREE.Color(1.1, 1.1, 1.1) })); mar.position.set(X, 4, -12); scene.add(mar);
  const pedra = T.material(T.repetir(T.rebocoClaro(117, '#efe6d2'), 4, 1));
  caixa(8, 0.12, 0.35, pedra, X, 0.95, -2.5); caixa(8, 0.12, 0.4, pedra, X, 0.06, -2.5);
  for (let i = 0; i < 22; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.78, 10), pedra); b.position.set(X - 3.9 + i * 0.37, 0.5, -2.5); b.castShadow = true; scene.add(b); }
  /* vaso com sardinheiras (camada da frente) */
  const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.42, 18), new THREE.MeshStandardMaterial({ color: '#b8582a', roughness: 0.8 })); vaso.position.set(X + 1.35, 0.21, 0.9); scene.add(vaso);
  for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshStandardMaterial({ color: i % 3 ? '#d8202a' : '#3a7a2a' })); f.position.set(X + 1.35 + Math.cos(i) * 0.14, 0.5 + (i % 3) * 0.04, 0.9 + Math.sin(i) * 0.14); scene.add(f); }
  /* cadeira de lona listrada (grupo com eixo nas pernas de trás) */
  const lona = new THREE.MeshStandardMaterial({ map: T.listrado('#f0ebe0', '#2a6a4a', 10), roughness: 0.85, side: THREE.DoubleSide });
  const pau = T.material(T.madeira(119, [150, 110, 64]));
  const cad = new THREE.Group(); cad.position.set(X, 0, -0.55); scene.add(cad); const cc = caixaEm(cad);
  for (const s of [-1, 1]) { cc(0.04, 0.04, 0.95, pau, s * 0.3, 0.38, 0.1); cc(0.04, 0.8, 0.04, pau, s * 0.3, 0.6, -0.32); cc(0.04, 0.4, 0.04, pau, s * 0.3, 0.2, 0.5); }
  const assento = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.95), lona); assento.rotation.x = -Math.PI / 2 + 0.25; assento.position.set(0, 0.38, 0.1); cad.add(assento);
  const encosto = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.8), lona); encosto.rotation.x = -0.35; encosto.position.set(0, 0.68, -0.3); cad.add(encosto);
  const sal2 = { h: 1.7 }; sal2.r = recorte({ desenho: (c, a) => desenharSalazar(c, a, { sentado: true }) }, { altura: 1.7, corte: 0.66, res: 1.6, largura: 800, pernas: { calca: '#24262e', assento: 0.42 } }); cad.add(sal2.r.mesh);
  sal2.r.mesh.position.set(0, 0.42, -0.05);
  const solT = new THREE.DirectionalLight('#fff0d8', 3.2); solT.position.set(X + 6, 10, 6); solT.target.position.set(X, 0.5, 0); solT.castShadow = true; solT.shadow.mapSize.set(2048, 2048);
  Object.assign(solT.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, far: 30 }); solT.shadow.bias = -0.0005; scene.add(solT, solT.target);
  G = { scene, cal, sal, sal2, cad, _ano: 0, visual: { exposicao: 1.0, bloom: { forca: 0.55, raio: 0.5, limiar: 1.05 }, vinheta: 0.5 } };
  return G;
}
function rede(p, a, t) { const q = Math.floor(t * 15); if (p._q === q) return; p._q = q; p.r.redesenhar(a); }
const CEDE = 58.38, CONGELA = 58.62, CARIMBO = 59.15;
export const planos = [
  /* P28: plano médio dele à mesa; o calendário vira 1932 -> 1968 em "trinta e seis anos"; a câmera desliza de lado (um movimento) */
  plano(28, montar, { pos: [-0.6, 1.4, 1.9], alvo: [0.45, 1.3, -1.6], mm: 28 }, (G, t) => {
    G.sal.r.mesh.visible = true; G.sal2.r.mesh.visible = false;
    const u = suave((t - 56.1) / 1.0), ano = Math.round(lerp(1932, 1968, u));
    if (ano !== G._ano) { G._ano = ano; G.cal.desenhar(ano, ano === 1968); }
    rede(G.sal, { braco: [...bracoAte(-1, 150, 500), ...bracoAte(1, 350, 500)], frente: true, olhar: 0, boca: 0 }, t);
  }, { mover(c, tl, t, M) { const u = suave(tl / (M.fim - M.ini)); c.fov = 2 * Math.atan(18 / 28) * 180 / Math.PI; c.position.set(lerp(-0.7, 0.1, u), 1.4, lerp(1.95, 1.7, u)); c.lookAt(lerp(0.3, 0.5, u), 1.3, -1.6); } }),
  /* P29: terraço; a cadeira cede para trás em "cadeira", congela antes da queda; vermelho e carimbo 1968 */
  plano(29, montar, { pos: [21.5, 1.05, 2.4], alvo: [20, 0.75, -0.5], mm: 30 }, (G, t) => {
    G.sal.r.mesh.visible = false; G.sal2.r.mesh.visible = true;
    const tt = Math.min(t, CONGELA), v = suave((tt - CEDE) / 0.28);
    G.cad.rotation.x = -0.42 * v; G.cad.position.y = -0.04 * v; G.cad.position.z = -0.55 - 0.1 * v;
    rede(G.sal2, { braco: v > 0 ? [...bracoAte(-1, 60, 260), ...bracoAte(1, 440, 260)] : [...bracoAte(-1, 170, 520), ...bracoAte(1, 330, 520)], frente: true, olhar: 0, boca: v > 0 ? 0.6 : 0, piscar: 0 }, tt);
  }, { plano: { depois: (ctx, tl, t) => {
    if (t < CONGELA) return;
    const a = suave((t - CONGELA) / 0.15); ctx.fillStyle = `rgba(150,0,10,${0.35 * a})`; ctx.fillRect(-200, -200, 1480, 2320);
    if (t >= CARIMBO) { const k = suave((t - CARIMBO) / 0.12), s = 1.6 - 0.6 * k; ctx.save(); ctx.translate(505, 820); ctx.rotate(-0.12); ctx.scale(s, s); ctx.globalAlpha = k;
      ctx.lineWidth = 14; ctx.strokeStyle = '#ff2a2f'; ctx.strokeRect(-230, -100, 460, 200); ctx.font = '900 150px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ff2a2f'; ctx.fillText('1968', 0, 8); ctx.restore(); }
  } } }),
];
