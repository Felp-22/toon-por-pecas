/* Canteiro da reconstrução da Babilônia (1987). UM cenário, montado uma vez; os planos só mudam a câmera.
   Erro 1 (continuidade): cada pessoa tem um lugar fixo e um relógio único (estado(S, t)) decide pose e humor pelo tempo do vídeo.
     você e o colega: no andaime atrás do trecho da muralha em obra; o velho: na prensa de carimbo;
     o arqueólogo: no trecho original isolado por corda; o capataz: em frente à muralha, embaixo do painel.
   Erro 2: todas as paredes com tijolo (novo amarelo, antigo escuro). Erro 3: holofotes e lâmpadas acesos com halo.
   Erro 4: painel do presidente saturado e nítido. Erro 5: luz de preenchimento nos rostos, nada escuro demais.
   Três momentos no mesmo lugar: dia, fim do dia (carro preto) e manhã seguinte. */
import * as THREE from 'three';
import * as T from './texturas.js';
import * as B from './tijolos.js';
import { recorte, desenharPessoa } from './recortes.js';
import { suave, plano } from './luz.js';
import * as E from './elenco.js';

const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const janela = (t, a, b, r = 0.25) => suave((t - a) / r) * (1 - suave((t - b) / r));
const TINTA = '#2a1b14';

/* ---------- tijolo desenhado na mão (2D, dentro do recorte) ---------- */
function tijolo2D(c, x, y, rot = 0, s = 1, dedo = null) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const w = 200, h = 100;
  c.fillStyle = '#d6aa60'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 6); c.fill();
  c.fillStyle = 'rgba(150,90,40,0.22)'; c.fillRect(-w / 2 + 6, h / 2 - 16, w - 12, 10);
  c.fillStyle = 'rgba(140,84,36,0.25)'; c.fillRect(-w * 0.34, -h * 0.32, w * 0.68, h * 0.64);
  c.strokeStyle = 'rgba(100,54,18,0.9)'; c.lineWidth = 2.5; c.strokeRect(-w * 0.32, -h * 0.29, w * 0.64, h * 0.58);
  c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(100,54,18,0.95)';
  B.CARIMBO.forEach((l, i) => { c.font = '700 15px "Segoe UI", Arial, sans-serif'; c.fillText(l, 0, -h * 0.17 + i * 17, w * 0.6); });
  c.lineWidth = 4; c.strokeStyle = TINTA; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 6); c.stroke();
  c.restore();
}
function dedos(c, x, y, pele, lado) { c.fillStyle = pele; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x + lado * 4, y - 14 + i * 14, 16, 8, 0, 0, 7); c.fill(); c.lineWidth = 2.5; c.strokeStyle = TINTA; c.stroke(); } }

/* boneco com extras: an.humor troca o humor; an.tijolo = [x, y, rot]; an.maoT = pontos das duas mãos (dedos por cima do tijolo); an.dedo = ponta do indicador */
function boneco(o, op = {}) {
  const desenho = (c, an = {}) => {
    const oo = { ...o, humor: an.humor || o.humor };
    desenharPessoa(c, oo, an);
    if (an.tijolo) { tijolo2D(c, an.tijolo[0], an.tijolo[1], an.tijolo[2] || 0, an.tijolo[3] || 1); for (const [x, y, l] of an.maoT || []) dedos(c, x, y, o.pele, l); }
    if (an.dedo) { const [x, y] = an.dedo; c.fillStyle = o.pele; c.beginPath(); c.ellipse(x, y, 9, 20, -0.5, 0, 7); c.fill(); c.lineWidth = 2.5; c.strokeStyle = TINTA; c.stroke(); }
  };
  return recorte({ desenho }, { altura: op.altura ?? 1.75, res: op.res ?? 1.2, largura: op.largura ?? 600 });
}

/* ---------- materiais ---------- */
const BR = 1.33; /* uma repetição da textura de tijolo = 1,33 m */
function parede(scene, pac, x0, x1, y0, y1, z, d) {
  const w = x1 - x0, h = y1 - y0;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), T.material(T.repetir(pac, w / BR, h / BR)));
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m;
}

