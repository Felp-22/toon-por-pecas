/* Rua de Lisboa (fim de tarde, postes acesos): tabacaria com vitrine de fósforos e o café com esplanada, na mesma calçada.
   Montada UMA vez; muda só o momento e a câmera.
   Momentos: 'isqueiro' (P3-P10: você, o fiscal no poste e depois ao seu lado, o vizinho na porta da tabacaria),
             'cafe' (P15-P19: você e sua esposa na mesa A, o bufo na mesa B, o agente de chapéu na porta do café),
             '1970' (P30-P31: você mais velho com a licença velha; o vizinho na porta; sem fiscal; calendário 1970).
   Escala (erro 7): porta 2,1 m, vitrine 1,6 m, mesa 0,74 m, gente 1,62-1,78 m; isqueiro 5 cm, fósforo 5 cm. */
import * as THREE from 'three';
import * as T from './texturas.js';
import { recorte, bracoAte, cigarroBoca, figurante } from './recortes.js';
import { plano, suave } from './luz.js';
import * as E from './elenco.js';
import { caixaEm, emissor, piscar, lerp, tela, texDe, papel, licenca, talaoMulta, caixaFosforos, calendarioAno, chama, pontoFigura, isqueiro2D, fosforo2D, caneta2D, caderno2D, envelope2D, jornal2D } from './objetos.js';

const FZ = -6.0; /* frente das fachadas */
function letreiro(txt, { cor = '#ffe2a8', fundo = '#1a1410', w = 1024, h = 220, tam = 150 } = {}) {
  const cv = tela(w, h), c = cv.getContext('2d'); c.fillStyle = fundo; c.fillRect(0, 0, w, h); c.strokeStyle = cor; c.lineWidth = 10; c.strokeRect(12, 12, w - 24, h - 24);
  c.font = `900 ${tam}px Poppins`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = cor; c.shadowBlur = 20; c.fillStyle = cor; c.fillText(txt, w / 2, h / 2 + 8, w - 60); return texDe(cv);
}
function toldo() { const cv = tela(512, 256), c = cv.getContext('2d'); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4efe4' : '#c8202a'; c.fillRect(i * 64, 0, 64, 256); }
  c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, 220, 512, 36); return texDe(cv); }

