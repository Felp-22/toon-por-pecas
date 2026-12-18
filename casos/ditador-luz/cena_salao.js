/* P10 — salão da fábrica (18,33–20,87). Câmera alta (~4 m) no corredor central, lente ~35 mm, olhando o palco,
   avança devagar. Cadeiras vazias em primeiro plano, plateia de costas, mesa de veludo com 4 pessoas,
   retrato pintado com spot, estrela, cortinas, faixa no alto, 2 pendentes acesos, tribuna à esquerda com orador. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as T from './texturas.js';
import { recorte, figurante } from './recortes.js';
import { lente, suave } from './luz.js';

const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* retrato a óleo feito por nós: busto de bigode, quepe e túnica, com pinceladas */
function retrato() {
  const W = 600, H = 800, cv = tela(W, H), c = cv.getContext('2d'), r = T.rng(77);
  const g = c.createRadialGradient(W / 2, H * 0.38, 40, W / 2, H * 0.45, W * 0.8); g.addColorStop(0, '#a4502a'); g.addColorStop(0.5, '#5a2a16'); g.addColorStop(1, '#1e0f08');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const pincel = (n, x0, y0, w, h, cores, tam = [6, 18]) => { for (let i = 0; i < n; i++) { c.fillStyle = cores[Math.floor(r() * cores.length)]; c.globalAlpha = 0.25 + r() * 0.35; c.save(); c.translate(x0 + r() * w, y0 + r() * h); c.rotate((r() - 0.5) * 1.2); c.fillRect(0, 0, tam[0] + r() * tam[1], 3 + r() * 4); c.restore(); } c.globalAlpha = 1; };
  pincel(900, 0, 0, W, H, ['#6a3018', '#8a4424', '#3a1a0c', '#b0623a']);
  /* túnica */
  c.fillStyle = '#7d7a62'; c.beginPath(); c.moveTo(70, H); c.bezierCurveTo(80, 600, 160, 545, 300, 540); c.bezierCurveTo(440, 545, 520, 600, 530, H); c.fill();
  pincel(700, 80, 560, 440, 240, ['#8e8b70', '#6a6852', '#a5a284', '#57553f']);
  c.fillStyle = '#5e5b46'; c.fillRect(285, 560, 30, 240); /* fecho */
  for (const s of [-1, 1]) { c.fillStyle = '#6c6a52'; c.fillRect(300 + s * 120 - 45, 640, 90, 60); c.strokeStyle = '#3e3c2c'; c.lineWidth = 4; c.strokeRect(300 + s * 120 - 45, 640, 90, 60); }
  c.fillStyle = '#c9a23a'; c.beginPath(); c.arc(220, 620, 9, 0, 7); c.fill();
  /* gola e pescoço */
  c.fillStyle = '#c99a72'; c.fillRect(250, 470, 100, 80); c.fillStyle = '#6c6a52'; c.fillRect(235, 530, 130, 32);
  /* rosto */
  const rg = c.createRadialGradient(285, 330, 20, 300, 360, 150); rg.addColorStop(0, '#e2b48a'); rg.addColorStop(0.7, '#b98058'); rg.addColorStop(1, '#6a3e26');
  c.fillStyle = rg; c.beginPath(); c.ellipse(300, 370, 112, 140, 0, 0, 7); c.fill();
  pincel(260, 200, 250, 200, 240, ['#d9a87c', '#a8704a', '#e8c098'], [4, 10]);
  /* quepe */
  c.fillStyle = '#6e6c56'; c.beginPath(); c.ellipse(300, 250, 132, 60, 0, Math.PI, 0); c.fill(); c.fillRect(170, 240, 260, 34);
  c.fillStyle = '#2a2618'; c.beginPath(); c.ellipse(300, 280, 125, 18, 0, 0, Math.PI); c.fill();
  pincel(160, 175, 195, 250, 75, ['#7e7c64', '#5a5846'], [6, 14]);
  c.fillStyle = '#b3261e'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 7 : 17; c.lineTo(300 + Math.cos(a) * rr, 232 + Math.sin(a) * rr); } c.fill();
  /* olhos, sobrancelhas, nariz */
  for (const s of [-1, 1]) { c.fillStyle = '#3a2216'; c.fillRect(300 + s * 46 - 28, 322, 56, 12); c.fillStyle = '#2a1a10'; c.beginPath(); c.ellipse(300 + s * 45, 352, 15, 9, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,230,200,0.5)'; c.fillRect(300 + s * 45 - 3, 348, 4, 3); }
  c.fillStyle = 'rgba(110,60,36,0.6)'; c.beginPath(); c.moveTo(300, 360); c.lineTo(318, 410); c.lineTo(290, 414); c.fill();
  /* bigode cheio */
  c.fillStyle = '#2c1c12'; c.beginPath(); c.moveTo(232, 448); c.bezierCurveTo(250, 418, 290, 420, 300, 428); c.bezierCurveTo(310, 420, 350, 418, 368, 448); c.bezierCurveTo(340, 452, 320, 446, 300, 444); c.bezierCurveTo(280, 446, 260, 452, 232, 448); c.fill();
  pincel(60, 240, 425, 120, 22, ['#3d2a1c', '#1c120c'], [4, 8]);
  /* verniz escurecido nas bordas */
  const v = c.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, W * 0.85); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,4,0,0.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* faixa vermelha com rabiscos amarelos (letreiro ilegível, de propósito) */