let S = null;
export function montarCanteiro() {
  if (S) return S;
  const scene = new THREE.Scene();
  const caixa = (w, h, d, mat, x, y, z, pai = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; pai.add(m); return m; };
  const NOVO = B.tijolosNovos(201), NOVO2 = B.tijolosNovos(203, { carimbo: 0.25, tom: [206, 164, 92] }), VELHO = B.tijolosAntigos(301);

  /* céu (esfera) e horizonte com palmeiras */
  const ceus = { dia: B.ceu('dia'), tarde: B.ceu('tarde'), manha: B.ceu('manha') };
  const ceuMat = new THREE.MeshBasicMaterial({ map: ceus.dia, side: THREE.BackSide, fog: false });
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(220, 32, 16), ceuMat); scene.add(ceu);
  const hz = new THREE.Mesh(new THREE.PlaneGeometry(220, 55), new THREE.MeshBasicMaterial({ map: B.horizonte(), transparent: true, alphaTest: 0.05, fog: true, color: '#c8b8a0' }));
  hz.position.set(0, 14, -90); scene.add(hz);
  scene.fog = new THREE.Fog('#e6d2a6', 45, 200);

  /* chão de areia */
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), T.material(T.repetir(B.areia(401), 40, 40)));
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);

  /* muralha do fundo, já reconstruída, com ameias em degrau */
  parede(scene, VELHO, -18, 18, 0, 1.6, -11, 1.4);
  parede(scene, NOVO2, -18, 18, 1.6, 8.6, -11, 1.4);
  for (let x = -17.5; x <= 17.5; x += 1.4) { parede(scene, NOVO2, x - 0.45, x + 0.45, 8.6, 9.3, -11, 1.4); parede(scene, NOVO2, x - 0.22, x + 0.22, 9.3, 9.8, -11, 1.4); }
  /* torre */
  parede(scene, VELHO, -12.5, -9.5, 0, 1.6, -10, 3); parede(scene, NOVO2, -12.5, -9.5, 1.6, 11, -10, 3);

  /* painel do presidente: grande, cores fortes, moldura de madeira e dois refletores */
  const painel = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 5.6), new THREE.MeshStandardMaterial({ map: B.painelSaddam(E.SADDAM), roughness: 0.55, emissive: '#ffffff', emissiveMap: null, emissiveIntensity: 0 }));
  painel.position.set(3.6, 5.4, -10.22); scene.add(painel);
  const madeira = T.material(T.repetir(T.madeira(41, [110, 74, 44]), 1, 3));
  for (const s of [-1, 1]) caixa(0.16, 6.4, 0.16, madeira, 3.6 + s * 2.2, 5.3, -10.18);
  caixa(4.6, 0.16, 0.16, madeira, 3.6, 8.3, -10.18); caixa(4.6, 0.16, 0.16, madeira, 3.6, 2.5, -10.18);
  const spP = []; for (const s of [-1, 1]) { const sp = new THREE.SpotLight('#fff2dc', 120, 14, 0.5, 0.5, 1.4); sp.position.set(3.6 + s * 2.6, 0.8, -7.5); sp.target.position.set(3.6, 5.6, -10.2); scene.add(sp, sp.target); spP.push(sp);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.3), new THREE.MeshStandardMaterial({ color: '#222', roughness: 0.5 })); lamp.position.copy(sp.position); scene.add(lamp);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff4e0').multiplyScalar(6) })); face.position.copy(sp.position).add(new THREE.Vector3(0, 0.1, -0.16)); face.lookAt(3.6, 5.6, -10.2); scene.add(face); }

  /* muralha da frente (z -3,1): trecho original isolado (x < -4,6), trecho pronto, trecho em obra (x -1,6 a 2,6), trecho pronto */
  const ZW = -3.1, DW = 0.6;
  for (const [x0, x1, h] of [[-9.5, -8.4, 1.25], [-8.4, -7.6, 1.7], [-7.6, -6.4, 1.45], [-6.4, -5.3, 1.8], [-5.3, -4.6, 1.35]]) parede(scene, VELHO, x0, x1, 0, h, ZW, DW);
  parede(scene, VELHO, -4.6, -1.6, 0, 1.3, ZW, DW); parede(scene, NOVO, -4.6, -1.6, 1.3, 3.2, ZW, DW);
  parede(scene, VELHO, -1.6, 2.6, 0, 1.3, ZW, DW); parede(scene, NOVO, -1.6, 2.6, 1.3, 2.0, ZW, DW);
  parede(scene, VELHO, 2.6, 9.5, 0, 1.3, ZW, DW); parede(scene, NOVO, 2.6, 9.5, 1.3, 3.2, ZW, DW);
  for (let x = -4.3; x < -1.6; x += 0.9) parede(scene, NOVO, x, x + 0.5, 3.2, 3.6, ZW, DW);
  for (let x = 2.9; x < 9.4; x += 0.9) parede(scene, NOVO, x, x + 0.5, 3.2, 3.6, ZW, DW);

  /* fiada nova no topo do trecho em obra: tijolos soltos com o carimbo para fora; slot1 e slot2 são assentados no filme */
  const faceNova = B.faceTijoloNovo(9);
  const lado = new THREE.MeshStandardMaterial({ color: '#cfa35c', roughness: 0.9 });
  const matT = [lado, lado, lado, lado, new THREE.MeshStandardMaterial({ map: faceNova, roughness: 0.85 }), lado];
  const fiada = [];
  for (let i = 0; i < 6; i++) { const x = -1.42 + i * 0.36; const m = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.17, 0.33), matT); m.position.set(x, 2.085, ZW + DW / 2 - 0.165); m.castShadow = m.receiveShadow = true; scene.add(m); fiada.push(m); }
  /* fiada[3] = slot1 (x -0,34), fiada[4] = slot2 (x 0,02); fiada[5] fica vazio no filme */
  fiada[5].visible = false;

  /* andaime atrás do trecho em obra: tábua a 1,1 m, cavaletes, postes e fio de lâmpadas */
  caixa(4.4, 0.08, 0.6, madeira, 0.5, 1.06, -3.75);
  for (const x of [-1.4, 0.5, 2.4]) { caixa(0.08, 1.02, 0.08, madeira, x, 0.51, -3.55); caixa(0.08, 1.02, 0.08, madeira, x, 0.51, -3.95); }
  const tubo = new THREE.MeshStandardMaterial({ color: '#6a6a66', roughness: 0.45, metalness: 0.7 });
  for (const x of [-1.8, 2.8]) for (const z of [-3.5, -4.1]) caixa(0.07, 3.8, 0.07, tubo, x, 1.9, z);
  for (const y of [1.1, 3.5]) for (const z of [-3.5, -4.1]) caixa(4.7, 0.06, 0.06, tubo, 0.5, y, z);
  const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 4.6, 4), new THREE.MeshBasicMaterial({ color: '#222' })); fio.rotation.z = Math.PI / 2; fio.position.set(0.5, 3.42, -3.5); scene.add(fio);
  const lampadas = [], luzesLamp = [];
  for (let i = 0; i < 6; i++) { const x = -1.6 + i * 0.84; const l = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe6b0').multiplyScalar(7) })); l.position.set(x, 3.3 - Math.sin(i / 5 * Math.PI) * 0.12, -3.5); scene.add(l); lampadas.push(l); }
  for (const x of [-0.6, 1.6]) { const pl = new THREE.PointLight('#ffd9a0', 3, 6, 1.6); pl.position.set(x, 3.1, -3.3); scene.add(pl); luzesLamp.push(pl); }

  /* chá: bandeja no topo do muro entre vocês (aparece na pausa) */
  const cha = new THREE.Group(); scene.add(cha);
  const bandeja = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.015, 32), new THREE.MeshStandardMaterial({ color: '#b8b4a8', roughness: 0.3, metalness: 0.8 })); bandeja.position.set(0.45, 2.008, -3.0); cha.add(bandeja);
  const vidroCha = new THREE.MeshPhysicalMaterial({ color: '#f4e8d8', roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false });
  const liquido = new THREE.MeshStandardMaterial({ color: '#a83a12', roughness: 0.2, emissive: '#5a1806', emissiveIntensity: 0.5 });
  const copos = [];
  for (const [x, z] of [[0.33, -2.95], [0.6, -3.02]]) {
    const g = new THREE.Group(); g.position.set(x, 2.016, z);
    const pires = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.008, 20), new THREE.MeshStandardMaterial({ color: '#f2efe8', roughness: 0.4 })); g.add(pires);
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.02, 0.06, 20), liquido); liq.position.y = 0.036; g.add(liq);
    const cop = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.085, 20, 1, true), vidroCha); cop.position.y = 0.046; g.add(cop);
    cha.add(g); copos.push(g);
  }
  const bule = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 14), new THREE.MeshStandardMaterial({ color: '#c8c2b0', roughness: 0.25, metalness: 0.85 })); bule.scale.y = 0.9; bule.position.set(0.48, 2.08, -3.13); cha.add(bule);
  const bico = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.016, 0.09, 8), bule.material); bico.position.set(0.56, 2.1, -3.13); bico.rotation.z = -0.9; cha.add(bico);
  /* colher de pedreiro do colega, deixada no muro de manhã */
  const colher = new THREE.Group(); scene.add(colher);
  const lamina = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 3), new THREE.MeshStandardMaterial({ color: '#9aa0a6', roughness: 0.35, metalness: 0.85 })); lamina.scale.z = 0.08; lamina.rotation.set(Math.PI / 2, 0, Math.PI / 2); lamina.position.set(0, 0.012, 0); colher.add(lamina);
  const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.12, 10), new THREE.MeshStandardMaterial({ color: '#7a4a24', roughness: 0.7 })); cabo.rotation.z = Math.PI / 2; cabo.position.set(0.16, 0.03, 0); colher.add(cabo);
  colher.position.set(0.95, 2.0, -2.98); colher.rotation.y = 0.4;

  /* prensa de carimbo, mesa e pilha de tijolos carimbados */
  caixa(1.2, 0.08, 0.9, madeira, -3.2, 0.85, -1.2);
  for (const [x, z] of [[-3.7, -0.85], [-2.7, -0.85], [-3.7, -1.55], [-2.7, -1.55]]) caixa(0.08, 0.82, 0.08, madeira, x, 0.41, z);
  const ferro = new THREE.MeshStandardMaterial({ color: '#3a3c40', roughness: 0.4, metalness: 0.8 });
  for (const x of [-3.62, -2.78]) caixa(0.08, 1.2, 0.08, ferro, x, 1.49, -1.35);
  caixa(0.95, 0.12, 0.14, ferro, -3.2, 2.08, -1.35);
  const pilao = new THREE.Group(); scene.add(pilao);
  caixa(0.06, 0.6, 0.06, ferro, 0, 0.3, 0, pilao); caixa(0.4, 0.05, 0.22, ferro, 0, 0, 0, pilao);
  const alavanca = caixa(0.05, 0.05, 0.9, ferro, -3.2, 2.0, -1.0);
  const tijoloPrensa = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.2), [lado, lado, new THREE.MeshStandardMaterial({ map: faceNova, roughness: 0.85 }), lado, lado, lado]);
  tijoloPrensa.position.set(-3.2, 0.93, -1.25); tijoloPrensa.castShadow = tijoloPrensa.receiveShadow = true; scene.add(tijoloPrensa);
  const pilhaMat = [lado, lado, lado, lado, new THREE.MeshStandardMaterial({ map: faceNova, roughness: 0.85 }), lado];
  for (let k = 0; k < 5; k++) for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.17, 0.33), pilhaMat); m.position.set(-2.25 + i * 0.36 + (k % 2) * 0.05, 0.12 + 0.085 + k * 0.175, -1.05); m.castShadow = m.receiveShadow = true; scene.add(m); }
  caixa(1.2, 0.12, 0.6, madeira, -1.9, 0.06, -1.05);

  /* trecho original: corda vermelha e branca nas estacas; tijolo antigo com carimbo de cunhas à mostra */
  for (const x of [-9, -7.4, -5.8, -4.8]) caixa(0.05, 0.9, 0.05, madeira, x, 0.45, -2.1);
  const corda = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.03, 0.03), new THREE.MeshStandardMaterial({ map: (() => { const t = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 256; c.height = 8; const x = c.getContext('2d'); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#f2f0ea' : '#d01a1a'; x.fillRect(i * 16, 0, 16, 8); } return c; })()); t.colorSpace = THREE.SRGBColorSpace; return t; })(), roughness: 0.8 }));
  corda.position.set(-6.9, 0.82, -2.1); scene.add(corda);
  const cvA = document.createElement('canvas'); cvA.width = 1024; cvA.height = 512; B.desenharTijoloAntigo(cvA.getContext('2d'), 1024, 512, 0);
  const tA = new THREE.CanvasTexture(cvA); tA.colorSpace = THREE.SRGBColorSpace; tA.anisotropy = 8;
  const antigo = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshStandardMaterial({ map: tA, roughness: 0.9 })); antigo.position.set(-6.0, 0.85, ZW + DW / 2 + 0.006); scene.add(antigo);
  /* lanterna do arqueólogo apontada para o tijolo */
  const lanterna = new THREE.SpotLight('#fff4dc', 0, 4, 0.25, 0.5, 1.5); lanterna.position.set(-6.3, 1.2, -1.6); lanterna.target.position.set(-6.0, 0.85, -2.79); scene.add(lanterna, lanterna.target);

  /* holofotes do canteiro em torres (acesos sempre; fortes no fim do dia) */
  const holofotes = [], facesHolo = [];
  for (const [x, z, ax] of [[-8.6, -0.6, -3], [8.8, -0.9, 2.5]]) {
    caixa(0.14, 7, 0.14, tubo, x, 3.5, z);
    caixa(1.3, 0.1, 0.1, tubo, x, 6.9, z);
    for (const s of [-1, 1]) {
      const p = new THREE.Vector3(x + s * 0.45, 6.75, z + 0.1);
      const cx = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.25), new THREE.MeshStandardMaterial({ color: '#2a2a2c', roughness: 0.5, metalness: 0.6 })); cx.position.copy(p); cx.lookAt(ax, 1.5, -3); scene.add(cx);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.34), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff8ea').multiplyScalar(8) })); face.position.copy(p); face.lookAt(ax, 1.5, -3); face.translateZ(0.13); scene.add(face); facesHolo.push(face);
      const sp = new THREE.SpotLight('#fff0d8', 80, 40, 0.6, 0.7, 1.2); sp.position.copy(p); sp.target.position.set(ax + s, 1.4, -3); scene.add(sp, sp.target); holofotes.push(sp);
    }
  }
  holofotes[0].castShadow = holofotes[3].castShadow = true; for (const h of [holofotes[0], holofotes[3]]) { h.shadow.mapSize.set(1024, 1024); h.shadow.bias = -0.0008; }

  /* carro preto */
  const carro = new THREE.Group(); scene.add(carro);
  const preto = new THREE.MeshPhysicalMaterial({ color: '#0d0e11', roughness: 0.22, metalness: 0.6, clearcoat: 1, clearcoatRoughness: 0.1 });
  const vidroC = new THREE.MeshStandardMaterial({ color: '#1a2230', roughness: 0.05, metalness: 0.4 });
  caixa(4.6, 0.62, 1.8, preto, 0, 0.62, 0, carro); caixa(2.5, 0.52, 1.66, preto, 0.25, 1.18, 0, carro);
  caixa(2.42, 0.4, 1.68, vidroC, 0.25, 1.18, 0, carro);
  const roda = new THREE.MeshStandardMaterial({ color: '#121212', roughness: 0.8 });
  for (const x of [-1.5, 1.5]) for (const z of [-0.85, 0.85]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 20), roda); r.rotation.x = Math.PI / 2; r.position.set(x, 0.34, z); carro.add(r); }
  const farois = [];
  for (const z of [-0.6, 0.6]) {
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff6dc').multiplyScalar(9) })); f.position.set(-2.31, 0.7, z); f.rotation.y = -Math.PI / 2; carro.add(f);
    const sp = new THREE.SpotLight('#fff0cc', 60, 30, 0.45, 0.6, 1.3); sp.position.set(-2.3, 0.7, z); const alvo = new THREE.Object3D(); alvo.position.set(-8, 0, z * 2); carro.add(sp, alvo); sp.target = alvo; farois.push(sp);
    const tr = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.18), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff1010').multiplyScalar(5) })); tr.position.set(2.31, 0.72, z * 1.25); tr.rotation.y = Math.PI / 2; carro.add(tr);
  }
  carro.position.set(40, 0, 1.4);

  /* ---------- elenco, cada um no seu lugar ---------- */
  const Y_AND = 1.1, Z_AND = -3.65;
  const voce = boneco(E.VOCE, { res: 1.5 }); voce.mesh.position.set(-0.1, Y_AND, Z_AND); scene.add(voce.mesh);
  const colega = boneco(E.COLEGA, { res: 1.3 }); colega.mesh.position.set(1.0, Y_AND, Z_AND); scene.add(colega.mesh);
  const colegaChao = boneco({ ...E.COLEGA, humor: 'preocupada' }, { res: 1.0 }); colegaChao.mesh.visible = false; scene.add(colegaChao.mesh);
  const velho = boneco(E.VELHO, { res: 1.1 }); velho.mesh.position.set(-4.1, 0, -1.6); scene.add(velho.mesh);
  const arq = boneco(E.ARQUEOLOGO, { res: 1.2 }); arq.mesh.position.set(-7.0, 0, -1.55); scene.add(arq.mesh);
  const capataz = boneco(E.CAPATAZ, { res: 1.3 }); capataz.mesh.position.set(4.6, 0, -1.6); scene.add(capataz.mesh);
  const agA = boneco(E.AGENTE_A, { res: 1.0, largura: 760 }), agB = boneco(E.AGENTE_B, { res: 1.0, largura: 760 });
  agA.mesh.visible = agB.mesh.visible = false; scene.add(agA.mesh, agB.mesh);
  /* figurantes fixos: dois pedreiros na muralha pronta ao fundo */
  const fig1 = boneco({ seed: 91, pele: '#c48a5e', cabelo: 'bone', corBone: '#8a2a1a', corCabelo: '#1e1a18', roupa: 'acolchoado', corRoupa: '#5a6a3a', humor: 'neutra', bigode: 'grosso' }, { res: 0.6 }); fig1.mesh.position.set(6.8, 0, -1.8); scene.add(fig1.mesh);
  const fig2 = boneco({ seed: 92, pele: '#d09a70', cabelo: 'gorro', corCabelo: '#2a2018', roupa: 'listras', humor: 'neutra', barba: true }, { res: 0.6 }); fig2.mesh.position.set(-10.6, 0, -7.6); scene.add(fig2.mesh);

  /* ---------- luzes ---------- */
  const sol = new THREE.DirectionalLight('#fff0d6', 3.2); sol.position.set(9, 15, 11); sol.target.position.set(0, 0, -3);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -16, right: 16, top: 14, bottom: -6, near: 1, far: 60 }); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.02; sol.shadow.radius = 3;
  scene.add(sol, sol.target);
  const hemi = new THREE.HemisphereLight('#bcd4f0', '#a07a48', 1.1); scene.add(hemi);
  /* preenchimento dos rostos (vem do lado da câmera, sem sombra) */
  const rosto = new THREE.DirectionalLight('#ffe8d0', 0.9); rosto.position.set(0, 3, 12); rosto.target.position.set(0, 1.5, -3); scene.add(rosto, rosto.target);

  S = { scene, ceu, ceus, ceuMat, hz, sol, hemi, rosto, holofotes, facesHolo, lampadas, luzesLamp, spP, painel, fiada, cha, copos, colher, pilao, alavanca, tijoloPrensa,
    antigo, lanterna, carro, farois, voce, colega, colegaChao, velho, arq, capataz, agA, agB, momento: null,
    visual: { bloom: { forca: 0.3, raio: 0.4, limiar: 1.0 }, vinheta: 0.42, exposicao: 0.85 } };
  return S;
}