let C = null;
function montar() {
  if (C) return C;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#5a78a8'); scene.fog = new THREE.Fog('#c89a80', 22, 60);
  const caixa = caixaEm(scene), r = T.rng(57);
  /* calçada portuguesa (passeio) e paralelepípedo (rua) */
  const passeio = new THREE.Mesh(new THREE.PlaneGeometry(30, 5), T.material(T.repetir(T.calcada(201), 12, 2), { roughness: 0.7 })); passeio.rotation.x = -Math.PI / 2; passeio.position.set(2, 0.0, -3.5); passeio.receiveShadow = true; scene.add(passeio);
  const rua = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), T.material(T.repetir(T.paralelepipedo(3), 10, 4), { roughness: 0.8 })); rua.rotation.x = -Math.PI / 2; rua.position.set(2, -0.02, 5); rua.receiveShadow = true; scene.add(rua);
  caixa(30, 0.12, 0.14, T.material(T.rebocoClaro(83, '#c8c0b0')), 2, 0.0, -1.0);
  /* fachadas: azulejo azul, reboco amarelo e rosa; 3 andares com janelas acesas e varandas */
  const az = T.material(T.repetir(T.azulejo(203), 6, 5), { roughness: 0.25 }), az2 = T.material(T.repetir(T.azulejo(204, '#1a7a6a'), 6, 5), { roughness: 0.25 });
  const amarelo = T.material(T.repetir(T.rebocoClaro(85, '#e0b24a'), 3, 4)), rosa = T.material(T.repetir(T.rebocoClaro(86, '#d88a7a'), 3, 4));
  const blocos = [[-6.5, 5, amarelo], [-1.5, 5, az], [3.5, 5, rosa], [8.5, 5, az2]];
  const janelas = [];
  for (const [x, w, m] of blocos) {
    caixa(w, 11, 1.2, m, x, 5.5, FZ - 0.6);
    caixa(w + 0.1, 0.3, 1.3, new THREE.MeshStandardMaterial({ color: '#efe8d8', roughness: 0.6 }), x, 3.0, FZ - 0.6);
    for (let a = 0; a < 3; a++) for (let k = -1; k <= 1; k++) {
      const jx = x + k * 1.5, jy = 4.1 + a * 2.4;
      const vid = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(r() < 0.55 ? '#ffc874' : '#2a3448').multiplyScalar(1.3 + r()) })); vid.position.set(jx, jy, FZ + 0.01); scene.add(vid); janelas.push(vid);
      for (const s of [-1, 1]) caixa(0.1, 1.5, 0.08, new THREE.MeshStandardMaterial({ color: '#f2ece0' }), jx + s * 0.45, jy, FZ + 0.03);
      caixa(1.0, 0.1, 0.1, new THREE.MeshStandardMaterial({ color: '#f2ece0' }), jx, jy + 0.75, FZ + 0.03);
      /* varanda de ferro */
      caixa(1.1, 0.06, 0.45, new THREE.MeshStandardMaterial({ color: '#d8d0c0' }), jx, jy - 0.72, FZ + 0.22);
      for (let b = 0; b < 9; b++) caixa(0.018, 0.5, 0.018, new THREE.MeshStandardMaterial({ color: '#1a1a1e', metalness: 0.6, roughness: 0.4 }), jx - 0.5 + b * 0.125, jy - 0.45, FZ + 0.43);
      caixa(1.1, 0.03, 0.03, new THREE.MeshStandardMaterial({ color: '#1a1a1e', metalness: 0.6, roughness: 0.4 }), jx, jy - 0.2, FZ + 0.43);
    }
  }
  /* telhados ao longe e céu de fim de tarde (faixa quente no horizonte) */
  const ceu = tela(64, 512), cc = ceu.getContext('2d'); { const g = cc.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#3a5a9a'); g.addColorStop(0.6, '#d08a6a'); g.addColorStop(1, '#f2c27a'); cc.fillStyle = g; cc.fillRect(0, 0, 64, 512); }
  const fundoCeu = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), new THREE.MeshBasicMaterial({ map: texDe(ceu), fog: false })); fundoCeu.position.set(2, 18, -30); scene.add(fundoCeu);

  /* ---- tabacaria (x -0.8 a 2.2): porta, vitrine iluminada com prateleiras de caixas de fósforos, letreiro aceso ---- */
  const madVerde = new THREE.MeshStandardMaterial({ color: '#1e5a3a', roughness: 0.5 });
  caixa(0.95, 2.2, 0.08, T.material(T.madeira(33, [40, 70, 50])), -0.2, 1.1, FZ + 0.04);
  caixa(0.06, 0.06, 0.06, new THREE.MeshStandardMaterial({ color: '#c9a23a', metalness: 0.8, roughness: 0.3 }), 0.12, 1.05, FZ + 0.1);
  caixa(2.6, 0.12, 0.62, madVerde, 0.7, 2.3, FZ + 0.31);
  for (const x of [0.28, 2.06]) caixa(0.1, 2.3, 0.62, madVerde, x, 1.15, FZ + 0.31);
  caixa(1.9, 0.5, 0.62, madVerde, 1.17, 0.25, FZ + 0.31);
  /* interior da vitrine: fundo de madeira quente, 4 prateleiras com caixas de fósforos de pé */
  caixa(1.7, 1.75, 0.04, T.material(T.madeira(35, [120, 70, 34])), 1.17, 1.38, FZ + 0.03);
  const fosf = new THREE.Group(); scene.add(fosf);
  for (let p = 0; p < 4; p++) { const y = 0.62 + p * 0.4; caixa(1.7, 0.025, 0.36, new THREE.MeshStandardMaterial({ color: '#e8dcc0', roughness: 0.6 }), 1.17, y, FZ + 0.22);
    for (let i = 0; i < 26; i++) { const b = caixaFosforos(p * 31 + i); b.rotation.set(0, (r() - 0.5) * 0.3, Math.PI / 2 * 0); b.scale.setScalar(1.4); b.position.set(0.42 + i * 0.058, y + 0.04, FZ + 0.3 + (i % 2) * 0.05); fosf.add(b); } }
  /* pilha grande de caixas no centro (o que você vê no P8) */
  for (let i = 0; i < 12; i++) { const b = caixaFosforos(200 + i); b.scale.setScalar(2.6); b.position.set(1.0 + (i % 4) * 0.14, 0.58 + Math.floor(i / 4) * 0.1, FZ + 0.44); fosf.add(b); }
  const cartazF = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.26), papel(letreiro('FÓSFOROS NACIONAIS', { cor: '#ffffff', fundo: '#c8202a', tam: 92 }), 0.15)); cartazF.position.set(1.5, 1.98, FZ + 0.12); scene.add(cartazF);
  const cal = calendarioAno(); cal.desenhar(1956); const calM = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.39), papel(cal.t, 0.12)); calM.position.set(0.62, 1.78, FZ + 0.1); scene.add(calM);
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 1.72), new THREE.MeshPhysicalMaterial({ color: '#dfefff', roughness: 0.04, transparent: true, opacity: 0.1, depthWrite: false })); vidro.position.set(1.17, 1.36, FZ + 0.6);
  const placaTab = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.5), new THREE.MeshBasicMaterial({ map: letreiro('TABACARIA'), color: new THREE.Color(1.8, 1.8, 1.8) })); placaTab.position.set(0.7, 2.68, FZ + 0.1); scene.add(placaTab);
  const lojaLuz = new THREE.PointLight('#ffc27a', 1.2, 3, 1.4); lojaLuz.position.set(1.17, 2.0, FZ + 0.35); scene.add(lojaLuz);
  for (const x of [0.6, 1.7]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), emissor('#ffe2b0', 4)); b.position.set(x, 2.12, FZ + 0.3); scene.add(b); }

  /* ---- café (x 3.3 a 7.6): porta, janela, toldo listrado, letreiro, esplanada com duas mesas ---- */
  caixa(0.95, 2.2, 0.08, T.material(T.madeira(37, [70, 40, 24])), 6.7, 1.1, FZ + 0.04);
  const vidCafe = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc874').multiplyScalar(1.1) })); vidCafe.position.set(4.6, 1.35, FZ + 0.02); scene.add(vidCafe);
  for (const x of [3.4, 4.6, 5.8]) caixa(0.08, 1.6, 0.1, new THREE.MeshStandardMaterial({ color: '#3a2418' }), x, 1.35, FZ + 0.06);
  caixa(2.5, 0.08, 0.1, new THREE.MeshStandardMaterial({ color: '#3a2418' }), 4.6, 2.12, FZ + 0.06); caixa(2.5, 0.08, 0.1, new THREE.MeshStandardMaterial({ color: '#3a2418' }), 4.6, 0.58, FZ + 0.06);
  const placaCafe = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.42), new THREE.MeshBasicMaterial({ map: letreiro('CAFÉ', { cor: '#ffe9c0', fundo: '#2a1410' }), color: new THREE.Color(1.8, 1.8, 1.8) })); placaCafe.position.set(5.4, 2.62, FZ + 0.1); scene.add(placaCafe);
  const tol = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.3), new THREE.MeshStandardMaterial({ map: toldo(), roughness: 0.8, side: THREE.DoubleSide })); tol.position.set(5.4, 2.85, FZ + 0.6); tol.rotation.x = -0.95; tol.castShadow = true; scene.add(tol);
  const cafeLuz = new THREE.PointLight('#ffc27a', 6, 6, 1.4); cafeLuz.position.set(5.0, 2.2, -4.6); scene.add(cafeLuz);
  const bulboCafe = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), emissor('#ffe2b0', 9)); bulboCafe.position.set(5.0, 2.45, -4.9); scene.add(bulboCafe);
  const mesas = [], madM = T.material(T.madeira(39, [96, 56, 30])), ferro = new THREE.MeshStandardMaterial({ color: '#1a1a1e', metalness: 0.7, roughness: 0.4 });
  const branco = new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.3 });
  for (const [x, z] of [[4.15, -3.85], [5.75, -3.85]]) {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const tampo = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 32), new THREE.MeshStandardMaterial({ color: '#e8e2d4', roughness: 0.25 })); tampo.position.y = 0.74; tampo.castShadow = tampo.receiveShadow = true; g.add(tampo);
    const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 10), ferro); pe.position.y = 0.37; g.add(pe);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.03, 20), ferro); base.position.y = 0.015; g.add(base);
    /* xícara com pires */
    const pires = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.01, 20), branco); pires.position.set(0.12, 0.76, 0.1); g.add(pires);
    const xic = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.06, 20), branco); xic.position.set(0.12, 0.795, 0.1); xic.castShadow = true; g.add(xic);
    mesas.push(g);
  }
  /* cadeiras de café (atrás das mesas e ao lado) */
  const cadeira = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const cx = caixaEm(g); cx(0.4, 0.04, 0.4, madM, 0, 0.45, 0);
    for (const [a, b] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) cx(0.03, 0.45, 0.03, ferro, a, 0.225, b); cx(0.4, 0.4, 0.03, madM, 0, 0.75, -0.19); return g; };
  cadeira(4.15, -4.35, 0); cadeira(3.62, -3.95, 1.2); cadeira(5.75, -4.35, 0);
  /* jornal dobrado na mesa A (P18) */
  const jornalMesa = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.33), papel((() => { const cv = tela(260, 330); jornal2D(cv.getContext('2d'), 130, 165); return texDe(cv); })(), 0.2));
  jornalMesa.rotation.x = -Math.PI / 2; jornalMesa.rotation.z = 0.3; jornalMesa.position.set(4.02, 0.758, -3.82); scene.add(jornalMesa);

  /* postes de ferro com lanterna acesa (halo) */
  const postes = [];
  for (const x of [-3.4, 2.75, 8.0]) {
    caixa(0.1, 3.4, 0.1, ferro, x, 1.7, -3.9); caixa(0.18, 0.3, 0.18, ferro, x, 0.15, -3.9);
    const lant = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.36, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe2a8').multiplyScalar(5) })); lant.position.set(x, 3.6, -3.9); scene.add(lant);
    caixa(0.36, 0.06, 0.36, ferro, x, 3.82, -3.9);
    const p = new THREE.PointLight('#ffcf98', 9, 9, 1.5); p.position.set(x, 3.45, -3.7); scene.add(p); postes.push(p);
  }
  /* luz: sol baixo de fim de tarde (sombra longa), céu, enchimento quente do lado da câmera */
  const sol = new THREE.DirectionalLight('#ffc890', 2.2); sol.position.set(14, 9, 10); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03;
  Object.assign(sol.shadow.camera, { left: -10, right: 10, top: 8, bottom: -4, far: 50 }); sol.target.position.set(2, 0, -4.5); scene.add(sol, sol.target);
  const hemi = new THREE.HemisphereLight('#a8c0e8', '#6a4a3a', 1.3); scene.add(hemi);
  const enche = new THREE.PointLight('#ffe0c0', 5, 9, 1.2); enche.position.set(1.5, 2.4, -1.2); scene.add(enche);

  /* gente (recortes) */
  const pe = (o, h = 1.72, res = 1.6) => { const p = { o: { ...o } }; p.r = recorte(p.o, { altura: h, res }); p.h = h; scene.add(p.r.mesh); return p; };
  const senta = (o, h = 1.7) => { const p = { o: { ...o, sentado: true } }; p.r = recorte(p.o, { altura: h, corte: 0.66, res: 1.8, largura: 900 }); p.h = h; p.sentado = true; scene.add(p.r.mesh); return p; };
  const voce = pe(E.VOCE), voceVelho = pe({ ...E.VOCE, velho: true, corCabelo: '#9a958c', corBigode: '#9a958c' });
  const fiscal = pe(E.FISCAL, 1.76), vizinho = pe(E.VIZINHO, 1.66);
  const voceSent = senta(E.VOCE), esposaSent = senta(E.ESPOSA, 1.62), bufo = senta(E.BUFO, 1.72), agente = pe(E.AGENTES[0], 1.8);
  /* passantes ao fundo (sempre os mesmos, parados em conversa) */
  const passantes = [[-5.6, -5.3, 0.3, 711], [-5.0, -5.4, -0.4, 712], [9.2, -5.2, 0.2, 713]].map(([x, z, ry, s]) => { const p = pe(figurante(s), 1.66, 0.9); p.r.mesh.position.set(x, 0, z); p.r.mesh.rotation.y = ry; return p; });
  /* objetos 3D na mão: licença (P4, P30), talão (P6), chamas (isqueiro, fósforo, cigarros) */
  const lic = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.1), papel(licenca(), 0.06)); scene.add(lic);
  const licVelha = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.1), papel(licenca({ velha: true }), 0.06)); scene.add(licVelha);
  const tal = talaoMulta(); const talM = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.2), papel(tal.t, 0.06)); scene.add(talM);
  const fogo = chama(scene, { k: 1.2 }), fogoFosf = chama(scene, { k: 1.0 }), brasa = new THREE.Mesh(new THREE.SphereGeometry(0.005, 8, 6), emissor('#ff6a1a', 4)); scene.add(brasa);
  C = { scene, voce, voceVelho, fiscal, vizinho, voceSent, esposaSent, bufo, agente, passantes, lic, licVelha, tal, talM, fogo, fogoFosf, brasa, cal, calM, janelas, postes, sol,
    visual: { exposicao: 1.05, bloom: { forca: 0.6, raio: 0.5, limiar: 1.1 }, vinheta: 0.45 } };
  return C;
}