function faixa(seed) {
  const W = 1024, H = 128, cv = tela(W, H), c = cv.getContext('2d'), r = T.rng(seed);
  c.fillStyle = '#8e1a14'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.08})`; c.fillRect(r() * W, 0, 6 + r() * 30, H); }
  c.strokeStyle = '#e6c24a'; c.lineWidth = 5; c.lineCap = 'round';
  for (const linha of [36, 84]) { let x = 30; while (x < W - 40) { c.beginPath(); c.moveTo(x, linha + (r() - 0.5) * 16); for (let k = 0; k < 3; k++) c.lineTo(x + r() * 22, linha + (r() - 0.5) * 30); c.stroke(); x += 18 + r() * 22; if (r() < 0.15) x += 26; } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* cadeira de madeira de espaldar (geometria única, instanciada) */
function cadeiraGeo() {
  const p = [];
  const b = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); p.push(g); };
  b(0.44, 0.04, 0.42, 0, 0.46, 0);
  for (const [x, z] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) b(0.035, 0.46, 0.035, x, 0.23, z);
  for (const x of [-0.19, 0.19]) b(0.035, 0.5, 0.035, x, 0.72, 0.19);
  b(0.42, 0.12, 0.025, 0, 0.88, 0.19); b(0.42, 0.05, 0.025, 0, 0.66, 0.19);
  return mergeGeometries(p);
}

export const salao = {
  ini: 18.33, fim: 20.87,
  montar() {
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#0a0b0d');
    scene.fog = new THREE.FogExp2('#1b1e24', 0.028);
    const caixa = (w, h, d, mat, x, y, z, pai = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; pai.add(m); return m; };
    /* piso de tacos, paredes cinza-azuladas manchadas, teto escuro com vigas */
    const piso = new THREE.Mesh(new THREE.PlaneGeometry(16, 30), T.material(T.repetir(T.espinhaDePeixe(17, [0.95, 0.72, 0.46]), 11, 20)));
    piso.rotation.x = -Math.PI / 2; piso.position.z = 1; piso.receiveShadow = true; scene.add(piso);
    const parede = T.material(T.repetir(T.rebocoClaro(29, '#68727a'), 4, 2));
    caixa(16, 11, 0.2, parede, 0, 5.5, -13.1);
    for (const y of [7.6, 9.2]) caixa(16, 0.5, 0.3, new THREE.MeshStandardMaterial({ color: '#4d5650', roughness: 1 }), 0, y, -12.95);
    caixa(0.2, 11, 30, T.material(T.repetir(T.rebocoClaro(31, '#5e676e'), 6, 2)), -8, 5.5, 1);
    caixa(0.2, 11, 30, T.material(T.repetir(T.rebocoClaro(33, '#5e676e'), 6, 2)), 8, 5.5, 1);
    const tetoMat = new THREE.MeshStandardMaterial({ color: '#3a3a34', roughness: 1 });
    caixa(16, 0.2, 30, tetoMat, 0, 11, 1);
    for (let z = -12; z < 12; z += 3) caixa(16, 0.35, 0.5, new THREE.MeshStandardMaterial({ color: '#4a4a42', roughness: 1 }), 0, 10.75, z);
    /* palco */
    const tablado = T.material(T.repetir(T.madeira(41, [92, 52, 30]), 6, 3));
    caixa(16, 0.9, 4.2, tablado, 0, 0.45, -11);
    const tapete = T.material(T.repetir(T.veludo(43, [96, 22, 24], 30), 3, 1));
    caixa(9, 0.02, 3.4, tapete, 0, 0.91, -11);
    for (let i = 0; i < 3; i++) caixa(2.2, 0.3, 0.35, tablado, 0, 0.15 + i * 0.3, -8.55 - i * 0.35);
    /* faixas vermelhas na frente do palco, dos dois lados da escada */
    for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.6), new THREE.MeshStandardMaterial({ map: faixa(50 + s), roughness: 0.9 })); f.position.set(s * 4.3, 0.5, -8.87); scene.add(f); }
    /* mesa da diretoria com veludo */
    const vel = T.material(T.repetir(T.veludo(19, [130, 16, 20], 22), 4, 1));
    caixa(6.6, 0.82, 1.0, vel, 0, 0.9 + 0.41, -10.6);
    const vidro = new THREE.MeshStandardMaterial({ color: '#d9e2e0', roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.7 });
    for (const x of [-2.9, -0.7, 2.6]) { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 12), vidro); g.position.set(x, 1.88, -10.5); scene.add(g); }
    const DIRETORIA = [
      { seed: 201, pele: '#e8b48e', cabelo: 'bone', corBone: '#3c3f2c', corCabelo: '#3d2b1f', roupa: 'farda', corRoupa: '#4e5636', humor: 'neutra', iris: '#4a3a2a' },
      { seed: 202, pele: '#f3cfae', cabelo: 'lenco', corLenco: '#b3241b', corCabelo: '#6e4a2a', roupa: 'vestido', humor: 'preocupada', iris: '#4a6a8a' },
      { seed: 203, pele: '#f1c7a0', cabelo: 'curto', corCabelo: '#8c8a84', roupa: 'jaqueta', corRoupa: '#1e2230', humor: 'neutra', velho: true, iris: '#3d5a3a' },
      { seed: 204, pele: '#eebd96', cabelo: 'curto', corCabelo: '#a7a49b', roupa: 'colete', humor: 'alegre', velho: true, iris: '#6b4a2b' },
    ];
    DIRETORIA.forEach((o, i) => { const p = recorte({ ...o, sentado: true }, { altura: 1.9, corte: 0.62, res: 0.8 }); p.mesh.position.set(-2.4 + i * 1.6, 1.3, -11.25); scene.add(p.mesh); });
    /* retrato com moldura dourada e spot */
    const ret = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.2), new THREE.MeshStandardMaterial({ map: retrato(), roughness: 0.55 }));
    ret.position.set(0, 3.9, -12.9); scene.add(ret);
    const ouro = new THREE.MeshStandardMaterial({ color: '#9a7632', roughness: 0.55, metalness: 0.5 });
    caixa(2.7, 0.15, 0.12, ouro, 0, 5.57, -12.92); caixa(2.7, 0.15, 0.12, ouro, 0, 2.23, -12.92);
    caixa(0.15, 3.5, 0.12, ouro, -1.28, 3.9, -12.92); caixa(0.15, 3.5, 0.12, ouro, 1.28, 3.9, -12.92);
    const sRet = new THREE.SpotLight('#ffdcae', 35, 14, 0.26, 0.6, 1.5); sRet.position.set(0, 6.8, -6.5); sRet.target.position.set(0, 3.9, -12.9); sRet.castShadow = true; sRet.shadow.mapSize.set(1024, 1024); sRet.shadow.bias = -0.0008; scene.add(sRet, sRet.target);
    /* estrela vermelha */
    const est = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 0.17 : 0.42; est[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
    const estrela = new THREE.Mesh(new THREE.ExtrudeGeometry(est, { depth: 0.08, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: '#c0231b', roughness: 0.5, emissive: '#5a0806', emissiveIntensity: 0.6 }));
    estrela.position.set(0, 6.15, -12.98); scene.add(estrela);
    /* cortinas e faixa no alto */
    for (const s of [-1, 1]) caixa(1.3, 4.4, 0.12, vel, s * 3.4, 3.4, -12.85);
    caixa(16, 0.7, 0.15, vel, 0, 6.95, -12.85);
    /* pendentes facetados acesos */
    for (const s of [-1, 1]) {
      const lamp = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff3dc').multiplyScalar(4) })); lamp.position.set(s * 5.2, 4.9, -9.8); scene.add(lamp);
      const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 2.9, 4), new THREE.MeshBasicMaterial({ color: '#c89a50' })); fio.position.set(s * 5.2, 6.55, -9.8); scene.add(fio);
      const pl = new THREE.PointLight('#ffe2b8', 9, 16, 1.6); pl.position.copy(lamp.position).add(new THREE.Vector3(0, -0.4, 0)); scene.add(pl);
    }
    /* tribuna à esquerda com orador apontando para o centro */
    caixa(0.9, 1.15, 0.7, vel, -5.2, 0.9 + 0.58, -9.6);
    const orador = recorte({ seed: 210, pele: '#e8b48e', cabelo: 'curto', corCabelo: '#2e2119', roupa: 'farda', corRoupa: '#556040', humor: 'brava', iris: '#4a3a2a' }, { altura: 1.75, corte: 1, res: 0.8 });
    orador.mesh.position.set(-5.2, 0.9, -10.0); scene.add(orador.mesh);
    /* plateia de costas e cadeiras */
    const cad = new THREE.InstancedMesh(cadeiraGeo(), T.material(T.madeira(47, [58, 32, 18])), 200);
    cad.castShadow = cad.receiveShadow = true; let n = 0; const mtx = new THREE.Matrix4();
    let fig = 0;
    for (let lin = 0; lin < 13; lin++) for (const s of [-1, 1]) for (let col = 0; col < 6; col++) {
      const x = s * (1.25 + col * 0.95), z = -7.6 + lin * 1.05;
      mtx.makeTranslation(x, 0, z); cad.setMatrixAt(n++, mtx);
      const ocupada = lin < 6 && !(lin === 5 && col > 3) && !(lin === 4 && (col === 0 || col === 5) && s > 0);
      if (ocupada) {
        const o = { ...figurante(300 + fig++), costas: true, sentado: true };
        const p = recorte(o, { altura: 1.75, corte: 0.6, res: 0.45 });
        p.mesh.position.set(x + (Math.sin(fig * 7.1) * 0.05), 0.42, z - 0.02); scene.add(p.mesh);
      }
    }
    cad.count = n; scene.add(cad);
    /* luz geral: spot alto no centro com sombra, rebote frio fraco */
    const centro = new THREE.SpotLight('#ffe0b4', 90, 30, 0.75, 0.8, 1.3); centro.position.set(0, 7.6, -2); centro.target.position.set(0, 0, -6); centro.castShadow = true; centro.shadow.mapSize.set(2048, 2048); centro.shadow.radius = 5; centro.shadow.bias = -0.0006; centro.shadow.normalBias = 0.02; scene.add(centro, centro.target);
    const frente = new THREE.SpotLight('#ffd6a0', 40, 26, 0.7, 0.9, 1.3); frente.position.set(0, 7.4, 6); frente.target.position.set(0, 0, 3); scene.add(frente, frente.target);
    scene.add(new THREE.HemisphereLight('#56606e', '#2a1a10', 0.55));
    const lavar = new THREE.SpotLight('#c9d2c4', 220, 40, 0.5, 1, 1.2); lavar.position.set(0, 3, 8); lavar.target.position.set(0, 8.5, -13); scene.add(lavar, lavar.target);
    const camera = new THREE.PerspectiveCamera(lente(35), 9 / 16, 0.1, 80);
    return {
      scene, camera, ao: 0.7, aoRaio: 0.6, bloom: { forca: 0.7, raio: 0.5, limiar: 1.1 }, vinheta: 0.55,
      mover(cam, tl, t) {
        const u = tl / 2.54; /* original: avanço constante, zoom ~+20%/s (cresce um pouco por chegar perto) */
        cam.position.set(0, 4.0 - u * 0.2, 11 - u * 3.05); cam.lookAt(0, 2.4 + u * 0.1, -13);
        const b = Math.sin(t * 2.5) * 0.08;
        orador.redesenhar({ braco: [0.1, 0.05, 1.45 + b, 0.15], boca: (Math.sin(t * 17) > 0.2) ? 0.6 : 0.1 });
      },
    };
  },
};