/* ---------- momentos do dia ---------- */
const FIM_DIA = 36.18, MANHA = 45.44;
function momento(S, t) {
  const m = t < FIM_DIA ? 'dia' : t < MANHA ? 'tarde' : 'manha';
  if (S.momento === m) return m; S.momento = m;
  S.ceuMat.map = S.ceus[m]; S.ceuMat.needsUpdate = true;
  if (m === 'dia') { S.sol.color.set('#fff0d6'); S.sol.intensity = 1.9; S.sol.position.set(9, 15, 11); S.hemi.color.set('#bcd4f0'); S.hemi.groundColor.set('#a07a48'); S.hemi.intensity = 0.6; S.rosto.intensity = 0.9; S.scene.fog.color.set('#e6d2a6'); S.hz.material.color.set('#c8b8a0'); }
  if (m === 'tarde') { S.sol.color.set('#ff9a5a'); S.sol.intensity = 1.1; S.sol.position.set(-16, 3.5, 7); S.hemi.color.set('#8a7aa8'); S.hemi.groundColor.set('#6a4a38'); S.hemi.intensity = 0.75; S.rosto.intensity = 0.8; S.scene.fog.color.set('#8a5a5a'); S.hz.material.color.set('#4a3640'); }
  if (m === 'manha') { S.sol.color.set('#ffe2b8'); S.sol.intensity = 1.6; S.sol.position.set(14, 7, 9); S.hemi.color.set('#c8d8ea'); S.hemi.groundColor.set('#b08a58'); S.hemi.intensity = 0.65; S.rosto.intensity = 0.85; S.scene.fog.color.set('#f0dcc0'); S.hz.material.color.set('#d8c8b0'); }
  const forte = m === 'tarde';
  S.holofotes.forEach(h => h.intensity = forte ? 120 : 30);
  S.facesHolo.forEach(f => f.material.color.setRGB(1, 0.97, 0.92).multiplyScalar(forte ? 10 : 6));
  S.lampadas.forEach(l => l.material.color.setRGB(1, 0.9, 0.69).multiplyScalar(forte ? 9 : 6));
  S.luzesLamp.forEach(l => l.intensity = forte ? 2.5 : 2);
  S.spP.forEach(s => s.intensity = forte ? 45 : 18);
  return m;
}

