/* A rua da cidade, montada UMA vez, com tudo de frente para a calçada (z = -3):
   x = -30 prédio do DIP · x = -16 praça com a pira e os mastros · x = 0 palácio da Câmara (colunas, escadaria, porta de duas folhas)
   · x = 14 Casa dos Rádios (vitrine com 8 rádios do mesmo tamanho do rádio da sala) · x = 27 prédio d'O Estado de S. Paulo.
   Sobrados entre eles, paralelepípedo, postes com globo aceso. Polícia, militares, Vargas e o jornalista ficam sempre nos mesmos pontos.
   Planos: S4–S9, S14, S18–S20, S22, S23. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { plano, suave, clamp } from './luz.js';
import { ator, POSE } from './atores.js';
import { POLICIA, MILITARES, VARGAS, JORNALISTA } from './elenco.js';
import { painelRadio, placa, bandeiraEstado, cartazPropaganda, calendario, tela, textura } from './desenhos.js';
import { luzes, clima, chamas, faiscas, cartaz } from './mundo.js';

const XP = 0, XR = 14, XJ = 27, XD = -30, XPR = -16;
const FRENTE = -3.0;
const P = {
  pol: [[-1.6, 1.7], [0, 1.9], [1.6, 1.7]],
  polJ: [[XJ - 0.55, -1.35], [XJ - 1.25, -1.0]],
  mil: [[-1.25, -2.25], [1.45, -2.25]], vargas: [0, -2.65], jorn: [XJ + 1.3, -1.6],
};
const CAIXOTE = [XJ + 0.4, -1.55], URNA = [0, 1.5];

function caixa(scene, w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; }
function cil(scene, r1, r2, h, mat, x, y, z, seg = 20) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; }
function plac(scene, cv, w, h, x, y, z, extra = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: textura(cv), roughness: 0.6, ...extra })); if (extra.emissive) m.material.emissiveMap = m.material.map; m.position.set(x, y, z); scene.add(m); return m; }

/* janela com caixilho e veneziana (canvas); à noite acende */
function janelaCv(seed) { const cv = tela(128, 256), c = cv.getContext('2d'), r = T.rng(seed);
  c.fillStyle = '#2a3a4a'; c.fillRect(0, 0, 128, 256); const g = c.createLinearGradient(0, 0, 128, 256); g.addColorStop(0, 'rgba(255,255,255,0.25)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 256);
  c.fillStyle = '#f2ead8'; c.fillRect(0, 0, 128, 10); c.fillRect(0, 246, 128, 10); c.fillRect(0, 0, 10, 256); c.fillRect(118, 0, 10, 256); c.fillRect(59, 0, 10, 256); c.fillRect(0, 120, 128, 8);
  if (r() < 0.6) { c.fillStyle = '#2a7a4a'; c.fillRect(0, 0, 30, 256); c.fillRect(98, 0, 30, 256); c.fillStyle = 'rgba(0,0,0,0.3)'; for (let y = 6; y < 256; y += 10) { c.fillRect(0, y, 30, 3); c.fillRect(98, y, 30, 3); } }
  return cv; }

/* rádio de capela (0,42 x 0,57 m, o mesmo da sala) para a vitrine */
function radio3D(scene, mats, texP, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const cx = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.26), mats.madeiraR); cx.position.y = 0.18; g.add(cx);
  const ar = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.26, 28, 1, false, -Math.PI / 2, Math.PI), mats.madeiraR); ar.rotation.x = Math.PI / 2; ar.rotation.y = Math.PI / 2; ar.position.y = 0.36; g.add(ar);
  const gr = new THREE.Mesh(new THREE.CircleGeometry(0.15, 28, 0, Math.PI), mats.gradeR); gr.position.set(0, 0.34, 0.132); g.add(gr);
  const m = new THREE.MeshStandardMaterial({ map: texP, emissiveMap: texP, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.1, roughness: 0.3 });
  const pn = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.16), m); pn.position.set(0, 0.14, 0.133); g.add(pn);
  return { g, m };
}

/* sobrado de fundo: fachada colorida, janelas, cornija, porta */
function sobrado(scene, mats, x, w, h, cor, seed) {
  const mat = T.material(T.repetir(T.rebocoPredio({ base: cor, seed, lascas: 60 }), w / 4, h / 4));
  caixa(scene, w, h, 3, mat, x, h / 2, FRENTE - 1.5);
  caixa(scene, w + 0.3, 0.3, 0.4, mats.cornija, x, h - 0.15, FRENTE + 0.1);
  caixa(scene, w + 0.1, 0.18, 0.2, mats.cornija, x, 3.5, FRENTE + 0.05);
  const n = Math.max(1, Math.floor(w / 2));
  for (let i = 0; i < n; i++) { const xx = x - w / 2 + (i + 0.5) * w / n;
    for (const yy of [4.9, h > 8 ? 7.4 : null].filter(Boolean)) { const j = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.6), mats.janelas[(seed + i) % mats.janelas.length]); j.position.set(xx, yy, FRENTE + 0.01); scene.add(j); }
    if (i % 2 === 0) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.3), mats.portaS); p.position.set(xx, 1.15, FRENTE + 0.01); scene.add(p); } else { const j = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.6), mats.janelas[(seed + i + 1) % mats.janelas.length]); j.position.set(xx, 1.7, FRENTE + 0.01); scene.add(j); } }
}
/* poste com globo aceso (halo pelo bloom); luz de verdade só nos que estão perto dos planos */
function poste(scene, mats, x, z, comLuz) {
  cil(scene, 0.07, 0.1, 4.2, mats.ferro, x, 2.1, z, 10); cil(scene, 0.2, 0.25, 0.3, mats.ferro, x, 0.15, z, 12);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 12), mats.globo); gl.position.set(x, 4.4, z); scene.add(gl);
  let pl = null; if (comLuz) { pl = new THREE.PointLight('#ffd08a', 0, 14, 1.4); pl.position.set(x, 4.25, z); scene.add(pl); }
  return pl;
}

