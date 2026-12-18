/* Sua casa em Lisboa (sala): P20 de madrugada batem na porta, P21 a porta abre e são dois agentes de chapéu,
   P27 de dia, sua esposa com o passaporte e você assinando a autorização.
   Montada UMA vez; muda só a hora (momento) e a câmera. Momentos: 'noite' (P20-P21), 'dia' (P27).
   Escala (erro 7): porta 2,1 x 0,9 m, mesa 0,76 m, gente 1,62-1,8 m, passaporte 9 x 12,5 cm, folha 21 x 27 cm. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { recorte, bracoAte } from './recortes.js';
import { plano, suave } from './luz.js';
import * as E from './elenco.js';
import { caixaEm, emissor, piscar, lerp, tela, texDe, papel, pendente, passaporte, autorizacao, caneta2D } from './objetos.js';

const TETO = 2.9, MESA = 0.76;
let K = null;
function montar() {
  if (K) return K;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#050403');
  const caixa = caixaEm(scene);
  /* piso de tacos; paredes: barra de azulejo azul até 1,2 m e papel de parede florido por cima */
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), T.material(T.repetir(T.tabuado(43, [0.9, 0.55, 0.32]), 4, 3), { roughness: 0.55 }));
  piso.rotation.x = -Math.PI / 2; piso.position.set(1, 0, 0.5); piso.receiveShadow = true; scene.add(piso);
  const pp = T.material(T.repetir(T.papelParede(121, '#d8b878', '#c4a262', '#a03a2a', '#4a6a3a'), 2.5, 1.2), { roughness: 0.85 });
  const az = T.material(T.repetir(T.azulejo(205), 6, 1.5), { roughness: 0.25 }), azLado = T.material(T.repetir(T.azulejo(206), 7, 1.5), { roughness: 0.25 });
  const friso = new THREE.MeshStandardMaterial({ color: '#efe6d0', roughness: 0.5 });
  caixa(5.2, TETO, 0.1, pp, 0, TETO / 2, -2.5); caixa(5.2, 1.2, 0.04, az, 0, 0.6, -2.43); caixa(5.2, 0.06, 0.07, friso, 0, 1.22, -2.42);
  caixa(0.1, TETO, 6, pp, -2.6, TETO / 2, 0.5); caixa(0.04, 1.2, 6, azLado, -2.53, 0.6, 0.5); caixa(0.07, 0.06, 6, friso, -2.52, 1.22, 0.5);
  /* parede direita com o vão da porta (z -0.45 a 0.45) */
  caixa(0.1, TETO, 2.05, pp, 2.5, TETO / 2, -1.475); caixa(0.1, TETO, 3.05, pp, 2.5, TETO / 2, 1.975); caixa(0.1, TETO - 2.12, 0.9, pp, 2.5, (TETO + 2.12) / 2, 0);
  caixa(0.04, 1.2, 2.05, azLado, 2.43, 0.6, -1.475); caixa(0.04, 1.2, 3.05, azLado, 2.43, 0.6, 1.975); caixa(0.07, 0.06, 2.05, friso, 2.42, 1.22, -1.475); caixa(0.07, 0.06, 3.05, friso, 2.42, 1.22, 1.975);
  const mad = T.material(T.madeira(33, [80, 48, 26])), madEsc = T.material(T.madeira(35, [60, 34, 18]));
  for (const z of [-0.5, 0.5]) caixa(0.16, 2.2, 0.08, madEsc, 2.44, 1.1, z); caixa(0.16, 0.08, 1.08, madEsc, 2.44, 2.16, 0);
  caixa(5.2, 0.1, 6, T.material(T.repetir(T.rebocoClaro(49, '#e2dac8'), 2, 2)), 0, TETO, 0.5);
  /* a porta (dobradiça em z -0.45): almofadas, maçaneta de latão, olho mágico */
  const porta = new THREE.Group(); porta.position.set(2.47, 0, -0.45); scene.add(porta);
  const pc = caixaEm(porta); pc(0.06, 2.1, 0.9, mad, 0, 1.05, 0.45);
  for (const y of [0.55, 1.5]) pc(0.075, 0.7, 0.62, madEsc, 0, y, 0.45);
  const lat = new THREE.MeshStandardMaterial({ color: '#c9a23a', metalness: 0.85, roughness: 0.25 });
  const mac = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), lat); mac.position.set(-0.06, 1.0, 0.8); porta.add(mac);
  /* patamar da escada lá fora: azulejo verde, lâmpada nua (halo) que recorta os agentes */
  const pat = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3), new THREE.MeshStandardMaterial({ color: '#6a5a4a', roughness: 0.8 })); pat.rotation.x = -Math.PI / 2; pat.position.set(3.7, 0.001, 0); scene.add(pat);
  caixa(0.1, TETO, 3, T.material(T.repetir(T.azulejo(207, '#1a7a6a'), 4, 4), { roughness: 0.3 }), 4.6, TETO / 2, 0);
  for (const z of [-1.4, 1.4]) caixa(2.2, TETO, 0.1, T.material(T.repetir(T.rebocoClaro(51, '#a89878'), 1, 2)), 3.6, TETO / 2, z);
  const lampFora = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), emissor('#ffe2b0', 7)); lampFora.position.set(3.9, 2.55, 0.2); scene.add(lampFora);
  const luzFora = new THREE.PointLight('#ffd49a', 5, 5, 1.5); luzFora.position.set(3.9, 2.45, 0.2); luzFora.castShadow = true; luzFora.shadow.mapSize.set(1024, 1024); luzFora.shadow.bias = -0.001; scene.add(luzFora);
  /* janela no fundo: noite (lua, prédios) ou dia (sol) */
  const jan = new THREE.Group(); jan.position.set(-1.3, 0, -2.44); scene.add(jan);
  const ceu = (dia) => { const cv = tela(512, 640), c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 640);
    g.addColorStop(0, dia ? '#6aa6e8' : '#0e1a3a'); g.addColorStop(1, dia ? '#cfe4f6' : '#2a3a6a'); c.fillStyle = g; c.fillRect(0, 0, 512, 640);
    if (!dia) { c.fillStyle = '#f4ecd0'; c.beginPath(); c.arc(380, 120, 46, 0, 7); c.fill(); }
    const r = T.rng(dia ? 31 : 32); for (let i = 0; i < 8; i++) { const x = i * 68 - 10, h = 220 + r() * 170; c.fillStyle = dia ? ['#f2e6cc', '#e8c27a', '#f0d0b8', '#dfe6ec'][i % 4] : '#141a2a'; c.fillRect(x, 640 - h, 70, h);
      for (let k = 0; k < 4; k++) for (const dx of [12, 40]) { c.fillStyle = dia ? '#5a6a7a' : (r() < 0.25 ? '#f0b765' : '#0c101a'); c.fillRect(x + dx, 640 - h + 24 + k * 46, 16, 24); } }
    return texDe(cv); };
  const ceuN = ceu(false), ceuD = ceu(true);
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.4), new THREE.MeshBasicMaterial({ map: ceuN, color: new THREE.Color(1.2, 1.2, 1.2) })); vidro.position.set(0, 1.75, 0.01); jan.add(vidro);
  const branco = new THREE.MeshStandardMaterial({ color: '#efe8da', roughness: 0.6 });
  for (const x of [-0.58, 0, 0.58]) caixa(0.07, 1.5, 0.08, branco, x, 1.75, 0.05, jan); for (const y of [1.02, 2.48]) caixa(1.24, 0.07, 0.08, branco, 0, y, 0.05, jan);
  caixa(1.4, 0.05, 0.22, branco, 0, 0.99, 0.1, jan);
  const cortina = T.material(T.repetir(T.veludo(65, [40, 70, 130], 10), 1, 1), { roughness: 0.9 });
  for (const s of [-1, 1]) caixa(0.3, 1.8, 0.05, cortina, s * 0.8, 1.75, 0.12, jan);
  /* relógio de parede (madrugada: 3h10; de dia: 10h25) */
  const relCv = tela(256, 256), rc = relCv.getContext('2d'), relT = texDe(relCv);
  const desenharRel = (h, m) => { rc.fillStyle = '#f4efe2'; rc.beginPath(); rc.arc(128, 128, 120, 0, 7); rc.fill(); rc.lineWidth = 12; rc.strokeStyle = '#3a2416'; rc.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; rc.fillStyle = '#2a2016'; rc.fillRect(128 + Math.sin(a) * 96 - 5, 128 - Math.cos(a) * 96 - 5, 10, 10); }
    rc.lineCap = 'round'; const ah = (h + m / 60) * Math.PI / 6, am = m * Math.PI / 30;
    rc.lineWidth = 10; rc.beginPath(); rc.moveTo(128, 128); rc.lineTo(128 + Math.sin(ah) * 55, 128 - Math.cos(ah) * 55); rc.stroke();
    rc.lineWidth = 6; rc.beginPath(); rc.moveTo(128, 128); rc.lineTo(128 + Math.sin(am) * 85, 128 - Math.cos(am) * 85); rc.stroke(); relT.needsUpdate = true; };
  const relM = new THREE.Mesh(new THREE.CircleGeometry(0.16, 32), papel(relT, 0.1)); relM.position.set(0.55, 2.1, -2.43); scene.add(relM);
  /* aparador com prato azul e retrato de família */
  caixa(1.1, 0.85, 0.42, madEsc, 1.45, 0.425, -2.2);
  const prato = new THREE.Mesh(new THREE.CircleGeometry(0.16, 28), new THREE.MeshStandardMaterial({ color: '#2a5ab8', roughness: 0.2 })); prato.position.set(1.45, 1.1, -2.42); scene.add(prato);
  /* mesa com toalha de renda, duas cadeiras; folha da autorização na mesa (P27) */
  const toalha = new THREE.MeshStandardMaterial({ color: '#f0ead8', roughness: 0.85 });
  caixa(1.3, 0.04, 0.85, toalha, -0.3, MESA - 0.02, -1.0); caixa(1.32, 0.18, 0.87, toalha, -0.3, MESA - 0.1, -1.0);
  for (const [x, z] of [[-0.88, -1.36], [0.28, -1.36], [-0.88, -0.64], [0.28, -0.64]]) caixa(0.06, 0.6, 0.06, mad, x, 0.3, z);
  const cadeira = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const cx = caixaEm(g); cx(0.42, 0.04, 0.42, mad, 0, 0.45, 0);
    for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) cx(0.04, 0.45, 0.04, mad, a, 0.225, b); cx(0.42, 0.5, 0.04, mad, 0, 0.72, -0.19); return g; };
  cadeira(-0.3, -1.62, 0); cadeira(0.75, -0.9, -1.2);
  const aut = autorizacao(); const autM = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.27), papel(aut.t, 0)); autM.material.color.setScalar(0.8);
  autM.rotation.x = -Math.PI / 2; autM.rotation.z = -0.06; autM.position.set(-0.3, MESA + 0.004, -0.95); scene.add(autM);
  const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.16, 16), new THREE.MeshStandardMaterial({ color: '#2a5ab8', roughness: 0.2 })); vaso.position.set(0.15, MESA + 0.08, -1.25); scene.add(vaso);
  for (let i = 0; i < 4; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshStandardMaterial({ color: ['#d8202a', '#f2c230', '#e86a9a', '#d8202a'][i] })); fl.position.set(0.15 + (i - 1.5) * 0.035, MESA + 0.2 + (i % 2) * 0.03, -1.25); scene.add(fl); }
  /* luz: pendente sobre a mesa; lua fria pela janela; de dia, sol pela janela e céu */
  const luz = pendente(scene, -0.3, 2.25, -1.0, TETO, { k: 7 });
  const lua = new THREE.PointLight('#7d97d8', 1.8, 5, 2); lua.position.set(-1.3, 1.8, -2.0); scene.add(lua);
  const sol = new THREE.DirectionalLight('#fff0d8', 2.4); sol.position.set(-2.5, 4, -6); sol.target.position.set(-0.3, 0.8, -0.8); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03;
  Object.assign(sol.shadow.camera, { left: -3, right: 3, top: 3, bottom: -2, far: 20 }); scene.add(sol, sol.target);
  const hemi = new THREE.HemisphereLight('#c8d4f0', '#4a3424', 0.7); scene.add(hemi);
  const enche = new THREE.PointLight('#ffe0c0', 3, 8, 1.4); enche.position.set(0.2, 2.0, 1.4); scene.add(enche);
  /* gente */
  const pe = (o, h) => { const p = { o: { ...o }, h }; p.r = recorte(p.o, { altura: h, res: 1.6, largura: 700 }); scene.add(p.r.mesh); return p; };
  const voce = pe(E.VOCE, 1.72), esposa = pe(E.ESPOSA, 1.62), ag1 = pe(E.AGENTES[0], 1.8), ag2 = pe(E.AGENTES[1], 1.82);
  const voceSent = { o: { ...E.VOCE, sentado: true }, h: 1.7 }; voceSent.r = recorte(voceSent.o, { altura: 1.7, corte: 0.66, res: 1.8, largura: 900 }); scene.add(voceSent.r.mesh);
  const pass = passaporte();
  K = { scene, porta, vidro, ceuN, ceuD, luz, lua, sol, hemi, enche, luzFora, lampFora, desenharRel, aut, autM, voce, esposa, ag1, ag2, voceSent, pass, _m: '',
    visual: { exposicao: 1.0, bloom: { forca: 0.6, raio: 0.5, limiar: 1.05 }, vinheta: 0.5 } };
  return K;
}

