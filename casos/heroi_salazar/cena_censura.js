/* Sala da Comissão de Censura (dia): P11 o contínuo traz as provas do jornal, P12 o lápis azul risca (close),
   P13 o censor sob a luminária verde risca mais, P14 o carimbo "VISADO PELA COMISSÃO DE CENSURA".
   Montada UMA vez; o censor fica sempre à mesa e o contínuo, depois de entregar, fica de pé à direita (erro 1).
   Escala (erro 7): mesa 1,6 x 0,8 m a 0,76 m; prova 36 x 50 cm; lápis 17 cm; carimbo 7 x 5 cm; gente 1,7 m. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { recorte, bracoAte } from './recortes.js';
import { plano, suave } from './luz.js';
import * as E from './elenco.js';
import { caixaEm, emissor, piscar, lerp, tela, texDe, papel, provaJornal, retratoSalazar, pendente, jornal2D, caneta2D } from './objetos.js';

const TETO = 3.1, MESA = 0.76;
const PROVA = { x: 0.02, z: -0.86, w: 0.36, h: 0.5 };
const CONTINUO = { seed: 72, pele: '#e8b48e', cabelo: 'curto', corCabelo: '#2e2119', roupa: 'jaqueta', corRoupa: '#6a5a44', humor: 'neutra', iris: '#4a3a2a' };
let S = null;
function montar() {
  if (S) return S;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0a0806');
  const caixa = caixaEm(scene);
  /* piso de tacos, papel de parede verde com lambris de madeira até 1,1 m, teto claro */
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), T.material(T.repetir(T.espinhaDePeixe(17, [0.9, 0.55, 0.3]), 4, 4), { roughness: 0.5 }));
  piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, 0); piso.receiveShadow = true; scene.add(piso);
  const parede = T.material(T.repetir(T.papelParede(111, '#7fa07a', '#6e8f6a', '#8a3a2a', '#e0d6b0'), 2.5, 1.4), { roughness: 0.85 });
  const lambris = T.material(T.repetir(T.madeira(41, [92, 54, 30]), 3, 1));
  caixa(5.0, TETO, 0.1, parede, 0, TETO / 2, -2.5); caixa(5.0, 1.1, 0.06, lambris, 0, 0.55, -2.42); caixa(5.0, 0.06, 0.1, lambris, 0, 1.12, -2.4);
  for (const s of [-1, 1]) { caixa(0.1, TETO, 6, parede, s * 2.5, TETO / 2, 0.5); caixa(0.06, 1.1, 6, lambris, s * 2.44, 0.55, 0.5); caixa(0.1, 0.06, 6, lambris, s * 2.42, 1.12, 0.5); }
  caixa(5.0, 0.1, 6, T.material(T.repetir(T.rebocoClaro(48, '#d8d0bc'), 2, 2)), 0, TETO, 0.5);
  /* janela alta no fundo à esquerda: telhados de Lisboa ao sol, persiana meio aberta */
  const jan = tela(512, 640), jc = jan.getContext('2d'); { const g = jc.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#7ab0e8'); g.addColorStop(1, '#cfe2f4'); jc.fillStyle = g; jc.fillRect(0, 0, 512, 640);
    const r = T.rng(9); for (let i = 0; i < 9; i++) { const x = i * 60 - 10, h = 200 + r() * 160; jc.fillStyle = ['#f2e6cc', '#e8c27a', '#f0d0b8', '#dfe6ec'][i % 4]; jc.fillRect(x, 640 - h, 64, h); jc.fillStyle = '#c0603a'; jc.fillRect(x - 4, 640 - h - 18, 72, 22);
      for (let k = 0; k < 4; k++) { jc.fillStyle = '#5a6a7a'; jc.fillRect(x + 12, 640 - h + 20 + k * 44, 14, 22); jc.fillRect(x + 38, 640 - h + 20 + k * 44, 14, 22); } } }
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), new THREE.MeshBasicMaterial({ map: texDe(jan), color: new THREE.Color(1.25, 1.25, 1.25) })); vidro.position.set(-1.35, 1.85, -2.44); scene.add(vidro);
  const branco = new THREE.MeshStandardMaterial({ color: '#efe8da', roughness: 0.6 });
  for (const x of [-1.93, -1.35, -0.77]) caixa(0.07, 1.6, 0.08, branco, x, 1.85, -2.4); for (const y of [1.06, 2.64]) caixa(1.24, 0.07, 0.08, branco, -1.35, y, -2.4);
  caixa(1.36, 0.05, 0.22, branco, -1.35, 1.03, -2.33);
  const persiana = new THREE.MeshStandardMaterial({ color: '#d8c9a0', roughness: 0.7 });
  for (let i = 0; i < 9; i++) { const l = caixa(1.1, 0.02, 0.07, persiana, -1.35, 2.6 - i * 0.075, -2.34); l.rotation.x = 0.9; }
  /* retrato da caricatura na parede (moldura dourada) e o relógio */
  const ouro = new THREE.MeshStandardMaterial({ color: '#c9a23a', metalness: 0.8, roughness: 0.3 });
  caixa(0.56, 0.72, 0.04, ouro, 0.55, 1.95, -2.43);
  const ret = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.64), papel(retratoSalazar(), 0.12)); ret.position.set(0.55, 1.95, -2.4); scene.add(ret);
  const rel = tela(256, 256), rc = rel.getContext('2d'); rc.fillStyle = '#f4efe2'; rc.beginPath(); rc.arc(128, 128, 120, 0, 7); rc.fill(); rc.lineWidth = 12; rc.strokeStyle = '#2a2016'; rc.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; rc.fillStyle = '#2a2016'; rc.fillRect(128 + Math.sin(a) * 96 - 4, 128 - Math.cos(a) * 96 - 4, 8, 8); }
  rc.lineWidth = 8; rc.beginPath(); rc.moveTo(128, 128); rc.lineTo(128 + 50, 128 - 20); rc.moveTo(128, 128); rc.lineTo(128 - 10, 128 - 80); rc.stroke();
  const relM = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), papel(texDe(rel), 0.1)); relM.position.set(1.55, 2.2, -2.43); scene.add(relM);
  /* arquivos de aço com gavetas etiquetadas na parede esquerda; prateleira de pastas atrás à direita */
  const aco = new THREE.MeshStandardMaterial({ color: '#5a6a5e', metalness: 0.5, roughness: 0.45 });
  const etq = tela(256, 96), ec = etq.getContext('2d'); ec.fillStyle = '#f4efe2'; ec.fillRect(0, 0, 256, 96); ec.fillStyle = '#1a1a1e'; ec.font = '900 52px Poppins'; ec.textAlign = 'center'; ec.fillText('PROCESSOS', 128, 66);
  const etqM = papel(texDe(etq), 0.08);
  for (const z of [-1.9, -1.3]) { caixa(0.55, 1.4, 0.55, aco, -2.18, 0.7, z);
    for (let k = 0; k < 4; k++) { caixa(0.02, 0.3, 0.48, new THREE.MeshStandardMaterial({ color: '#6c7c70', metalness: 0.5, roughness: 0.4 }), -1.9, 0.2 + k * 0.34, z);
      const e = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.06), etqM); e.position.set(-1.885, 0.27 + k * 0.34, z); e.rotation.y = Math.PI / 2; scene.add(e); } }
  const madEsc = T.material(T.madeira(43, [70, 40, 22]));
  caixa(1.4, 2.0, 0.35, madEsc, 1.6, 1.0, -2.25);
  const r = T.rng(81); for (let p = 0; p < 4; p++) { caixa(1.32, 0.03, 0.32, madEsc, 1.6, 0.4 + p * 0.45, -2.2);
    for (let i = 0; i < 14; i++) caixa(0.06, 0.32, 0.26, new THREE.MeshStandardMaterial({ color: ['#b38a4a', '#8a6a3a', '#c9a86a', '#5a3a2a'][Math.floor(r() * 4)], roughness: 0.8 }), 1.0 + i * 0.088, 0.58 + p * 0.45, -2.15); }
  /* porta à direita (o contínuo entra por ela) */
  caixa(0.08, 2.15, 0.95, T.material(T.madeira(45, [96, 58, 32])), 2.44, 1.08, 0.2);
  /* mesa do censor: madeira escura com tampo de couro verde; pilha de provas; tinteiro; luminária de banco */
  const madM = T.material(T.madeira(47, [80, 44, 22]));
  caixa(1.6, 0.05, 0.8, madM, 0, MESA - 0.03, -1.0); caixa(1.44, 0.01, 0.64, new THREE.MeshStandardMaterial({ color: '#2f5a3a', roughness: 0.6 }), 0, MESA - 0.002, -1.0);
  caixa(1.56, 0.7, 0.05, madM, 0, 0.36, -0.62); for (const s of [-1, 1]) caixa(0.42, 0.7, 0.76, madM, s * 0.58, 0.36, -1.0);
  const pilha = new THREE.Group(); scene.add(pilha);
  const provaFixa = (() => { const p = provaJornal(); p.desenhar([0, 0, 0]); return p.t; })();
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.42), papel(provaFixa, 0)); f.rotation.x = -Math.PI / 2; f.rotation.z = (i % 3 - 1) * 0.06; f.position.set(0.52, MESA + 0.004 + i * 0.004, -0.92); f.receiveShadow = true; f.material.color.setScalar(0.62); pilha.add(f); }
  const tint = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.06, 16), new THREE.MeshStandardMaterial({ color: '#1a2a6a', roughness: 0.1, metalness: 0.2 })); tint.position.set(-0.28, MESA + 0.03, -1.22); scene.add(tint);
  /* almofada de tinta do carimbo */
  caixa(0.12, 0.02, 0.08, new THREE.MeshStandardMaterial({ color: '#2a2a2e' }), 0.4, MESA + 0.01, -0.62 - 0.0 + -0.0 - 0.06);
  /* luminária de banco: base de latão, cúpula de vidro verde, lâmpada forte (halo) e spot sobre a prova */
  const lat = new THREE.MeshStandardMaterial({ color: '#c9a23a', metalness: 0.85, roughness: 0.25 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.03, 20), lat); base.position.set(-0.5, MESA + 0.015, -1.15); scene.add(base);
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8), lat); haste.position.set(-0.5, MESA + 0.2, -1.15); scene.add(haste);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.13, 0.12, 24, 1, true, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#1e7a3a', emissive: '#1e7a3a', emissiveIntensity: 0.6, roughness: 0.2, side: THREE.DoubleSide }));
  cup.rotation.z = Math.PI / 2; cup.rotation.y = Math.PI / 2; cup.position.set(-0.5, MESA + 0.4, -1.05); cup.scale.set(1, 1.6, 1); scene.add(cup);
  const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), emissor('#fff0cc', 6)); bulbo.position.set(-0.5, MESA + 0.36, -1.03); scene.add(bulbo);
  const spot = new THREE.SpotLight('#ffe2b0', 1.4, 3, 0.9, 0.6, 1.4); spot.position.set(-0.48, MESA + 0.36, -1.0); spot.target.position.set(0.0, MESA, -0.86); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -0.0006; scene.add(spot, spot.target);
  /* luz geral: pendente do teto, sol da janela, céu e enchimento do lado da câmera */
  const luz = pendente(scene, 0.3, 2.55, -0.6, TETO, { k: 5, sombra: false });
  const sol = new THREE.DirectionalLight('#fff0d8', 1.6); sol.position.set(-2.5, 4, -4); sol.target.position.set(0, 0.8, -0.9); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03;
  Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 3, bottom: -2, far: 20 }); scene.add(sol, sol.target);
  const hemi = new THREE.HemisphereLight('#e8eef8', '#5a4030', 1.1); scene.add(hemi);
  const enche = new THREE.PointLight('#ffe8d0', 3.5, 8, 1.4); enche.position.set(0.4, 2.0, 1.5); scene.add(enche);
  /* a prova da vez: textura que recebe os riscos e o carimbo */
  const prova = provaJornal(); const provaM = new THREE.Mesh(new THREE.PlaneGeometry(PROVA.w, PROVA.h), papel(prova.t, 0)); provaM.material.color.setScalar(0.62);
  provaM.rotation.x = -Math.PI / 2; provaM.rotation.z = 0.04; provaM.position.set(PROVA.x, MESA + 0.006, PROVA.z); provaM.receiveShadow = true; scene.add(provaM);
  /* lápis azul (P12) e carimbo (P14) em 3D */
  const lapis = new THREE.Group(); scene.add(lapis);
  const corpoL = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.15, 6), new THREE.MeshStandardMaterial({ color: '#1a4fe0', roughness: 0.4 })); corpoL.position.y = 0.095; lapis.add(corpoL);
  const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.0045, 0.02, 6), new THREE.MeshStandardMaterial({ color: '#e8c89a', roughness: 0.7 })); ponta.rotation.x = Math.PI; ponta.position.y = 0.01; lapis.add(ponta);
  const mina = new THREE.Mesh(new THREE.ConeGeometry(0.0018, 0.007, 6), new THREE.MeshStandardMaterial({ color: '#1a4fe0' })); mina.rotation.x = Math.PI; mina.position.y = 0.0035; lapis.add(mina);
  const carimbo = new THREE.Group(); scene.add(carimbo);
  const cc = caixaEm(carimbo); cc(0.075, 0.012, 0.05, new THREE.MeshStandardMaterial({ color: '#5a1a7a', roughness: 0.6 }), 0, 0.006, 0); cc(0.08, 0.025, 0.055, madM, 0, 0.024, 0);
  const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.07, 12), madM); cabo.position.y = 0.07; carimbo.add(cabo);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 10), madM); bola.position.y = 0.115; carimbo.add(bola);
  /* gente: o censor sentado (de frente), o contínuo de pé */
  const censor = { o: { ...E.CENSOR, sentado: true }, h: 1.7 }; censor.r = recorte(censor.o, { altura: 1.7, corte: 0.66, res: 1.8, largura: 900 }); scene.add(censor.r.mesh);
  const continuo = { o: { ...CONTINUO }, h: 1.68 }; continuo.r = recorte(continuo.o, { altura: 1.68, res: 1.6, largura: 700 }); scene.add(continuo.r.mesh);
  /* braço 3D do censor (manga do terno + punho) para segurar o lápis e o carimbo nos closes */
  const braco = new THREE.Group(); scene.add(braco);
  const manga = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.24, 14), new THREE.MeshStandardMaterial({ color: E.CENSOR.corRoupa, roughness: 0.8 })); manga.rotation.x = Math.PI / 2; manga.position.z = 0.14; braco.add(manga);
  const punho = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 14), new THREE.MeshStandardMaterial({ color: '#f2eee4', roughness: 0.6 })); punho.rotation.x = Math.PI / 2; punho.position.z = 0.028; braco.add(punho);
  const mao = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), new THREE.MeshStandardMaterial({ color: E.CENSOR.pele, roughness: 0.7 })); mao.scale.set(1, 0.85, 1.15); braco.add(mao);
  S = { scene, braco, prova, provaM, pilha, lapis, carimbo, censor, continuo, spot, bulbo, _riscos: '',
    visual: { exposicao: 1.0, bloom: { forca: 0.55, raio: 0.5, limiar: 1.05 }, vinheta: 0.45 } };
  return S;
}