let B = null;
function montar() {
  if (B) return B;
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#d9dfe2', 0.012);
  const L = luzes(scene, { alvo: [0, 0, 0], area: 12 });
  const mats = {
    rua: T.material(T.repetir(T.paralelepipedo(3), 60, 8), { roughness: 0.8 }),
    calcada: T.material(T.repetir(T.pedras(4, 14), 40, 2), { roughness: 0.85 }),
    palacio: T.material(T.repetir(T.rebocoPredio({ base: '#e2d2a8', seed: 8, lascas: 40 }), 3, 2)),
    pedra: T.material(T.repetir(T.rebocoClaro(9, '#d8ccb0'), 4, 1), { roughness: 0.7 }),
    cornija: new THREE.MeshStandardMaterial({ color: '#efe6d0', roughness: 0.7 }),
    porta: T.material(T.repetir(T.madeira(31, [96, 52, 24]), 1, 3), { roughness: 0.5 }),
    portaS: T.material(T.repetir(T.madeira(33, [70, 40, 22]), 1, 2), { roughness: 0.6 }),
    madeiraR: T.material(T.repetir(T.madeira(23, [120, 66, 30]), 1, 1), { roughness: 0.45 }),
    gradeR: new THREE.MeshStandardMaterial({ color: '#d8b060', roughness: 0.9, emissive: new THREE.Color('#ffb040'), emissiveIntensity: 0.2 }),
    ferro: new THREE.MeshStandardMaterial({ color: '#23262b', metalness: 0.7, roughness: 0.4 }),
    globo: new THREE.MeshStandardMaterial({ color: '#fff4d8', emissive: new THREE.Color('#ffd890'), emissiveIntensity: 1.2, roughness: 0.3 }),
    janelas: [1, 2, 3].map(s => new THREE.MeshStandardMaterial({ map: textura(janelaCv(s)), roughness: 0.4, emissive: new THREE.Color('#ffb860'), emissiveIntensity: 0 })),
  };
  mats.janelas.forEach(m => m.emissiveMap = m.map);
  /* chão: rua de paralelepípedo e calçada de pedra */
  const rua = new THREE.Mesh(new THREE.PlaneGeometry(140, 30), mats.rua); rua.rotation.x = -Math.PI / 2; rua.position.set(0, 0, 13); rua.receiveShadow = true; scene.add(rua);
  const calc = new THREE.Mesh(new THREE.PlaneGeometry(140, 5.5), mats.calcada); calc.rotation.x = -Math.PI / 2; calc.position.set(0, 0.005, -0.25 + 0.0); calc.receiveShadow = true; scene.add(calc);
  caixa(scene, 140, 0.16, 0.25, mats.pedra, 0, 0.08, 2.6);

  /* ---------- palácio da Câmara ---------- */
  for (let i = 0; i < 5; i++) caixa(scene, 12, 0.18 * (i + 1), 0.4, mats.pedra, XP, 0.09 * (i + 1), 0.8 - 0.4 * i);
  caixa(scene, 14.4, 0.9, 2.4, mats.pedra, XP, 0.45, -2.2);
  const PY = 0.9, PH = 3.8, PW = 2.4, PZ = -3.4;
  caixa(scene, 7 - PW / 2, 8.5, 1, mats.palacio, XP - (PW / 2 + (7 - PW / 2) / 2), PY + 4.25, PZ - 0.5);
  caixa(scene, 7 - PW / 2, 8.5, 1, mats.palacio, XP + (PW / 2 + (7 - PW / 2) / 2), PY + 4.25, PZ - 0.5);
  caixa(scene, PW, 8.5 - PH, 1, mats.palacio, XP, PY + PH + (8.5 - PH) / 2, PZ - 0.5);
  const dentro = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshStandardMaterial({ color: '#3a2414', emissive: new THREE.Color('#ffb060'), emissiveIntensity: 0.35, roughness: 1 })); dentro.position.set(XP, PY + PH / 2, PZ - 1.6); scene.add(dentro);
  for (const s of [-1, 1]) caixa(scene, 0.1, PH, 1.6, mats.palacio, XP + s * PW / 2, PY + PH / 2, PZ - 0.8);
  const luzDentro = new THREE.PointLight('#ffc070', 3, 5, 1.5); luzDentro.position.set(XP, PY + 2.5, PZ - 1.0); scene.add(luzDentro);
  caixa(scene, PW + 0.5, 0.3, 0.2, mats.cornija, XP, PY + PH + 0.15, PZ + 0.05);
  const folhas = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(XP + s * PW / 2, PY, PZ + 0.05); scene.add(g);
    const f = new THREE.Mesh(new THREE.BoxGeometry(PW / 2, PH, 0.1), mats.porta); f.position.set(-s * PW / 4, PH / 2, 0); f.castShadow = f.receiveShadow = true; g.add(f);
    for (const y of [0.9, 2.5]) { const q = new THREE.Mesh(new THREE.BoxGeometry(PW / 2 * 0.7, 1.1, 0.12), mats.portaS); q.position.set(-s * PW / 4, y, 0); g.add(q); }
    const ar = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshStandardMaterial({ color: '#c9a23a', metalness: 0.8, roughness: 0.3 })); ar.position.set(-s * 0.12, 1.7, 0.08); g.add(ar); return g; });
  for (const x of [-6.1, -3.9, -1.7, 1.7, 3.9, 6.1]) { cil(scene, 0.34, 0.38, 6.1, mats.cornija, XP + x, PY + 0.25 + 3.05, -1.55, 24); caixa(scene, 0.95, 0.25, 0.95, mats.pedra, XP + x, PY + 0.125, -1.55); caixa(scene, 0.95, 0.3, 0.95, mats.pedra, XP + x, PY + 6.5, -1.55); }
  caixa(scene, 14.6, 0.9, 2.6, mats.pedra, XP, PY + 7.1, -2.2);
  plac(scene, placa('CÂMARA DOS DEPUTADOS', { w: 1536, h: 128, fundo: '#e8dcbc', cor: '#2a2216', borda: '#c9a23a', tam: 96 }), 9.6, 0.8, XP, PY + 7.1, -0.89);
  const fr = new THREE.Shape([new THREE.Vector2(-7.3, 0), new THREE.Vector2(7.3, 0), new THREE.Vector2(0, 2.0)]);
  const fronte = new THREE.Mesh(new THREE.ExtrudeGeometry(fr, { depth: 2.6, bevelEnabled: false }), mats.palacio); fronte.position.set(XP, PY + 7.55, -3.5); fronte.castShadow = true; scene.add(fronte);
  for (const x of [-5, -2.85, 2.85, 5]) for (const y of [2.0, 5.6]) { const j = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.0), mats.janelas[(x > 0 ? 1 : 0)]); j.position.set(XP + x, PY + y, PZ + 0.01); scene.add(j); }
  const pPal = [-5.4, 5.4].map(x => poste(scene, mats, XP + x, 2.0, true));

  /* ---------- praça: pira e mastros com bandeiras genéricas de estado ---------- */
  const praca = new THREE.Mesh(new THREE.CircleGeometry(5.5, 40), T.material(T.repetir(T.pedras(6, 12), 4, 4))); praca.rotation.x = -Math.PI / 2; praca.position.set(XPR, 0.01, 0.2); praca.receiveShadow = true; scene.add(praca);
  cil(scene, 0.55, 0.7, 1.1, mats.pedra, XPR, 0.55, 0.4, 24);
  const bacia = new THREE.Mesh(new THREE.LatheGeometry([[0.1, 0], [0.5, 0.05], [0.85, 0.3], [0.95, 0.42], [0.9, 0.44], [0.78, 0.33], [0.4, 0.12], [0, 0.1]].map(([x, y]) => new THREE.Vector2(x, y)), 32), new THREE.MeshStandardMaterial({ color: '#6a5232', metalness: 0.7, roughness: 0.35 }));
  bacia.position.set(XPR, 1.1, 0.4); bacia.castShadow = true; scene.add(bacia);
  const fogoG = new THREE.Group(); fogoG.position.set(XPR, 1.42, 0.4); scene.add(fogoG);
  const fogo = chamas(fogoG, 10, { raio: 0.5, alto: 1.5, cor: 1.3 }), fa = faiscas(fogoG, 70);
  const brasa = new THREE.Mesh(new THREE.CircleGeometry(0.8, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.9, 0.25) })); brasa.rotation.x = -Math.PI / 2; brasa.position.set(XPR, 1.47, 0.4); scene.add(brasa);
  const luzFogo = new THREE.PointLight('#ff7a2a', 0, 14, 1.3); luzFogo.position.set(XPR, 2.4, 0.4); scene.add(luzFogo);
  const MASTROS = [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0].map(dx => [XPR + dx, -1.7]);
  for (const [x, z] of MASTROS) { cil(scene, 0.035, 0.05, 4.2, mats.ferro, x, 2.1, z, 8); const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshStandardMaterial({ color: '#d4a43a', metalness: 0.8, roughness: 0.3 })); b.position.set(x, 4.25, z); scene.add(b); }
  const bandeiras = MASTROS.map(([x, z], i) => { const geo = new THREE.PlaneGeometry(0.9, 0.6, 10, 4); geo.translate(0.45, 0, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: textura(bandeiraEstado(i + 1)), side: THREE.DoubleSide, roughness: 0.8, emissive: new THREE.Color('#ff5010'), emissiveIntensity: 0 })); m.castShadow = true; scene.add(m); return m; });
  const pPraca = poste(scene, mats, XPR + 4.6, 2.0, true);

  /* ---------- Casa dos Rádios ---------- */
  const VW = 4.4, VH = 2.0, VY = 0.6;
  const loja = T.material(T.repetir(T.rebocoPredio({ base: '#b8463a', seed: 14, lascas: 50 }), 2, 2));
  caixa(scene, 7, 7.5 - (VY + VH), 3, loja, XR, (VY + VH) + (7.5 - VY - VH) / 2, FRENTE - 1.5);
  caixa(scene, 7, VY, 3, loja, XR, VY / 2, FRENTE - 1.5 + 0.0).scale.z = 1;
  for (const s of [-1, 1]) caixa(scene, (7 - VW) / 2, VH, 3, loja, XR + s * (VW / 2 + (7 - VW) / 4), VY + VH / 2, FRENTE - 1.5);
  const fundoLoja = T.material(T.repetir(T.madeira(41, [150, 96, 50]), 2, 1), { roughness: 0.7 });
  caixa(scene, VW, VH, 0.1, fundoLoja, XR, VY + VH / 2, FRENTE - 1.7);
  caixa(scene, VW, 0.05, 1.7, fundoLoja, XR, VY + 0.025, FRENTE - 0.85);
  for (const y of [0.85, 1.65]) caixa(scene, VW - 0.1, 0.04, 0.5, mats.portaS, XR, y - 0.02, FRENTE - 1.4);
  const texRadio = textura(tela(512, 256)); const cvRadio = texRadio.image;
  const radios = []; for (const y of [0.85, 1.65]) for (let i = 0; i < 4; i++) radios.push(radio3D(scene, mats, texRadio, XR - 1.425 + i * 0.95, y, FRENTE - 1.45));
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(VW, VH), new THREE.MeshStandardMaterial({ color: '#c8dcea', transparent: true, opacity: 0.1, roughness: 0.05, metalness: 0.3, depthWrite: false })); vidro.position.set(XR, VY + VH / 2, FRENTE + 0.02); scene.add(vidro);
  const luzLoja = new THREE.PointLight('#ffd49a', 0, 6, 1.4); luzLoja.position.set(XR, VY + VH - 0.2, FRENTE - 0.6); scene.add(luzLoja);
  const letreiroLoja = plac(scene, placa('CASA DOS RÁDIOS', { w: 1024, h: 192, fundo: '#f5c518', cor: '#b01010', borda: '#2a1b14', tam: 110 }), 4.4, 0.82, XR, VY + VH + 0.75, FRENTE + 0.03, { emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.1 });
  const pLoja = [XR - 3.6, XR + 3.6].map(x => poste(scene, mats, x, 2.0, true));

  /* ---------- O Estado de S. Paulo ---------- */
  const jor = T.material(T.repetir(T.rebocoPredio({ base: '#cbb58a', seed: 21, lascas: 50 }), 2, 2.5));
  const JW = 8, JH = 10, JDW = 1.8, JDH = 2.8;
  for (const s of [-1, 1]) caixa(scene, (JW - JDW) / 2, JH, 3, jor, XJ + s * (JDW / 2 + (JW - JDW) / 4), JH / 2, FRENTE - 1.5);
  caixa(scene, JDW, JH - JDH, 3, jor, XJ, JDH + (JH - JDH) / 2, FRENTE - 1.5);
  const dentroJ = new THREE.Mesh(new THREE.PlaneGeometry(JDW, JDH), new THREE.MeshStandardMaterial({ color: '#4a3020', emissive: new THREE.Color('#ffb060'), emissiveIntensity: 0.5 })); dentroJ.position.set(XJ, JDH / 2, FRENTE - 1.2); scene.add(dentroJ);
  for (const s of [-1, 1]) caixa(scene, 0.08, JDH, 1.2, jor, XJ + s * JDW / 2, JDH / 2, FRENTE - 0.6);
  caixa(scene, JW + 0.4, 0.35, 0.45, mats.cornija, XJ, JH - 0.17, FRENTE + 0.1); caixa(scene, JW + 0.2, 0.2, 0.25, mats.cornija, XJ, 3.6, FRENTE + 0.05);
  plac(scene, placa('O ESTADO DE S. PAULO', { w: 1536, h: 192, fundo: '#16264a', cor: '#ffffff', borda: '#c9a23a', tam: 120 }), 6.8, 0.85, XJ, 4.35, FRENTE + 0.03, { emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.25 });
  for (const x of [-3, -1.8, 1.8, 3]) for (const y of [1.7, 5.6, 7.9]) { if (y < 2 && Math.abs(x) < 2) continue; const j = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.6), mats.janelas[2]); j.position.set(XJ + x, y, FRENTE + 0.01); scene.add(j); }
  const faixa = new THREE.Group(); faixa.position.set(XJ, 3.25, FRENTE + 0.06); scene.add(faixa);
  const fxm = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.55), new THREE.MeshStandardMaterial({ map: textura(placa('SOB INTERVENÇÃO', { w: 1024, h: 160, fundo: '#c01a12', cor: '#ffffff', borda: '#2a1b14', tam: 96 })), roughness: 0.7, side: THREE.DoubleSide })); fxm.castShadow = true; faixa.add(fxm);
  const cvCal = tela(256, 320), texCal = textura(cvCal); let anoCal = 0;
  const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.78), new THREE.MeshStandardMaterial({ map: texCal, roughness: 0.6 })); cal.position.set(XJ + 1.55, 1.65, FRENTE + 0.02); scene.add(cal);
  const folhaCal = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.78), new THREE.MeshStandardMaterial({ map: textura(calendario(1940)), roughness: 0.6, side: THREE.DoubleSide })); scene.add(folhaCal);
  const cx = new THREE.Group(); cx.position.set(CAIXOTE[0], 0, CAIXOTE[1]); scene.add(cx);
  const cxm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 0.5), T.material(T.repetir(T.madeira(45, [170, 120, 66]), 1, 1), { roughness: 0.8 })); cxm.position.y = 0.225; cxm.castShadow = cxm.receiveShadow = true; cx.add(cxm);
  const cxp = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.22), new THREE.MeshStandardMaterial({ map: textura(placa('ARMAS?', { w: 512, h: 192, fundo: '#e8dcbc', cor: '#c01a12', borda: '#2a1b14', tam: 120 })), roughness: 0.7 })); cxp.position.set(0, 0.24, 0.252); cx.add(cxp);
  const pJor = [XJ - 4.4, XJ + 4.4].map(x => poste(scene, mats, x, 2.0, true));

  /* ---------- prédio do DIP ---------- */
  const dip = T.material(T.repetir(T.rebocoPredio({ base: '#e8d8a8', seed: 27, lascas: 40 }), 2, 2.5));
  caixa(scene, 9, 9, 3, dip, XD, 4.5, FRENTE - 1.5);
  caixa(scene, 9.4, 0.35, 0.45, mats.cornija, XD, 8.83, FRENTE + 0.1);
  const portaD = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), mats.porta); portaD.position.set(XD, 1.3, FRENTE + 0.01); scene.add(portaD);
  for (const x of [-3.3, -2.1, 2.1, 3.3]) for (const y of [5.6, 7.6]) { const j = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.5), mats.janelas[0]); j.position.set(XD + x, y, FRENTE + 0.01); scene.add(j); }
  const letDIP = plac(scene, placa(['DIP', 'DEPARTAMENTO DE IMPRENSA E PROPAGANDA'], { w: 1536, h: 384, fundo: '#0c4a22', cor: '#f5c518', borda: '#f5c518', tam: 190 }), 7.2, 1.8, XD, 3.9, FRENTE + 0.03, { emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.1 });
  const cartazes = [-3.3, -2.15, 2.15, 3.3].map(x => cartaz(scene, cartazPropaganda(), { w: 0.95, h: 1.36, pos: [XD + x, 1.55, FRENTE + 0.02] }));
  const pDip = [XD - 4.6, XD + 4.6].map(x => poste(scene, mats, x, 2.0, true));

  /* sobrados entre os lugares (e nas pontas) */
  const cores = ['#c9744a', '#5a8aa8', '#d8b04a', '#7aa06a', '#b85a6a', '#e0a070', '#6a7ab0'];
  const vaos = [[-44, -34.5], [-25.5, -21.5], [-10.5, -7.3], [7.3, 10.5], [17.5, 23], [31, 44]];
  let k = 0; for (const [a, b] of vaos) { let x = a; while (x < b - 0.5) { const w = Math.min(b - x, 3.2 + (k % 3) * 0.9); sobrado(scene, mats, x + w / 2, w, 6.5 + (k % 4) * 1.2, cores[k % cores.length], 40 + k); x += w; k++; } }
  /* fundo da praça: muro baixo e árvores */
  caixa(scene, 11, 1.1, 0.4, mats.pedra, XPR, 0.55, -5.5);
  const folha = new THREE.MeshStandardMaterial({ color: '#4f7a32', roughness: 0.85, flatShading: true });
  for (const dx of [-4.5, -1.5, 1.5, 4.5]) { cil(scene, 0.14, 0.2, 3, T.material(T.repetir(T.madeira(29, [70, 50, 34]), 1, 3)), XPR + dx, 1.5, -6.6, 8); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 1), folha); c.position.set(XPR + dx, 3.9, -6.6); c.castShadow = true; scene.add(c); }
  for (let x = -44; x < 44; x += 6.5) { if ([XP, XPR, XR, XJ, XD].some(c => Math.abs(x - c) < 7)) continue; poste(scene, mats, x, 2.0, false); }

  /* elenco */
  const atores = {
    pol: P.pol.map((p, i) => ator(scene, POLICIA[i], p, { altura: 1.76, res: 1.1 })),
    polJ: P.polJ.map((p, i) => ator(scene, POLICIA[i + 1], p, { altura: 1.76, res: 1.1 })),
    mil: P.mil.map((p, i) => ator(scene, MILITARES[i], p, { altura: 1.76, res: 1.1, y: PY })),
    vargas: ator(scene, VARGAS, P.vargas, { altura: 1.6, res: 1.2, y: PY }),
    jorn: ator(scene, JORNALISTA, P.jorn, { altura: 1.72, res: 1.1 }),
  };
  /* urna lacrada de 1945 (o lugar onde ficava a polícia em 1937) */
  const urna = new THREE.Group(); urna.position.set(URNA[0], 0, URNA[1]); scene.add(urna);
  const mesa = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 0.5), mats.portaS); mesa.position.y = 0.74; mesa.castShadow = true; urna.add(mesa);
  for (const [dx, dz] of [[-0.36, -0.21], [0.36, -0.21], [-0.36, 0.21], [0.36, 0.21]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.72, 0.04), mats.portaS); p.position.set(dx, 0.36, dz); urna.add(p); }
  const ub = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.5, 0.36), mats.madeiraR); ub.position.y = 1.01; ub.castShadow = true; urna.add(ub);
  const up = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.18), new THREE.MeshStandardMaterial({ map: textura(placa('ELEIÇÃO', { w: 512, h: 192, fundo: '#f3efe4', cor: '#1a1a1a', borda: '#b8902a', tam: 110 })), roughness: 0.6 })); up.position.set(0, 1.08, 0.181); urna.add(up);
  const corrente = new THREE.MeshStandardMaterial({ color: '#8a8e96', metalness: 0.9, roughness: 0.3 });
  for (let i = 0; i < 9; i++) { const e = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 6, 12), corrente); e.position.set(-0.24 + i * 0.06, 0.86 + 0.16 * Math.sin(i / 8 * Math.PI), 0.19); e.rotation.y = i % 2 ? Math.PI / 2 : 0; urna.add(e); }
  const cad = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.03), new THREE.MeshStandardMaterial({ color: '#c9a23a', metalness: 0.8, roughness: 0.3 })); cad.position.set(0, 0.97, 0.2); urna.add(cad);

  B = { scene, L, mats, atores, folhas, luzDentro, pPal, pPraca, pLoja, pJor, pDip, fogo, fa, brasa, luzFogo, bandeiras, MASTROS, radios, texRadio, cvRadio, luzLoja, letreiroLoja, faixa, cal, texCal, folhaCal, cx, letDIP, cartazes, urna,
    get anoCal() { return anoCal; }, set anoCal(v) { anoCal = v; },
    visual: { bloom: { forca: 0.65, raio: 0.5, limiar: 0.92 }, vinheta: 0.42 },
    atualizar(cam) { const A = atores; [...A.pol, ...A.polJ, ...A.mil, A.vargas, A.jorn].forEach(a => a.atualizar(cam)); } };
  painelRadio(cvRadio.getContext('2d'), { p: 0.33, letreiro: 'HORA DO BRASIL', aceso: 1 }); texRadio.needsUpdate = true;
  return B;
}