/* posições fixas por momento */
const POS = {
  voce: [-0.9, 0, -4.6, 0], fiscalPoste: [-3.0, 0, -4.4, 0.25], fiscal: [-1.62, 0, -4.55, 0.45], vizinho: [0.35, 0, -5.25, -0.25],
  voceSent: [4.15, 0.5, -4.33, 0], esposaSent: [3.66, 0.5, -3.98, 0.95], bufo: [5.75, 0.5, -4.33, 0], agentePorta: [6.75, 0, -5.45, -0.2], agenteMesa: [6.3, 0, -4.05, -0.55],
};
const por = (p, k) => { const [x, y, z, ry] = POS[k]; p.r.mesh.position.set(x, y, z); p.r.mesh.rotation.set(0, ry, 0); p.r.mesh.visible = true; };
function arrumar(C, m, fiscalPerto) {
  for (const k of ['voce', 'voceVelho', 'fiscal', 'vizinho', 'voceSent', 'esposaSent', 'bufo', 'agente']) C[k].r.mesh.visible = false;
  for (const o of [C.lic, C.licVelha, C.talM, C.fogo.g, C.fogoFosf.g, C.brasa]) o.visible = false;
  if (m === 'isqueiro') { por(C.voce, 'voce'); por(C.fiscal, fiscalPerto ? 'fiscal' : 'fiscalPoste'); por(C.vizinho, 'vizinho'); }
  if (m === 'cafe') { por(C.voceSent, 'voceSent'); por(C.esposaSent, 'esposaSent'); por(C.bufo, 'bufo'); por(C.agente, 'agentePorta'); }
  if (m === '1970') { por(C.voceVelho, 'voce'); por(C.vizinho, 'vizinho'); }
  if (C._ano !== (m === '1970')) { C._ano = m === '1970'; C.cal.desenhar(C._ano ? 1970 : 1956, C._ano); }
}
function rede(p, a, t, f = 0) { const q = Math.floor(t * 15); if (p._q === q) return; p._q = q; p.r.redesenhar({ piscar: piscar(t, f), ...a }); }
const SOLTO = [0.12, 0.05, 0.12, 0.05];
const MAOS_MESA = [...bracoAte(-1, 196, 500), ...bracoAte(1, 304, 500)];
/* poe um objeto 3D no ponto (fx, fy) da figura, de frente para a câmera da figura */
const naMao = (obj, p, fx, fy, frente = 0.06, inc = 0) => { obj.position.copy(pontoFigura(p.r.mesh, p.h, fx, fy, frente)); obj.rotation.set(inc, p.r.mesh.rotation.y, 0); obj.visible = true; };