/* ---------- relógio único: pose de todo mundo no instante t ---------- */
const piscar = (t, f) => ((t + f) % 3.4 > 3.26 ? 1 : 0);
const VOCE_X = -0.1;
export function estado(S, t) {
  const m = momento(S, t);
  /* bandeja do chá: da pausa até o fim do dia; colher do colega: de manhã */
  S.cha.visible = t >= 29.0 && t < MANHA; S.colher.visible = t >= MANHA;
  S.fiada[3].visible = t >= 21.0; S.fiada[4].visible = t >= 50.0;
  /* prensa: desce em 12,5-13,3 s, sobe em 13,6-14,3 s */
  const desce = suave((t - 12.5) / 0.8) * (1 - suave((t - 13.6) / 0.7));
  S.pilao.position.set(-3.2, 1.62 - desce * 0.63, -1.25); S.alavanca.rotation.x = -0.5 * desce;
  S.lanterna.intensity = janela(t, 17.4, 19.8) * 4;

  /* você */
  let a = { braco: E.SOLTO, piscar: piscar(t, 0), humor: t >= 34.3 ? 'preocupada' : 'neutra', olhar: 0 }, x = VOCE_X;
  if (t >= 4.5 && t < 6.9) Object.assign(a, { braco: E.pose([165, 400], [335, 400]), frente: true, tijolo: [250, 400, 0], maoT: [[155, 400, 1], [345, 400, -1]] });
  if (t >= 9.5 && t < 11.7) { const u = suave((t - 9.58) / 1.7); x = -1.3 + 1.2 * u; Object.assign(a, { braco: E.pose(null, [372, 250]), tijolo: [372, 215, -0.12, 0.9], maoT: [[372, 250, -1]] }); S.voce.mesh.position.y = Y_ANDAIME + Math.abs(Math.sin(t * 7)) * 0.02 * (1 - u); }
  else S.voce.mesh.position.y = Y_ANDAIME;
  if (t >= 19.6 && t < 22.5) { const u = suave((t - 19.9) / 1.0); const p = mix([250, 390], [200, 470], u); if (t < 21.0) Object.assign(a, { braco: E.pose([p[0] - 85, p[1]], [p[0] + 85, p[1]]), frente: true, tijolo: [p[0], p[1], 0], maoT: [[p[0] - 95, p[1], 1], [p[0] + 95, p[1], -1]] }); else Object.assign(a, { braco: E.pose([120, 470], [300, 470 - 30 * suave((t - 21) / 0.5)]), frente: true }); }
  if (t >= 29.2 && t < 31.0) Object.assign(a, { braco: E.pose(null, [330, 470]), frente: false });
  if (t >= 31.0 && t < 32.65) a.olhar = 1;
  if (t >= 32.65 && t < 34.25) Object.assign(a, { humor: 'alegre', braco: E.pose(null, [262, 262]), frente: true, boca: 0.45 + 0.2 * Math.abs(Math.sin(t * 9)), piscar: 0 });
  if (t >= 34.25 && t < FIM_DIA) a.olhar = 0.9;
  if (t >= 38.4 && t < 43.2) a.olhar = 0.8;
  if (t >= MANHA && t < 48.7) a.olhar = 0.6;
  if (t >= 48.7 && t < 50.9) { const u = suave((t - 48.85) / 0.9); const p = mix([250, 390], [300, 470], u); if (t < 50.0) Object.assign(a, { braco: E.pose([p[0] - 85, p[1]], [p[0] + 85, p[1]]), frente: true, tijolo: [p[0], p[1], 0], maoT: [[p[0] - 95, p[1], 1], [p[0] + 95, p[1], -1]] }); else Object.assign(a, { braco: E.pose([160, 470], [360, 470]), frente: true }); }
  if (t >= 58.9 && t < 60.8) Object.assign(a, { braco: E.pose([165, 340], [318, 300]), frente: true, tijolo: [250, 340, 0], maoT: [[155, 340, 1]], dedo: [330, 292], olhar: 0, humor: 'preocupada' });
  if (t >= 60.75) Object.assign(a, { braco: E.SOLTO, olhar: 0, humor: 'preocupada', piscar: (t > 62.4 && t < 62.55) ? 1 : 0 });
  S.voce.mesh.position.x = x;
  desenhar(S.voce, a, t);

  /* colega (no andaime até ser levado) */
  const levado = t >= 38.45;
  S.colega.mesh.visible = !levado;
  let b = { braco: E.SOLTO, piscar: piscar(t, 1.3), olhar: 0, humor: t >= FIM_DIA ? 'preocupada' : 'alegre' };
  let cx = 1.0, rz = 0;
  if (t < 29.0) b.braco = E.pose(null, [380, 480]);
  if (t >= 30.3 && t < 32.65) { const u = suave((t - 30.3) / 0.4) * (1 - suave((t - 32.45) / 0.3)); cx = 1.0 - 0.28 * u; rz = 0.07 * u; Object.assign(b, { braco: E.pose([195, 240], null), frente: true, olhar: -1, boca: t > 30.5 && t < 32.3 ? (Math.sin(t * 22) > 0 ? 0.22 : 0.05) : 0 }); }
  if (t >= 32.65 && t < 34.25) Object.assign(b, { olhar: -0.6 });
  if (t >= 34.25 && t < FIM_DIA) Object.assign(b, { humor: 'preocupada', olhar: 1 });
  S.colega.mesh.position.x = cx; S.colega.mesh.rotation.z = rz;
  if (!levado) desenhar(S.colega, b, t);

  /* levado: entre os dois homens, andando até o carro (38,47-40,8) */
  const andando = t >= 38.45 && t < 40.8;
  S.colegaChao.mesh.visible = S.agA.mesh.visible = S.agB.mesh.visible = andando;
  if (andando) {
    const u = suave((t - 38.47) / 2.3), p = mix([1.2, -2.15], [3.0, 0.15], u), bob = Math.abs(Math.sin(t * 6.5)) * 0.03;
    S.colegaChao.mesh.position.set(p[0], bob, p[1]); S.agA.mesh.position.set(p[0] - 0.62, Math.abs(Math.sin(t * 6.5 + 1)) * 0.03, p[1] + 0.05); S.agB.mesh.position.set(p[0] + 0.62, Math.abs(Math.sin(t * 6.5 + 2)) * 0.03, p[1] - 0.05);
    desenhar(S.colegaChao, { braco: E.SOLTO, olhar: -0.5, piscar: 0, humor: 'preocupada' }, t);
    desenhar(S.agA, { braco: E.pose(null, [560, 470]), olhar: 0.3 }, t);
    desenhar(S.agB, { braco: E.pose([-60, 470], null), olhar: -0.3 }, t);
  }

  /* velho da prensa: mão na alavanca */
  desenhar(S.velho, { braco: E.pose(null, [330 + 30 * desce, 300 + 140 * desce]), piscar: piscar(t, 2.1), olhar: 0.4 }, t);

  /* arqueólogo */
  let c = { braco: E.SOLTO, piscar: piscar(t, 0.7), olhar: 0, humor: 'preocupada' };
  if (t >= 17.4 && t < 19.8) Object.assign(c, { braco: E.pose(null, [520, 430]), olhar: 1 });
  if (t >= 22.4 && t < 24.9) Object.assign(c, { braco: [2.3, 2.0, 2.3, 2.0], frente: true, boca: 0.35 });
  if (t >= 24.9 && t < 26.1) { const u = suave((t - 24.9) / 0.7); c = { ...c, braco: mix([2.3, 2.0, 2.3, 2.0], E.SOLTO, u), frente: u < 0.5, olhar: 1, boca: 0 }; }
  desenhar(S.arq, c, t);

  /* capataz: braços cruzados o filme todo; vira o rosto para vocês em 34,3 s */
  const vira = t >= 34.3 && t < FIM_DIA ? suave((t - 34.3) / 0.35) : 0;
  S.capataz.mesh.rotation.y = 0.28 * vira;
  desenhar(S.capataz, { braco: E.CRUZADOS(), frente: true, olhar: t >= FIM_DIA && t < MANHA ? -0.5 : -1 * vira, piscar: piscar(t, 1.9) }, t);

  /* carro preto: chega 36,2-37,9 s, para, sai 40,8-43,2 s */
  let cxr = 40;
  if (t >= FIM_DIA && t < 37.9) cxr = 16 - 12.4 * (1 - Math.pow(1 - (t - FIM_DIA) / (37.9 - FIM_DIA), 2));
  else if (t >= 37.9 && t < 40.8) cxr = 3.6;
  else if (t >= 40.8 && t < MANHA) cxr = 3.6 - 22 * Math.pow(Math.min(1, (t - 40.8) / 2.6), 2);
  S.carro.position.x = cxr; S.carro.visible = t >= FIM_DIA && t < MANHA;
  S.farois.forEach(f => f.intensity = 35);
}
const Y_ANDAIME = 1.1;