/* estado de cada fase (tudo que não é do plano volta ao normal) */
function fase(b, modo, xSol) {
  clima(b.L, b.scene, modo);
  b.L.sol.target.position.set(xSol, 0, -1); b.L.sol.position.set(xSol + (modo === 'noite' ? -6 : 7), 11, 8); b.L.sol.target.updateMatrixWorld();
  const noite = modo === 'noite';
  b.mats.globo.emissiveIntensity = noite ? 3.2 : 1.0; b.mats.janelas.forEach(m => m.emissiveIntensity = noite ? 0.9 : 0);
  for (const pl of [...b.pPal, b.pPraca, ...b.pLoja, ...b.pJor, ...b.pDip]) pl.intensity = noite ? 10 : 0;
  b.folhas[0].rotation.y = 1.35; b.folhas[1].rotation.y = -1.35; b.luzDentro.intensity = 3;
  b.fogo.animar(0, 0); b.fa.animar(0, 0); b.brasa.visible = false; b.luzFogo.intensity = 0;
  b.bandeiras.forEach((m, i) => { const [x, z] = b.MASTROS[i]; m.visible = true; m.position.set(x + 0.04, 3.85, z); m.rotation.set(0, 0, 0); m.scale.setScalar(1); m.material.emissiveIntensity = 0; });
  b.radios.forEach(r => r.m.emissiveIntensity = noite ? 1.2 : 0.2); b.luzLoja.intensity = noite ? 5 : 1.5; b.letreiroLoja.material.emissiveIntensity = noite ? 0.6 : 0.1;
  b.faixa.visible = false; b.faixa.position.set(XJ, 3.25, FRENTE + 0.06); b.faixa.rotation.set(0, 0, 0); b.folhaCal.visible = false; b.cx.visible = false; calAno(b, 1940);
  b.letDIP.material.emissiveIntensity = noite ? 0.6 : 0.1; b.cartazes.forEach(c => c.visible = true); b.urna.visible = false;
  const A = b.atores;
  A.pol.forEach((a, i) => { a.g.visible = false; a.g.position.set(P.pol[i][0], 0, P.pol[i][1]); a.rumo = 0; a.pose(POSE.guarda()); });
  A.polJ.forEach((a, i) => { a.g.visible = false; a.g.position.set(P.polJ[i][0], 0, P.polJ[i][1]); a.rumo = 0; a.pose(POSE.solto()); });
  A.mil.forEach(a => { a.g.visible = false; a.pose(POSE.guarda()); }); A.vargas.g.visible = false; A.vargas.g.position.set(P.vargas[0], 0.9, P.vargas[1]); A.jorn.g.visible = false; A.jorn.pose(POSE.solto());
}
function calAno(b, ano) { if (b.anoCal === ano) return; b.anoCal = ano; const c = calendario(ano); const x = b.texCal.image.getContext('2d'); x.clearRect(0, 0, 256, 320); x.drawImage(c, 0, 0); b.texCal.needsUpdate = true; }
/* bandeiras balançando no mastro */
function vento(b, t) { b.bandeiras.forEach((m, i) => { if (!m.visible) return; const p = m.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k); p.setZ(k, 0.06 * x * Math.sin(t * 6 + x * 6 + i)); } p.needsUpdate = true; }); }
/* fogo da pira: k 0..1 */
function pira(b, t, k) { b.fogo.animar(t, k); b.fa.animar(t, k); b.brasa.visible = k > 0.01; b.luzFogo.intensity = k * (9 + 2 * Math.sin(t * 17) + 3 * Math.sin(t * 29)); }