/* fundo comum: passantes e o vizinho fumando na porta (quando não é o plano dele) */
function fundo(C, t) { C.passantes.forEach((p, i) => rede(p, { braco: SOLTO, olhar: i ? -0.7 : 0.7, boca: 0.3 * Math.abs(Math.sin(t * 5 + i)) * (i === 0 ? 1 : 0) }, t, i)); }
function vizinhoFuma(C, t, aceso = true) { rede(C.vizinho, { braco: SOLTO, olhar: -0.6, depois: (c) => cigarroBoca(c, C.vizinho.o, aceso) }, t, 1.1);
  if (aceso) { C.brasa.visible = true; C.brasa.position.copy(pontoFigura(C.vizinho.r.mesh, C.vizinho.h, 340, 267, 0.03)); } }

const ESTADOS = {
  /* P3: você tira o isqueiro do bolso e olha para ele */
  tira(C, t, tl, D) { const u = suave(tl / (D * 0.6)), hx = lerp(372, 318, u), hy = lerp(600, 430, u);
    rede(C.voce, { braco: [...SOLTO.slice(0, 2), ...bracoAte(1, hx, hy)], frente: u > 0.3, olhar: 0.4 * u, depois: (c) => isqueiro2D(c, hx, hy - 6) }, t);
    rede(C.fiscal, { braco: [0.12, 0.05, ...bracoAte(1, 330, 470)], olhar: 0.6, depois: (c) => caderno2D(c, 330, 470) }, t, 0.5); vizinhoFuma(C, t, false); },
  /* P4: a licença na sua mão, de perto */
  licenca(C, t, tl) { rede(C.voce, { braco: [...bracoAte(-1, 200, 470), ...bracoAte(1, 318, 430)], frente: true, olhar: 0, depois: (c) => isqueiro2D(c, 318, 424) }, t);
    naMao(C.lic, C.voce, 228, 455, 0.1, -0.35); C.lic.position.y += 0.02 * Math.sin(tl * 2); vizinhoFuma(C, t, false); },
  /* P5: cigarro na boca e o isqueiro sobe; a chama acende (halo) */
  acende(C, t, tl, D) { const u = suave(tl / 0.6), hx = lerp(318, 352, u), hy = lerp(430, 338, u), aceso = tl > 0.75;
    rede(C.voce, { braco: [...SOLTO.slice(0, 2), ...bracoAte(1, hx, hy)], frente: true, olhar: 0.3, depois: (c) => { cigarroBoca(c, C.voce.o, tl > 1.1); isqueiro2D(c, hx, hy, true); } }, t);
    if (aceso) { C.fogo.g.visible = true; C.fogo.g.position.copy(pontoFigura(C.voce.r.mesh, C.voce.h, hx + 6, hy - 64, 0.04)); C.fogo.tremer(t); }
    if (tl > 1.1) { C.brasa.visible = true; C.brasa.position.copy(pontoFigura(C.voce.r.mesh, C.voce.h, 340, 267, 0.03)); }
    rede(C.fiscal, { braco: [0.12, 0.05, ...bracoAte(1, 330, 470)], olhar: tl > 1.0 ? 1 : 0.4, depois: (c) => caderno2D(c, 330, 470) }, t, 0.5); vizinhoFuma(C, t, false); },
  /* P6: o fiscal ao seu lado escreve a multa de 250$00 */
  multa(C, t, tl, D) { const u = Math.min(1, Math.max(0, (tl - 0.25) / (D * 0.7))); if (C.tal._u !== Math.round(u * 40)) { C.tal._u = Math.round(u * 40); C.tal.desenhar(u); }
    const px = lerp(200, 300, u) + 8 * Math.sin(tl * 22), py = 470 + 6 * Math.cos(tl * 17);
    rede(C.fiscal, { braco: [...bracoAte(-1, 205, 520), ...bracoAte(1, px, py)], frente: true, olhar: 0, boca: 0, depois: (c) => caneta2D(c, px, py, 0.5) }, t, 0.5);
    naMao(C.talM, C.fiscal, 250, 470, 0.1, -0.15);
    C.voce.o.humor = 'preocupada'; rede(C.voce, { braco: [...SOLTO.slice(0, 2), ...bracoAte(1, 352, 338)], frente: true, olhar: -1, depois: (c) => { cigarroBoca(c, C.voce.o, true); isqueiro2D(c, 352, 338); } }, t);
    C.brasa.visible = true; C.brasa.position.copy(pontoFigura(C.voce.r.mesh, C.voce.h, 340, 267, 0.03)); vizinhoFuma(C, t, false); },
  /* P7: o fiscal tira o isqueiro da sua mão e guarda no bolso */
  leva(C, t, tl, D) { const a = suave(tl / 0.5), b = suave((tl - 0.75) / 0.6), pegou = tl > 0.6;
    const fx = pegou ? lerp(470, 330, b) : lerp(330, 470, a), fy = pegou ? lerp(430, 590, b) : lerp(520, 430, a);
    rede(C.fiscal, { braco: [0.12, 0.05, ...bracoAte(1, fx, fy)], frente: !pegou || b < 0.9, olhar: 0.8, depois: (c) => { if (pegou && b < 0.95) isqueiro2D(c, fx, fy); } }, t, 0.5);
    const vx = lerp(352, 300, a), vy = lerp(338, 430, a);
    C.voce.o.humor = 'preocupada'; rede(C.voce, { braco: [...bracoAte(-1, pegou ? 150 : lerp(150, 60, a), pegou ? 560 : lerp(560, 440, a)), ...SOLTO.slice(2)], frente: true, olhar: -1, depois: (c) => { cigarroBoca(c, C.voce.o, true); if (!pegou) isqueiro2D(c, lerp(150, 60, a), lerp(560, 440, a)); } }, t);
    C.brasa.visible = true; C.brasa.position.copy(pontoFigura(C.voce.r.mesh, C.voce.h, 340, 267, 0.03)); vizinhoFuma(C, t, false); },
  /* P8: a vitrine de fósforos (só a loja; o vizinho na porta à esquerda) */
  vitrine(C, t) { vizinhoFuma(C, t, false); },
  /* P9: o vizinho risca o fósforo na caixa, acende o cigarro e sorri */
  fosforo(C, t, tl, D) { const a = suave(tl / 0.35), b = suave((tl - 0.6) / 0.55), aceso = tl > 0.42;
    const hx = b > 0 ? lerp(300, 366, b) : lerp(200, 300, a), hy = b > 0 ? lerp(410, 334, b) : lerp(440, 410, a);
    C.vizinho.o.humor = tl > 1.4 ? 'alegre' : 'neutra';
    rede(C.vizinho, { braco: [...bracoAte(-1, 182, 450), ...bracoAte(1, hx, hy)], frente: true, olhar: 0, piscar: tl > 1.4 ? 0.5 : 0, depois: (c) => { cigarroBoca(c, C.vizinho.o, tl > 1.3);
      c.save(); c.fillStyle = '#c8202a'; c.fillRect(158, 430, 50, 34); c.fillStyle = '#f2c230'; c.fillRect(164, 436, 38, 22); c.restore(); fosforo2D(c, hx, hy, b > 0 ? -0.4 : -1.2); } }, t, 1.1);
    if (aceso && tl < 1.6) { const ang = b > 0 ? -0.4 : -1.2; C.fogoFosf.g.visible = true; C.fogoFosf.g.position.copy(pontoFigura(C.vizinho.r.mesh, C.vizinho.h, hx + 72 * Math.sin(ang), hy - 72 * Math.cos(ang) - 10, 0.04)); C.fogoFosf.tremer(t); }
    if (tl > 1.3) { C.brasa.visible = true; C.brasa.position.copy(pontoFigura(C.vizinho.r.mesh, C.vizinho.h, 340, 267, 0.03)); }
    rede(C.voce, { braco: SOLTO, olhar: 1, depois: (c) => cigarroBoca(c, C.voce.o, false) }, t); },
  /* P10: a piada: o vizinho acena com o cigarro aceso; você com o cigarro apagado; o fiscal guarda o seu isqueiro */
  acena(C, t, tl) { C.vizinho.o.humor = 'alegre'; const w = Math.sin(tl * 9) * 30;
    rede(C.vizinho, { braco: [0.12, 0.05, ...bracoAte(1, 430 + w, 170)], olhar: -1, depois: (c) => cigarroBoca(c, C.vizinho.o, true) }, t, 1.1);
    C.brasa.visible = true; C.brasa.position.copy(pontoFigura(C.vizinho.r.mesh, C.vizinho.h, 340, 267, 0.03));
    C.voce.o.humor = 'preocupada'; rede(C.voce, { braco: SOLTO, olhar: 1, depois: (c) => cigarroBoca(c, C.voce.o, false) }, t);
    rede(C.fiscal, { braco: [0.12, 0.05, ...bracoAte(1, 330, 560)], olhar: 0.3, depois: (c) => caderno2D(c, 200, 520) }, t, 0.5); },

  /* café: você e sua esposa conversam; o bufo "lê" o jornal com os olhos em você; o agente encostado na porta */
  cafe(C, t, tl, D, extra = {}) {
    C.voceSent.o.humor = extra.bravo ? 'brava' : 'neutra';
    const bocaV = extra.bravo ? 0.3 + 0.6 * Math.abs(Math.sin(t * 11)) : 0.25 * Math.abs(Math.sin(t * 7)) * (Math.sin(t * 1.3) > 0 ? 1 : 0);
    rede(C.voceSent, { braco: extra.bravo ? [...bracoAte(-1, 196, 500), ...bracoAte(1, lerp(330, 380, Math.abs(Math.sin(tl * 4))), 470)] : MAOS_MESA, frente: true, olhar: extra.bravo ? 0.2 : -0.9, boca: bocaV }, t);
    C.esposaSent.o.humor = extra.bravo ? 'preocupada' : 'alegre';
    rede(C.esposaSent, { braco: extra.bravo ? [...bracoAte(-1, 196, 500), ...bracoAte(1, 470, 470)] : MAOS_MESA, frente: true, olhar: 0.9, boca: extra.bravo ? 0 : 0.2 * Math.abs(Math.sin(t * 6 + 1)) * (Math.sin(t * 1.3) < 0 ? 1 : 0) }, t, 0.7);
    const anota = extra.anota, envelope = extra.envelope;
    rede(C.bufo, { braco: anota ? [...bracoAte(-1, 150, 380), ...bracoAte(1, lerp(320, 360, (tl * 3) % 1), 500)] : [...bracoAte(-1, 132, 380), ...bracoAte(1, envelope ? lerp(368, 420, envelope) : 368, envelope ? lerp(380, 470, envelope) : 380)], frente: true, olhar: -1, boca: 0,
      depois: (c) => { jornal2D(c, anota ? 220 : 250, 395, 260, 320); if (anota) { caderno2D(c, 340, 505); caneta2D(c, lerp(320, 360, (tl * 3) % 1), 490, 0.6); } if (envelope > 0.5) envelope2D(c, 420, 470); } }, t, 1.7);
    if (extra.agenteMesa) { C.agente.r.mesh.position.set(...POS.agenteMesa.slice(0, 3)); C.agente.r.mesh.rotation.y = POS.agenteMesa[3]; }
    const ea = extra.agenteMesa ? extra.envelope || 0 : 0;
    rede(C.agente, { braco: extra.agenteMesa ? [...bracoAte(-1, lerp(190, 90, ea), lerp(480, 560, ea)), 0.12, 0.05] : [0.12, 0.05, ...bracoAte(1, 320, 520)], frente: !!extra.agenteMesa, olhar: extra.agenteMesa ? -1 : -0.6,
      depois: (c) => { if (extra.agenteMesa && ea <= 0.5) envelope2D(c, lerp(190, 90, ea), lerp(480, 560, ea)); } }, t, 2.3);
  },
  /* 1970: você mais velho com a licença velha; depois acende o cigarro e ninguém multa */
  velha(C, t, tl) { rede(C.voceVelho, { braco: [...bracoAte(-1, 200, 470), ...bracoAte(1, 300, 470)], frente: true, olhar: 0, depois: (c) => {} }, t);
    naMao(C.licVelha, C.voceVelho, 250, 455, 0.1, -0.35); vizinhoFuma(C, t, true); },
  livre(C, t, tl) { const u = suave(tl / 0.5), hx = lerp(330, 352, u), hy = lerp(470, 338, u), aceso = tl > 0.6; C.voceVelho.o.humor = tl > 1.2 ? 'alegre' : 'neutra';
    rede(C.voceVelho, { braco: [...SOLTO.slice(0, 2), ...bracoAte(1, hx, hy)], frente: true, olhar: 0.2, depois: (c) => { cigarroBoca(c, C.voceVelho.o, tl > 0.9); isqueiro2D(c, hx, hy, true); } }, t);
    if (aceso) { C.fogo.g.visible = true; C.fogo.g.position.copy(pontoFigura(C.voceVelho.r.mesh, C.voceVelho.h, hx + 6, hy - 64, 0.04)); C.fogo.tremer(t); }
    C.vizinho.o.humor = 'alegre'; vizinhoFuma(C, t, true); },
};
const rua = () => montar();
const P = (n, m, est, cam, op = {}) => plano(n, rua, cam, (C, t, tl) => { arrumar(C, m, op.perto); fundo(C, t); ESTADOS[est](C, t, tl, op.D || 2, typeof op.extra === 'function' ? op.extra(tl) : (op.extra || {})); }, op);
export const planos = [
  P(3, 'isqueiro', 'tira', { pos: [-0.35, 1.5, -2.2], alvo: [-0.75, 1.25, -4.6], mm: 30 }, { D: 1.95 }),
  P(4, 'isqueiro', 'licenca', { pos: [-0.9, 1.2, -4.08], alvo: [-0.92, 0.95, -4.5], mm: 35 }),
  P(5, 'isqueiro', 'acende', { pos: [-0.7, 1.55, -3.25], alvo: [-0.82, 1.45, -4.6], mm: 32 }),
  P(6, 'isqueiro', 'multa', { pos: [-1.0, 1.4, -2.85], alvo: [-1.3, 1.15, -4.55], mm: 28 }, { D: 2.4, perto: true }),
  P(7, 'isqueiro', 'leva', { pos: [-1.2, 1.35, -2.75], alvo: [-1.25, 1.2, -4.6], mm: 30 }, { D: 1.75, perto: true }),
  P(8, 'isqueiro', 'vitrine', { pos: [0.95, 1.45, -3.55], alvo: [1.17, 1.3, -5.6], mm: 28 }, { perto: true }),
  P(9, 'isqueiro', 'fosforo', { pos: [0.05, 1.5, -3.75], alvo: [0.3, 1.35, -5.25], mm: 32 }, { D: 2.25, perto: true }),
  P(10, 'isqueiro', 'acena', { pos: [-0.55, 1.45, -1.75], alvo: [-0.6, 1.25, -4.8], mm: 28 }, { perto: true }),
  P(15, 'cafe', 'cafe', { pos: [4.75, 1.55, -0.9], alvo: [4.95, 1.0, -4.2], mm: 26 }),
  P(16, 'cafe', 'cafe', { pos: [5.62, 1.34, -3.2], alvo: [5.73, 1.3, -4.33], mm: 35 }),
  P(17, 'cafe', 'cafe', { pos: [5.95, 1.3, -2.35], alvo: [6.05, 1.1, -4.2], mm: 30 }, { D: 2.1, extra: (tl) => ({ agenteMesa: true, envelope: suave((tl - 0.4) / 1.0) }) }),
  P(18, 'cafe', 'cafe', { pos: [4.45, 1.3, -2.45], alvo: [4.65, 1.15, -4.2], mm: 30 }, { extra: { bravo: true } }),
  P(19, 'cafe', 'cafe', { pos: [5.66, 1.12, -3.3], alvo: [5.78, 1.08, -4.33], mm: 35 }, { extra: { anota: true } }),
  P(30, '1970', 'velha', { pos: [-0.88, 1.22, -3.85], alvo: [-0.9, 1.12, -4.6], mm: 32 }),
  P(31, '1970', 'livre', { pos: [-0.05, 1.5, -2.2], alvo: [0.0, 1.35, -5.2], mm: 28 }, { D: 2.3 }),
];