/* ---------- planos do canteiro (tempos do vídeo; o cenário é o mesmo, só a câmera muda) ---------- */
const base = () => montarCanteiro();
const P = (ini, fim, cam, op) => plano(ini, fim, base, cam, (S, t) => estado(S, t), op);
export const canteiroPlanos = [
  /* frase 3: você com o tijolo carimbado no peito */
  P(4.70, 6.75, { pos: [-0.2, 2.3, -1.0], alvo: [-0.12, 2.25, -3.65], mm: 42, zoom: 7 }),
  /* frase 4: o canteiro ao sol: muralha nova sobre a velha, painel, holofotes */
  P(6.75, 9.58, { pos: [1.5, 1.7, 9], alvo: [0.8, 3.0, -6], mm: 24, zoom: 6, pan: [-30, 0] }),
  /* frase 5: você anda na tábua com o tijolo no ombro */
  P(9.58, 11.57, { pos: [-0.5, 2.3, -0.4], alvo: [-0.6, 2.35, -3.65], mm: 32, zoom: 5, pan: [50, 0] }),
  /* frase 6: o carimbo desce no tijolo */
  P(11.57, 14.18, { pos: [-2.9, 1.5, 0.75], alvo: [-3.5, 1.2, -1.4], mm: 30, zoom: 7 }),
  /* frase 7: close do tijolo recém-carimbado */
  P(14.18, 15.75, { pos: [-3.2, 1.22, -0.72], alvo: [-3.2, 0.95, -1.25], mm: 45, zoom: 8, pan: [-20, 0] }),
  /* frase 8 (início): painel do presidente na muralha */
  P(15.75, 17.52, { pos: [3.0, 1.7, -4.6], alvo: [3.6, 5.3, -10.2], mm: 30, zoom: 6 }),
  /* frase 8: o tijolo antigo com carimbo de cunhas; o arqueólogo aponta com a lanterna */
  P(17.52, 19.69, { pos: [-6.25, 1.3, 0.9], alvo: [-6.5, 1.0, -2.4], mm: 30, zoom: 7 }),
  /* frase 10: você assenta o tijolo sobre a fiada antiga */
  P(19.69, 22.48, { pos: [-0.2, 2.05, -1.25], alvo: [-0.25, 1.95, -3.5], mm: 32, zoom: 7 }),
  /* frase 11: o arqueólogo com as mãos na cabeça */
  P(22.48, 24.87, { pos: [-6.5, 1.4, 0.7], alvo: [-6.95, 1.3, -1.55], mm: 35, zoom: 7 }),
  /* frase 12: ele vê o capataz ao longe e baixa as mãos */
  P(24.87, 26.03, { pos: [-5.0, 1.5, 2.0], alvo: [-6.6, 1.2, -1.6], mm: 30, zoom: 5, pan: [60, 0] }),
  /* frase 13: o capataz de braços cruzados sob o painel */
  P(26.03, 29.20, { pos: [4.3, 0.85, -0.2], alvo: [4.5, 2.2, -2.8], mm: 26, zoom: 7 }),
  /* frase 14 (início): a bandeja do chá em cima do muro, vocês dois atrás */
  P(29.20, 31.00, { pos: [0.45, 3.2, -0.9], alvo: [0.45, 2.25, -3.3], mm: 28, zoom: 6 }),
  /* frase 14: o colega cochicha no seu ouvido */
  P(31.00, 32.62, { pos: [0.4, 2.5, -1.4], alvo: [0.35, 2.45, -3.65], mm: 34, zoom: 6 }),
  /* frase 15: você ri baixinho, mão na boca */
  P(32.62, 34.21, { pos: [-0.1, 2.55, -2.0], alvo: [-0.1, 2.5, -3.65], mm: 38, zoom: 6 }),
  /* frase 16: o capataz vira o rosto para vocês */
  P(34.21, 36.18, { pos: [4.25, 1.55, 0.2], alvo: [4.6, 1.5, -1.6], mm: 35, zoom: 8 }),
  /* frase 17: fim do dia, holofotes fortes, chega o carro preto */
  P(36.18, 38.47, { pos: [-2.0, 1.6, 8.5], alvo: [1.5, 1.7, -3], mm: 26, zoom: 5, pan: [40, 0] }),
  /* frase 18: dois homens levam o seu colega até o carro */
  P(38.47, 40.78, { pos: [-0.6, 1.5, 5.8], alvo: [2.2, 1.2, -0.6], mm: 30, zoom: 6, pan: [30, 0] }),
  /* frase 19 (início): o carro vai embora */
  P(40.78, 43.20, { pos: [-4.5, 1.25, 4.8], alvo: [0, 1.0, 0.8], mm: 28, zoom: 4 }),
  /* frase 19: o copo de chá dele ficou no muro */
  P(43.20, 45.44, { pos: [0.85, 2.25, -2.35], alvo: [0.6, 2.05, -3.0], mm: 40, zoom: 6 }, { visual: { exposicao: 0.6 } }),
  /* frase 20: de manhã, o andaime com o lugar dele vazio */
  P(45.44, 47.10, { pos: [0.45, 2.2, 0.3], alvo: [0.45, 2.2, -3.65], mm: 28, zoom: 6 }),
  /* frase 20: close no lugar vazio e na colher dele */
  P(47.10, 48.78, { pos: [0.95, 2.45, -1.55], alvo: [0.85, 2.3, -3.75], mm: 35, zoom: 7 }),
  /* frase 21: você assenta o próximo tijolo */
  P(48.78, 50.80, { pos: [-0.05, 2.0, -1.1], alvo: [-0.1, 2.2, -3.4], mm: 32, zoom: 6 }),
  /* frase 21: os tijolos com o nome dele para fora */
  P(50.80, 52.85, { pos: [-0.25, 2.1, -2.1], alvo: [-0.3, 2.085, -2.8], mm: 40, zoom: 7, pan: [60, 0] }),
  /* frase 24: você com o tijolo, o dedo parado no canto */
  P(59.03, 60.75, { pos: [-0.15, 2.3, -1.6], alvo: [-0.1, 2.25, -3.65], mm: 42, zoom: 7 }),
  /* frase 25: close no seu rosto */
  P(60.75, 64.2, { pos: [-0.1, 2.56, -2.15], alvo: [-0.1, 2.54, -3.65], mm: 42, zoom: 10 }),
];
/* redesenha só quando a pose muda */
function desenhar(p, a) { const q = JSON.stringify(a, (k, v) => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v); if (p._q === q) return; p._q = q; p.redesenhar(a); }