const pr = (nome, ini, fim, cam, animar, op) => plano(nome, ini, fim, montar, cam, animar, op);
export const ruaPlanos = [
  /* S4 "Brasil, 1937": o palácio da Câmara de dia, porta aberta */
  pr('S4', 6.5, 9.0, { pos: [XP + 0.3, 1.7, 15.5], alvo: [XP, 4.2, -2], mm: 22, molde: 4, zoom: 7 }, (b, t) => fase(b, 'dia', XP)),
  /* S5 "A polícia cerca o Congresso": três policiais chegam e fecham a frente da escadaria */
  pr('S5', 9.0, 10.7, { pos: [XP + 0.8, 1.35, 7.4], alvo: [XP, 1.7, -0.5], mm: 26, molde: 5, zoom: -6 }, (b, t, tl) => { fase(b, 'dia', XP);
    const u = suave(clamp(tl / 1.1)); b.atores.pol.forEach((a, i) => { a.g.visible = true; const s = i - 1; a.g.position.set(P.pol[i][0] + s * 3.2 * (1 - u), 0, P.pol[i][1] + (s === 0 ? 3 * (1 - u) : 0)); a.pose(u < 1 ? POSE.andar(tl * 1.8 + i * 0.3) : POSE.guarda()); }); }),
  /* S6 "e ele fecha as portas": as duas folhas da porta se fecham (a polícia de costas, embaixo) */
  pr('S6', 10.7, 12.4, { pos: [XP + 0.2, 2.5, 4.6], alvo: [XP, 2.4, -3.4], mm: 30, molde: 6, pivo: [505, 1100] }, (b, t, tl) => { fase(b, 'dia', XP);
    b.atores.pol.forEach(a => { a.g.visible = true; a.rumo = 0; }); const u = clamp((tl - 0.3) / 0.75), s = u * u;
    b.folhas[0].rotation.y = 1.35 * (1 - s); b.folhas[1].rotation.y = -1.35 * (1 - s); b.luzDentro.intensity = 3 * (1 - s); }),
  /* S7 "Dias depois, as bandeiras dos estados vão pra fogueira": as bandeiras saem dos mastros e caem na pira */
  pr('S7', 12.4, 15.65, { pos: [XPR + 1.4, 2.9, 5.6], alvo: [XPR - 0.3, 2.3, -1.7], mm: 24, molde: 7, zoom: 5 }, (b, t, tl) => { fase(b, 'dia', XPR); pira(b, t, 1); vento(b, t);
    b.bandeiras.forEach((m, i) => { const u = clamp((tl - 0.3 - i * 0.38) / 0.8); if (u <= 0) return; const [x, z] = b.MASTROS[i];
      if (u >= 1) { m.visible = false; return; } const s = suave(u);
      m.position.set(x + (XPR - 0.3 - x) * s, 3.85 + (1.5 - 3.85) * s + 0.9 * Math.sin(u * Math.PI), z + (0.4 - z) * s); m.rotation.set(0.8 * s, 0, -1.2 * s); m.scale.setScalar(1 - 0.5 * s); m.material.emissiveIntensity = 1.5 * s * s; }); }, { visual: { bloom: { forca: 0.35, raio: 0.3, limiar: 0.97 }, vinheta: 0.45 } }),
  /* S8 "Em 1938, toda rádio do país é obrigada a tocar o mesmo programa": de noite, os 8 rádios da vitrine acendem um por um, todos no mesmo programa */
  pr('S8', 15.65, 19.0, { pos: [XR + 0.2, 1.55, 4.8], alvo: [XR, 1.5, FRENTE - 1], mm: 26, molde: 8, zoom: 7 }, (b, t, tl) => { fase(b, 'noite', XR);
    b.radios.forEach((r, i) => { const u = clamp((tl - 0.4 - [0, 4, 1, 5, 2, 6, 3, 7].indexOf(i) * 0.22) / 0.2); r.m.emissiveIntensity = 0.1 + 1.3 * u; }); }),
  /* S9 "a Hora do Brasil": fechado num rádio da vitrine, o letreiro aceso */
  pr('S9', 19.0, 22.2, { pos: [XR - 0.475, 1.12, -1.75], alvo: [XR - 0.475, 1.02, FRENTE - 1.45], mm: 32, molde: 9, pivo: [505, 1000] }, (b, t) => { fase(b, 'noite', XR); b.radios.forEach(r => r.m.emissiveIntensity = 1.3 + 0.15 * Math.sin(t * 6)); }),
  /* S14 "Em 1939, nasce o DIP, que manda na imprensa e na propaganda": o letreiro do DIP acende e os cartazes vão sendo colados */
  pr('S14', 31.45, 34.0, { pos: [XD + 0.3, 1.8, 9.2], alvo: [XD, 3.1, -3], mm: 24, molde: 14, zoom: 7 }, (b, t, tl) => { fase(b, 'dia', XD);
    b.letDIP.material.emissiveIntensity = 0.1 + 0.5 * suave(clamp((tl - 0.2) / 0.5));
    b.cartazes.forEach((c, i) => { const u = clamp((tl - 0.9 - [1, 0, 2, 3][i] * 0.28) / 0.25); c.visible = u > 0; c.scale.set(1, u, 1); }); }),
  /* S18 "Em 1940, a polícia toma o jornal O Estado de São Paulo": dois policiais entram pela porta do jornal */
  pr('S18', 42.9, 45.8, { pos: [XJ + 0.3, 1.6, 7.6], alvo: [XJ - 0.3, 2.4, -3], mm: 24, molde: 18, zoom: 6 }, (b, t, tl) => { fase(b, 'dia', XJ);
    b.atores.polJ.forEach((a, i) => { const u = clamp((tl - i * 0.35) / 2.2); a.g.visible = u < 0.97; const sx = XJ - 2.6 + i * 0.7, ex = XJ - 0.25 + i * 0.5; a.g.position.set(sx + (ex - sx) * u, 0, 4.2 - 7.1 * u); a.rumo = Math.PI; a.pose(POSE.andar(tl * 1.8 + i * 0.5)); }); }),
  /* S19 "dizendo que achou armas lá dentro": o policial aponta o caixote "ARMAS?"; o jornalista protesta */
  pr('S19', 45.8, 48.75, { pos: [XJ + 0.25, 1.3, 2.9], alvo: [XJ + 0.25, 1.0, -1.5], mm: 26, molde: 19, pivo: [505, 1150] }, (b, t, tl) => { fase(b, 'dia', XJ);
    b.cx.visible = true; const [a1, a2] = b.atores.polJ; a1.g.visible = a2.g.visible = true; a1.pose(POSE.apontar(tl)); a2.pose(POSE.guarda());
    b.atores.jorn.g.visible = true; b.atores.jorn.pose(POSE.susto(-1)); }),
  /* S20 "O jornal só volta pros donos em 1945": a faixa "SOB INTERVENÇÃO"; o calendário vira de 1940 para 1945; a faixa cai e o jornalista volta */
  pr('S20', 48.75, 52.65, { pos: [XJ + 0.4, 1.9, 7.2], alvo: [XJ + 0.2, 2.4, -3], mm: 26, molde: 20, zoom: 6 }, (b, t, tl) => { fase(b, 'dia', XJ);
    const vira = clamp((tl - 0.5) / 1.5), ano = 1940 + Math.min(5, Math.floor(vira * 5.99)); calAno(b, ano);
    if (vira > 0 && vira < 1) { const f = (vira * 5.99) % 1; b.folhaCal.visible = true; b.folhaCal.material.map.image.getContext('2d').drawImage(calendario(Math.max(1940, ano - 1)), 0, 0); b.folhaCal.material.map.needsUpdate = true;
      b.folhaCal.position.set(XJ + 1.55 + 0.2 * f, 1.65 - 1.4 * f * f, FRENTE + 0.03 + 0.3 * f); b.folhaCal.rotation.set(0.9 * f, 0, 1.2 * f); }
    const cai = clamp((tl - 2.4) / 0.6); b.faixa.visible = true; b.faixa.position.y = 3.25 - 3.0 * cai * cai; b.faixa.rotation.set(1.3 * cai, 0, 0.4 * cai);
    b.atores.jorn.g.visible = tl > 2.6; b.atores.jorn.g.position.set(XJ + 0.2, 0, -2.1); b.atores.jorn.pose(POSE.solto({ humor: 'alegre', olhar: 0.3 })); }),
  /* S22 "Oito anos sem eleição": a urna com corrente e cadeado na frente do palácio fechado */
  pr('S22', 56.0, 58.9, { pos: [XP + 0.55, 1.25, 4.1], alvo: [XP, 1.5, -1], mm: 28, molde: 22, zoom: 7 }, (b, t) => { fase(b, 'nublado', XP);
    b.folhas[0].rotation.y = 0; b.folhas[1].rotation.y = 0; b.luzDentro.intensity = 0; b.urna.visible = true; }),
  /* S23 "Em 1945, os militares tiram o Vargas do poder": na frente da porta, os militares; o Vargas sai andando */
  pr('S23', 58.9, 61.85, { pos: [XP + 0.6, 1.75, 3.4], alvo: [XP + 0.2, 1.95, -2.4], mm: 26, molde: 23, pivo: [505, 1100] }, (b, t, tl) => { fase(b, 'nublado', XP);
    b.folhas[0].rotation.y = 1.35; b.folhas[1].rotation.y = -1.35;
    b.atores.mil.forEach(a => a.g.visible = true); b.atores.mil[1].pose(POSE.apontar(tl));
    const u = clamp((tl - 0.6) / 2.1); const V = b.atores.vargas; V.g.visible = true; V.g.position.set(P.vargas[0] + 3.4 * u, 0.9, P.vargas[1]);
    V.pose(u > 0 && u < 1 ? { ...POSE.andar(tl * 1.6), humor: 'preocupada', props: [{ tipo: 'charuto', brasa: 0.2 }] } : { ...POSE.charuto(), humor: 'preocupada' }); }),
];