/* ponto da prova (textura 800 x 1120) no mundo */
const naProva = (u, v) => new THREE.Vector3(PROVA.x + (u / 800 - 0.5) * PROVA.w, MESA + 0.007, PROVA.z + (v / 1120 - 0.5) * PROVA.h);
/* riscos pelo tempo do filme: 1º parágrafo no P12, 2º e 3º no P13 */
const cl = (x) => Math.min(1, Math.max(0, x));
const riscosEm = (t) => [cl((t - 23.99) / 1.35), cl((t - 25.59) / 0.65), cl((t - 26.25) / 0.55)];
const PARAG = [[40, 250, 9], [290, 418, 7], [540, 600, 8]];
/* ponta do lápis: onde o risco do parágrafo i está agora */
function pontaRisco(i, u) { const [x, y, n] = PARAG[i]; const k = Math.min(n - 1, Math.floor(u * n)), f = Math.min(1, u * n - k); return [x - 6 + 222 * f, y + k * 28 + 4]; }

function rede(p, a, t, f = 0) { const q = Math.floor(t * 15); if (p._q === q) return; p._q = q; p.r.redesenhar({ piscar: piscar(t, f), ...a }); }
function arrumar(S, t, carimbo = 0) {
  S.censor.r.mesh.position.set(0, 0.5, -1.36); S.censor.r.mesh.rotation.set(0, 0, 0); S.censor.r.mesh.visible = true;
  S.continuo.r.mesh.position.set(1.05, 0, -1.0); S.continuo.r.mesh.rotation.set(0, -0.55, 0); S.continuo.r.mesh.visible = true;
  S.lapis.visible = false; S.carimbo.visible = false; S.braco.visible = false; S.pilha.visible = t > 22.81; S.provaM.visible = t > 22.81;
  const rs = riscosEm(t), chave = rs.map(x => Math.round(x * 60)).join(',') + '|' + Math.round(carimbo * 30);
  if (S._riscos !== chave) { S._riscos = chave; S.prova.desenhar(rs, carimbo); }
}
/* põe o punho 3D em p, com a manga apontando para o ombro do censor */
const _o = new THREE.Vector3();
function segura(S, p) { S.braco.visible = true; S.braco.position.copy(p); _o.set(0.3, 1.3, -1.36); S.braco.lookAt(_o); }
const MAOS_MESA = [...bracoAte(-1, 196, 500), ...bracoAte(1, 304, 500)];
const ESTADOS = {
  /* P11: o contínuo entra pela direita com as provas e põe na mesa; o censor olha para ele */
  entrega(S, t, tl) { arrumar(S, t);
    const anda = suave(tl / 0.9), pos = tl < 1.15;
    S.continuo.r.mesh.position.x = lerp(2.0, 1.05, anda); S.continuo.r.mesh.position.y = 0.02 * Math.abs(Math.sin(tl * 9)) * (1 - anda);
    const hx = pos ? lerp(170, 120, suave((tl - 0.85) / 0.3)) : 150, hy = pos ? 430 : 560;
    rede(S.continuo, { braco: [...bracoAte(-1, hx, hy), 0.12, 0.05], frente: pos, olhar: -1, depois: (c) => { if (pos) jornal2D(c, hx, hy - 40, 170, 230); } }, t, 0.4);
    S.censor.o.humor = 'brava'; rede(S.censor, { braco: MAOS_MESA, frente: true, olhar: tl < 1.2 ? 0.9 : 0, depois: (c) => caneta2D(c, 304, 500, 0.5, '#1a4fe0') }, t); },
  /* P12: close na prova: o lápis azul risca o parágrafo linha por linha */
  risca(S, t, tl) { arrumar(S, t);
    const rs = riscosEm(t), i = rs[0] < 1 ? 0 : 1, [u, v] = pontaRisco(i, rs[i]);
    S.lapis.visible = true; S.lapis.position.copy(naProva(u, v)); S.lapis.rotation.set(-0.45, 0, -0.25);
    segura(S, S.lapis.localToWorld(new THREE.Vector3(0, 0.12, 0)));
    rede(S.censor, { braco: [...bracoAte(-1, 196, 500), ...bracoAte(1, 280, 520)], frente: true, olhar: 0 }, t);
    rede(S.continuo, { braco: [0.12, 0.05, 0.12, 0.05], olhar: -1 }, t, 0.4); },
  /* P13: o censor sob a luminária risca mais (o lápis na mão dele) */
  censor(S, t, tl) { arrumar(S, t);
    const px = 270 + 40 * Math.sin(tl * 14), py = 505 + 6 * Math.cos(tl * 9);
    S.censor.o.humor = 'brava'; rede(S.censor, { braco: [...bracoAte(-1, 190, 505), ...bracoAte(1, px, py)], frente: true, olhar: 0, depois: (c) => caneta2D(c, px, py, 0.5, '#1a4fe0') }, t);
    rede(S.continuo, { braco: [0.12, 0.05, 0.12, 0.05], olhar: -1 }, t, 0.4); },
  /* P14: o carimbo desce e bate; o roxo "VISADO PELA COMISSÃO DE CENSURA" aparece */
  carimba(S, t, tl) {
    const desce = suave((tl - 0.25) / 0.35), bateu = tl > 0.6, sobe = suave((tl - 1.0) / 0.4);
    arrumar(S, t, bateu ? 1 : 0);
    const alvo = naProva(400, 960), h = bateu ? 0.22 * sobe : 0.22 * (1 - desce);
    S.carimbo.visible = true; S.carimbo.position.set(alvo.x, alvo.y + h + (bateu && tl < 0.68 ? -0.003 : 0), alvo.z); S.carimbo.rotation.set(0, -0.09, 0); segura(S, S.carimbo.position.clone().add(new THREE.Vector3(0, 0.13, 0)));
    const hy = 520;
    S.censor.o.humor = 'brava'; rede(S.censor, { braco: [...bracoAte(-1, 196, 500), ...bracoAte(1, 330, hy)], frente: true, olhar: 0 }, t);
    rede(S.continuo, { braco: [0.12, 0.05, 0.12, 0.05], olhar: -1 }, t, 0.4); },
};
const P = (n, est, cam, op) => plano(n, montar, cam, (S, t, tl) => ESTADOS[est](S, t, tl), op);
export const planos = [
  P(11, 'entrega', { pos: [0.8, 1.6, 1.3], alvo: [0.42, 1.05, -1.1], mm: 26 }),
  P(12, 'risca', { pos: [0.1, 1.28, -0.52], alvo: [-0.02, 0.77, -0.96], mm: 35 }),
  P(13, 'censor', { pos: [-0.3, 1.25, 0.15], alvo: [-0.12, 1.05, -1.3], mm: 30 }),
  P(14, 'carimba', { pos: [0.1, 1.2, -0.28], alvo: [0.03, 0.8, -0.8], mm: 32 }),
];