const por = (p, x, y, z, ry = 0) => { p.r.mesh.position.set(x, y, z); p.r.mesh.rotation.set(0, ry, 0); p.r.mesh.visible = true; };
function arrumar(K, m) {
  for (const k of ['voce', 'esposa', 'ag1', 'ag2', 'voceSent']) K[k].r.mesh.visible = false;
  if (K._m !== m) { K._m = m; const noite = m === 'noite';
    K.vidro.material.map = noite ? K.ceuN : K.ceuD; K.vidro.material.needsUpdate = true; K.desenharRel(noite ? 3 : 10, noite ? 10 : 25);
    K.lua.visible = noite; K.sol.visible = !noite; K.hemi.intensity = noite ? 0.6 : 1.3; K.luz.sp.intensity = noite ? 7 : 2; K.luz.pt.intensity = noite ? 3.2 : 1; K.enche.intensity = noite ? 2.6 : 3.4;
    K.luzFora.visible = noite; K.lampFora.visible = noite; K.autM.visible = !noite; }
  if (m === 'noite') { por(K.voce, 0.45, 0, -0.3, -0.45); por(K.esposa, 1.3, 0, -0.75, -0.45); por(K.ag1, 3.05, 0, -0.18, -Math.PI / 2); por(K.ag2, 3.5, 0, 0.3, -Math.PI / 2); }
  if (m === 'dia') { por(K.voceSent, -0.3, 0.5, -1.38); por(K.esposa, 0.32, 0, -1.3, -0.2); K.porta.rotation.y = 0; }
}
function rede(p, a, t, f = 0) { const q = Math.floor(t * 15); if (p._q === q) return; p._q = q; p.r.redesenhar({ piscar: piscar(t, f), ...a }); }
const SOLTO = [0.12, 0.05, 0.12, 0.05];
/* três batidas fortes por segundo e meio (a porta treme) */
const batida = (tl) => { const u = (tl % 1.1) / 1.1; for (const b of [0.0, 0.18, 0.36]) if (u >= b && u < b + 0.08) return 1 - (u - b) / 0.08; return 0; };
const ESTADOS = {
  /* P20: madrugada; batem na porta; vocês dois acordam de pé na sala, olham para a porta, ela segura o seu braço */
  bate(K, t, tl) { arrumar(K, 'noite');
    const b = batida(tl); K.porta.rotation.y = 0.012 * b; K.porta.position.x = 2.47 + 0.006 * b;
    K.voce.o.humor = 'preocupada'; K.esposa.o.humor = 'preocupada';
    rede(K.voce, { braco: [...bracoAte(-1, 200, 500), 0.12, 0.05], olhar: 1, boca: 0 }, t);
    rede(K.esposa, { braco: [...bracoAte(-1, 80, 470), ...bracoAte(1, 300, 420)], frente: true, olhar: 1, boca: 0.15 }, t, 0.7); },
  /* P21: a porta abre para dentro: dois agentes de chapéu no patamar, sob a lâmpada nua */
  abre(K, t, tl) { arrumar(K, 'noite');
    K.porta.position.x = 2.47; K.porta.rotation.y = -1.35 * suave(tl / 0.55);
    rede(K.ag1, { braco: [0.12, 0.05, ...bracoAte(1, 330, 300)], frente: true, olhar: 0 }, t, 0.3);
    rede(K.ag2, { braco: SOLTO, olhar: -0.3 }, t, 1.1);
    rede(K.voce, { braco: [...bracoAte(-1, 200, 500), 0.12, 0.05], olhar: 1, boca: 0 }, t); rede(K.esposa, { braco: [...bracoAte(-1, 80, 470), ...bracoAte(1, 300, 420)], frente: true, olhar: 1 }, t, 0.7); },
  /* P27: de dia: sua esposa mostra o passaporte; você assina a autorização */
  assina(K, t, tl) { arrumar(K, 'dia');
    const u = Math.min(1, Math.max(0, (tl - 0.6) / 1.9)); if (K.aut._u !== Math.round(u * 40)) { K.aut._u = Math.round(u * 40); K.aut.desenhar(u); }
    const px = lerp(250, 330, u) + 6 * Math.sin(tl * 25), py = 505 + 4 * Math.cos(tl * 19);
    rede(K.voceSent, { braco: [...bracoAte(-1, 200, 505), ...bracoAte(1, px, py)], frente: true, olhar: 0, depois: (c) => caneta2D(c, px, py, 0.5) }, t);
    K.esposa.o.humor = 'neutra';
    rede(K.esposa, { braco: [...bracoAte(-1, 150, 330), 0.12, 0.05], frente: true, olhar: -1, depois: (c) => { c.save(); c.translate(150, 300); c.rotate(-0.12); c.drawImage(K.pass.image, -44, -62, 88, 124); c.restore(); } }, t, 0.7); },
};
const P = (n, est, cam, op) => plano(n, montar, cam, (K, t, tl) => ESTADOS[est](K, t, tl), op);
export const planos = [
  P(20, 'bate', { pos: [-0.9, 1.35, 2.1], alvo: [1.35, 1.1, -0.45], mm: 26 }),
  P(21, 'abre', { pos: [1.45, 1.5, 0.4], alvo: [3.25, 1.38, -0.05], mm: 24 }), /* v6: agentes grandes no vão (plano médio), a folha da porta passa na frente */
  P(27, 'assina', { pos: [0.15, 1.5, 0.3], alvo: [0.0, 0.98, -1.1], mm: 24 }),
];
