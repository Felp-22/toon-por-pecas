/* Peças do caso entrevista-dinheiro (papel Elementos): os dois personagens, a sala e os objetos da mesa.
   Medidas em metros. Mundo: mesa no centro (x de -0,45 a 0,45; z de -0,65 a 0,45; tampo em y = 0,74);
   recrutador (gato) em x = -0,85 olhando para +x; candidata (coelha) em x = +0,85 olhando para -x.
   Paredes: fundo z = -1,7 (estante, quadro de cortiça com mapa, calendário); esquerda x = -2,4 (janela com persiana,
   cortina, aquecedor, prateleira de madeira); direita x = +2,4 (porta, cadeiras de espera, caixa de luz, cortiça, mapa).
   Nada aqui lê arquivo de fora do repositório: texturas são desenhadas em canvas. */
import { THREE, T, box, cyl, sph, capsule, cone, grp, plane, ctex, rnd, setSeed, speckle, lerp, clamp, OUTLINE } from '../../nucleo/core.js';
import { PALETA as P } from './estilo.js';

/* ---------------- contorno grosso só dos personagens ---------------- */
const CONTORNO_PERSONAGEM = { value: 0.0042 };
const OUT_P = OUTLINE.clone(); OUT_P.uniforms = { uW: CONTORNO_PERSONAGEM, uC: { value: new THREE.Color(P.linha) } };
function contornoP(m) { const o = new THREE.Mesh(m.geometry, OUT_P); o.name = 'outline'; m.add(o); return m; }
function malha(geo, cor, o = {}) {
  const m = new THREE.Mesh(geo, cor.isMaterial ? cor : T(cor)); m.castShadow = true; m.receiveShadow = false; /* sem sombra no próprio rosto */
  if (o.out !== false) contornoP(m); if (o.pos) m.position.set(...o.pos); if (o.rot) m.rotation.set(...o.rot);
  if (o.scl) m.scale.set(...o.scl); if (o.parent) o.parent.add(m); return m;
}
export function larguraContornoPersonagem(v) { CONTORNO_PERSONAGEM.value = v; }

/* ---------------- rosto desenhado em canvas (ângulos em graus: az = para o lado, el = para cima) ---------------- */
const RO = { az: 55, elTopo: 62, elBase: -38, px: 10 }; /* 10 pixels por grau nos dois eixos */
const RW = RO.az * 2 * RO.px, RH = (RO.elTopo - RO.elBase) * RO.px;
const X = az => (az + RO.az) * RO.px, Y = el => (RO.elTopo - el) * RO.px;

function desenharRosto(x, e, tipo) {
  x.clearRect(0, 0, RW, RH); x.lineCap = 'round'; x.lineJoin = 'round';
  const coelha = tipo === 'coelha';
  const ex = coelha ? 20 : 21, ey = coelha ? -4 : -3, ew = coelha ? 4.9 : 5.4, eh = coelha ? 6.6 : 6.9;
  const olhar = e.olhar || [0, 0];
  /* rubor: oval rosa com riscos inclinados */
  for (const s of [-1, 1]) {
    const cx = X(s * (ex + 12)), cy = Y(ey - 10.5);
    x.fillStyle = P.rubor; x.globalAlpha = 0.85; x.beginPath(); x.ellipse(cx, cy, 58, 30, 0, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1;
    x.strokeStyle = P.ruborRisco; x.lineWidth = 6;
    for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(cx + k * 20 - 7, cy + 13); x.lineTo(cx + k * 20 + 7, cy - 13); x.stroke(); }
  }
  /* olhos */
  for (const s of [-1, 1]) {
    const cx = X(s * ex + olhar[0]), cy = Y(ey + olhar[1]); const lado = s < 0 ? 'E' : 'D';
    let modo = e.olhos || 'abertos'; if (modo === 'pisca' + lado) modo = 'fechados'; else if (modo.startsWith('pisca')) modo = 'abertos';
    const fech = clamp(e.piscar || 0);
    x.strokeStyle = P.olho; x.fillStyle = P.olho; x.lineWidth = 9;
    if (modo === 'fechados' || fech > 0.85) { x.beginPath(); x.moveTo(cx - ew * 9, cy + 6); x.quadraticCurveTo(cx, cy + 26, cx + ew * 9, cy + 6); x.stroke(); }
    else if (modo === 'felizes') { x.beginPath(); x.moveTo(cx - ew * 9, cy + 18); x.quadraticCurveTo(cx, cy - 26, cx + ew * 9, cy + 18); x.stroke(); }
    else {
      const ry = eh * 10 * (1 - fech) * (modo === 'semi' ? 0.62 : 1), rx = ew * 10;
      x.beginPath(); x.ellipse(cx, cy + (modo === 'semi' ? eh * 3.5 : 0), rx, Math.max(4, ry), 0, 0, Math.PI * 2); x.fill();
      if (ry > 20) {
        x.fillStyle = P.brilho; x.beginPath(); x.ellipse(cx - rx * 0.28, cy - ry * 0.32, rx * 0.36, ry * 0.3, 0, 0, Math.PI * 2); x.fill();
        x.beginPath(); x.arc(cx + rx * 0.34, cy + ry * 0.4, rx * 0.15, 0, Math.PI * 2); x.fill();
      }
      if (modo === 'semi') { x.strokeStyle = P.olho; x.lineWidth = 8; x.beginPath(); x.moveTo(cx - rx * 1.25, cy - 2); x.lineTo(cx + rx * 1.25, cy - 2); x.stroke(); }
    }
    /* sobrancelha: risquinho ondulado de preocupação (0 = nenhuma) */
    const pr = e.preocupado || 0;
    if (pr > 0.05) {
      x.strokeStyle = P.olho; x.lineWidth = 7; x.globalAlpha = clamp(pr * 1.5);
      const by = Y(ey + 13 + 2 * (1 - pr)), bx = X(s * (ex + 1));
      x.beginPath(); x.moveTo(bx - s * 50, by - 6 * pr); x.bezierCurveTo(bx - s * 25, by - 34 * pr, bx + s * 2, by + 10, bx + s * 42, by - 22 * pr); x.stroke(); x.globalAlpha = 1;
    }
    if (coelha && !e.preocupado && (e.olhos || 'abertos') === 'abertos') { /* a coelha tem um traço curto acima de um olho, como na referência */
      if (s > 0) { x.strokeStyle = P.olho; x.lineWidth = 6; x.beginPath(); x.arc(X(ex + 1), Y(ey + 15), 38, Math.PI * 1.15, Math.PI * 1.55); x.stroke(); }
    }
  }
  /* boca */
  const ab = clamp(e.boca || 0); const mx = X(0), my = Y(coelha ? -13 : -12.5);
  x.strokeStyle = P.olho; x.lineWidth = 8;
  if (ab < 0.08) {
    if (e.tipoBoca === 'triste') { x.beginPath(); x.moveTo(mx - 34, my + 12); x.quadraticCurveTo(mx, my - 14, mx + 34, my + 12); x.stroke(); }
    else { /* ω */ x.beginPath(); x.moveTo(mx - 40, my - 8); x.quadraticCurveTo(mx - 20, my + 26, mx, my - 2); x.quadraticCurveTo(mx + 20, my + 26, mx + 40, my - 8); x.stroke(); }
  } else {
    const w = 30 + 16 * ab, h = 14 + 58 * ab; const feliz = e.tipoBoca !== 'triste';
    x.fillStyle = P.boca; x.beginPath();
    if (feliz) { x.moveTo(mx - w, my - 6); x.quadraticCurveTo(mx, my - 14, mx + w, my - 6); x.quadraticCurveTo(mx + w * 0.9, my + h, mx, my + h); x.quadraticCurveTo(mx - w * 0.9, my + h, mx - w, my - 6); }
    else { x.ellipse(mx, my + h * 0.45, w * 0.8, h * 0.5, 0, 0, Math.PI * 2); }
    x.fill(); x.stroke();
    x.save(); x.clip(); x.fillStyle = P.lingua; x.beginPath(); x.ellipse(mx, my + h * 0.95, w * 0.7, h * 0.42, 0, 0, Math.PI * 2); x.fill(); x.restore();
    /* traço de gato em cima da boca aberta */
    if (tipo === 'gato') { x.beginPath(); x.moveTo(mx - 30, my - 16); x.quadraticCurveTo(mx - 15, my + 2, mx, my - 12); x.quadraticCurveTo(mx + 15, my + 2, mx + 30, my - 16); x.stroke(); }
  }
}

/* textura da cabeça do gato: boné azul com a divisão no meio da testa (equirretangular 2048 x 1024, frente no u = 0,25) */
function texturaGato() {
  return ctex(2048, 1024, (x, w, h) => {
    x.fillStyle = P.gato; x.fillRect(0, 0, w, h);
    const borda = (az) => { /* elevação da borda do azul, em graus, para cada ângulo em volta da cabeça (0 = frente) */
      const a = Math.abs(((az + 540) % 360) - 180); /* 0 frente ... 180 nuca */
      if (a < 13) return 19 + (13 - a) * 2.4;          /* entrada branca no meio da testa */
      if (a < 22) return lerp(17, 23, (a - 13) / 9);   /* bicos descendo dos dois lados */
      if (a < 70) return lerp(23, 2, (a - 22) / 48);  /* desce até a altura das orelhas */
      return lerp(2, -18, clamp((a - 70) / 60));      /* nuca azul */
    };
    x.fillStyle = P.gatoAzul; x.beginPath(); x.moveTo(0, 0);
    for (let i = 0; i <= 360; i++) { const u = i / 360; const az = (u - 0.25) * 360; x.lineTo(u * w, (90 - borda(az)) / 180 * h); }
    x.lineTo(w, 0); x.closePath(); x.fill();
    x.strokeStyle = '#3f5f86'; x.lineWidth = 5; x.beginPath();
    for (let i = 0; i <= 360; i++) { const u = i / 360; const az = (u - 0.25) * 360; const yy = (90 - borda(az)) / 180 * h; i ? x.lineTo(u * w, yy) : x.moveTo(u * w, yy); }
    x.stroke();
  });
}

/* ---------------- personagem ---------------- */
/* tipo: 'gato' (recrutador) ou 'coelha' (candidata). Raiz no assento, olhando para +z.
   Devolve partes móveis e rosto(e) para trocar expressão (só redesenha quando muda). */
export function personagem(tipo) {
  const coelha = tipo === 'coelha'; const cor = coelha ? P.coelha : P.gato;
  const raiz = grp(); const corpo = grp(raiz, [0, 0, 0]);
  const tronco = malha(new THREE.SphereGeometry(0.2, 40, 28), cor, { parent: corpo, pos: [0, 0.17, 0], scl: [1.05, 0.95, 0.95] });
  const pescoco = grp(corpo, [0, 0.3, 0.0]); const cabeca = grp(pescoco, [0, 0.12, 0.01]);
  const matCab = coelha ? T(cor) : new THREE.MeshToonMaterial({ map: texturaGato(), gradientMap: T('#fff').gradientMap });
  const cranio = malha(new THREE.SphereGeometry(0.22, 56, 40), matCab, { parent: cabeca, scl: [1.14, 0.9, 0.98] });
  /* rosto: casca fina na frente da cabeça com o canvas */
  const can = document.createElement('canvas'); can.width = RW; can.height = RH; const cx = can.getContext('2d');
  const tex = new THREE.CanvasTexture(can); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const g = new THREE.SphereGeometry(0.2215, 64, 48, Math.PI / 2 - RO.az * Math.PI / 180, 2 * RO.az * Math.PI / 180, (90 - RO.elTopo) * Math.PI / 180, (RO.elTopo - RO.elBase) * Math.PI / 180);
  const matRosto = new THREE.MeshToonMaterial({ map: tex, transparent: true, depthWrite: false, gradientMap: T('#fff').gradientMap, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const rostoM = new THREE.Mesh(g, matRosto); rostoM.scale.copy(cranio.scale); rostoM.renderOrder = 2; cabeca.add(rostoM);
  /* orelhas */
  const orelhas = [];
  for (const s of [-1, 1]) {
    if (coelha) {
      const base = grp(cabeca, [s * 0.075, 0.15, -0.01], [0, 0, -s * 0.08]); const piv = grp(base);
      malha(new THREE.CapsuleGeometry(0.048, 0.3, 10, 20), cor, { parent: piv, pos: [0, 0.2, 0], scl: [1, 1, 0.62] });
      malha(new THREE.CapsuleGeometry(0.027, 0.24, 8, 16), P.orelhaDentro, { parent: piv, pos: [0, 0.205, 0.022], scl: [1, 1, 0.35], out: false });
      orelhas.push(piv);
    } else {
      const base = grp(cabeca, [s * 0.15, 0.135, 0.0], [0, 0, -s * 0.55]); const piv = grp(base);
      malha(new THREE.ConeGeometry(0.075, 0.12, 24), P.gatoAzul, { parent: piv, pos: [0, 0.045, 0], scl: [1, 1, 0.6] });
      orelhas.push(piv);
    }
  }
  /* braços curtos (pivô no ombro) e pés */
  const bracos = [];
  for (const s of [-1, 1]) {
    const ombro = grp(corpo, [s * 0.16, 0.24, 0.05], [0, 0, s * 0.35]);
    const mao = malha(new THREE.CapsuleGeometry(0.052, 0.07, 8, 16), cor, { parent: ombro, pos: [0, -0.07, 0.02] });
    bracos.push({ ombro, mao, s });
  }
  for (const s of [-1, 1]) malha(new THREE.SphereGeometry(0.065, 24, 16), cor, { parent: corpo, pos: [s * 0.09, 0.02, 0.15], scl: [1, 0.7, 1.25] });
  let chave = '';
  function rosto(e) {
    const q = { ...e, boca: Math.round((e.boca || 0) * 6) / 6, piscar: Math.round((e.piscar || 0) * 4) / 4, preocupado: Math.round((e.preocupado || 0) * 4) / 4 };
    const k = JSON.stringify(q); if (k === chave) return; chave = k; desenharRosto(cx, q, tipo); tex.needsUpdate = true;
  }
  rosto({});
  return { raiz, corpo, tronco, pescoco, cabeca, orelhas, bracos, rosto };
}

/* ---------------- móveis ---------------- */
export function mesa(pai) {
  const g = grp(pai);
  box(0.92, 0.035, 1.12, P.mesaTampo, { parent: g, pos: [0, 0.7225, -0.1], r: 0.008 });
  for (const [x, z] of [[-0.42, -0.62], [0.42, -0.62], [-0.42, 0.42], [0.42, 0.42]]) cyl(0.018, 0.018, 0.7, P.mesaPerna, { parent: g, pos: [x, 0.35, z], seg: 12 });
  box(0.025, 0.42, 1.02, P.mesaFrente, { parent: g, pos: [0.4, 0.48, -0.1], r: 0.004 });      /* painel escuro virado para a candidata */
  box(0.86, 0.42, 0.025, P.mesaFrente, { parent: g, pos: [0, 0.48, -0.6], r: 0.004 });
  box(0.86, 0.1, 0.025, P.mesaFrente, { parent: g, pos: [0, 0.65, 0.4], r: 0.004 });
  return g;
}
export function cadeiraGiratoria(pai, pos, rotY) {
  const g = grp(pai, pos, [0, rotY, 0]);
  box(0.5, 0.08, 0.48, P.cadeiraVerde, { parent: g, pos: [0, 0.46, 0], r: 0.03 });
  box(0.46, 0.5, 0.07, P.cadeiraVerde, { parent: g, pos: [0, 0.8, -0.25], rot: [-0.1, 0, 0], r: 0.03 });
  box(0.05, 0.3, 0.04, P.cadeiraPreta, { parent: g, pos: [0, 0.56, -0.27], r: 0.01 });
  cyl(0.025, 0.025, 0.3, P.cromado, { parent: g, pos: [0, 0.27, 0], seg: 12 });
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2; const perna = grp(g, [0, 0.08, 0], [0, a, 0]);
    box(0.04, 0.03, 0.32, P.cadeiraPreta, { parent: perna, pos: [0, 0, 0.16], r: 0.008 });
    sph(0.03, P.cadeiraPreta, { parent: perna, pos: [0, -0.04, 0.3], seg: 12, seg2: 8 });
  }
  for (const s of [-1, 1]) { box(0.04, 0.03, 0.26, P.cadeiraPreta, { parent: g, pos: [s * 0.26, 0.66, 0.02], r: 0.01 }); box(0.03, 0.18, 0.03, P.cadeiraPreta, { parent: g, pos: [s * 0.26, 0.56, -0.08], r: 0.008 }); }
  return g;
}
export function poltronaMadeira(pai, pos, rotY) {
  const g = grp(pai, pos, [0, rotY, 0]);
  for (const s of [-1, 1]) {
    box(0.05, 0.62, 0.05, P.madeira, { parent: g, pos: [s * 0.27, 0.31, 0.2], r: 0.01 });
    box(0.05, 0.85, 0.05, P.madeira, { parent: g, pos: [s * 0.27, 0.42, -0.24], rot: [-0.12, 0, 0], r: 0.01 });
    box(0.075, 0.035, 0.56, P.madeiraClara, { parent: g, pos: [s * 0.27, 0.64, -0.01], r: 0.012 }); /* braço */
  }
  box(0.52, 0.04, 0.48, P.madeira, { parent: g, pos: [0, 0.38, -0.01], r: 0.008 });
  box(0.5, 0.09, 0.46, P.cadeiraVerde, { parent: g, pos: [0, 0.44, 0], r: 0.035 });
  box(0.48, 0.42, 0.08, P.cadeiraVerde, { parent: g, pos: [0, 0.74, -0.25], rot: [-0.12, 0, 0], r: 0.035 });
  box(0.5, 0.035, 0.035, P.madeira, { parent: g, pos: [0, 0.97, -0.29], r: 0.01 });
  return g;
}
export function cadeiraEspera(pai, pos, rotY) { return poltronaMadeira(pai, pos, rotY); }

/* ---------------- objetos da mesa ---------------- */
function texPlanilha() {
  return ctex(512, 320, (x, w, h) => {
    x.fillStyle = P.tela; x.fillRect(0, 0, w, h); x.fillStyle = P.planilhaVerde; x.fillRect(0, 0, w, 22);
    x.fillStyle = '#dfe6ec'; x.fillRect(0, 22, w, 16);
    x.strokeStyle = P.planilhaLinha; x.lineWidth = 1.5;
    for (let y = 38; y < h; y += 15) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    for (let c = 0; c < w; c += 64) { x.beginPath(); x.moveTo(c, 22); x.lineTo(c, h); x.stroke(); }
    setSeed(11); x.fillStyle = '#6b7684';
    for (let y = 42; y < h - 8; y += 15) for (let c = 4; c < w; c += 64) if (rnd() > 0.25) x.fillRect(c, y, 18 + rnd() * 34, 6);
  });
}
export function monitor(pai, pos, rotY) {
  const g = grp(pai, pos, [0, rotY, 0]);
  box(0.2, 0.012, 0.16, P.monitor, { parent: g, pos: [0, 0.006, 0], r: 0.004 });
  box(0.04, 0.2, 0.03, P.monitor, { parent: g, pos: [0, 0.11, -0.02], r: 0.006 });
  box(0.5, 0.31, 0.03, P.monitor, { parent: g, pos: [0, 0.32, 0], r: 0.008 });
  plane(0.47, 0.28, new THREE.MeshBasicMaterial({ map: texPlanilha() }), { parent: g, pos: [0, 0.32, 0.0155] });
  return g;
}
export function teclado(pai, pos, rotY) {
  const g = grp(pai, pos, [0, rotY, 0]);
  box(0.42, 0.018, 0.14, P.teclado, { parent: g, pos: [0, 0.009, 0], r: 0.005 });
  const teclas = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) teclas.push(box(0.026, 0.008, 0.024, P.tecla, { parent: g, pos: [-0.18 + c * 0.0327, 0.021, -0.045 + r * 0.03], r: 0.002, out: false }));
  box(0.06, 0.02, 0.1, P.teclado, { parent: g, pos: [0.3, 0.01, 0.02], r: 0.01 }); /* mouse */
  return { g, teclas };
}
export function caneca(pai, pos) {
  const g = grp(pai, pos);
  cyl(0.042, 0.04, 0.1, P.caneca, { parent: g, pos: [0, 0.05, 0] }); cyl(0.036, 0.036, 0.004, P.cafe, { parent: g, pos: [0, 0.092, 0], out: false });
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.008, 8, 16, Math.PI), T(P.caneca)); asa.position.set(0.045, 0.05, 0); asa.rotation.z = -Math.PI / 2; g.add(asa);
  return g;
}
function texCurriculo() {
  return ctex(256, 340, (x, w, h) => {
    x.fillStyle = P.papel; x.fillRect(0, 0, w, h); x.fillStyle = '#e8dcbc'; x.fillRect(18, 18, 56, 64); /* foto */
    x.fillStyle = '#c9b58a'; x.beginPath(); x.arc(46, 42, 14, 0, 7); x.fill();
    x.fillStyle = '#3b3f46'; x.fillRect(88, 24, 130, 14); x.fillStyle = '#8b919a';
    for (let y = 50; y < 80; y += 12) x.fillRect(88, y, 110, 6);
    for (let y = 104; y < h - 20; y += 14) x.fillRect(20, y, (y / 14) % 4 === 0 ? 120 : 200, 6);
  });
}
export function papel(pai, pos, rotY, o = {}) {
  const m = plane(0.21, 0.28, new THREE.MeshToonMaterial({ map: o.curriculo ? texCurriculo() : ctex(64, 84, (x, w, h) => { x.fillStyle = P.papel; x.fillRect(0, 0, w, h); x.fillStyle = '#b9bdc4'; for (let y = 10; y < h - 6; y += 6) x.fillRect(6, y, w - 12, 2); }), gradientMap: T('#fff').gradientMap, side: THREE.DoubleSide }), { parent: pai, pos, rot: [-Math.PI / 2, 0, rotY] });
  m.castShadow = true; return m;
}
export function pastaAmarela(pai, pos, rotY) { return box(0.24, 0.015, 0.31, P.pastaAmarela, { parent: pai, pos, rot: [0, rotY, 0], r: 0.004 }); }
export function caneta(pai, pos, rotY) {
  const g = grp(pai, pos, [0, rotY, 0]);
  cyl(0.006, 0.006, 0.13, P.caneta, { parent: g, rot: [0, 0, Math.PI / 2], seg: 10 });
  const botao = cyl(0.003, 0.003, 0.012, '#d8dbe0', { parent: g, pos: [-0.07, 0, 0], rot: [0, 0, Math.PI / 2], seg: 8, out: false });
  return { g, botao };
}
export function celular(pai, pos, rotY) {
  const g = grp(pai, pos, [0, rotY, 0]);
  box(0.075, 0.009, 0.15, P.celular, { parent: g, pos: [0, 0.0045, 0], r: 0.006 });
  const can = ctex(96, 192, (x, w, h) => { x.fillStyle = '#10141b'; x.fillRect(0, 0, w, h); });
  const ligada = ctex(96, 192, (x, w, h) => {
    x.fillStyle = '#1b2533'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8eef5'; x.beginPath(); x.roundRect(8, 30, w - 16, 44, 8); x.fill();
    x.fillStyle = P.celularTela; x.beginPath(); x.arc(28, 52, 13, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '800 20px Poppins'; x.textAlign = 'center'; x.fillText('$', 28, 59);
    x.fillStyle = '#7b8696'; x.fillRect(46, 42, 34, 6); x.fillRect(46, 56, 26, 6);
  });
  const mat = new THREE.MeshBasicMaterial({ map: can }); const tela = plane(0.066, 0.135, mat, { parent: g, pos: [0, 0.0095, 0], rot: [-Math.PI / 2, 0, 0] });
  return { g, acender(on) { mat.map = on ? ligada : can; } };
}
export function carimbo(pai, pos) {
  const g = grp(pai, pos);
  cyl(0.032, 0.032, 0.02, P.carimbo, { parent: g, pos: [0, 0.01, 0] });
  cyl(0.012, 0.016, 0.06, '#5a3b2a', { parent: g, pos: [0, 0.05, 0] }); sph(0.022, '#5a3b2a', { parent: g, pos: [0, 0.09, 0] });
  return g;
}
export function marcaCarimbo(pai, pos, rotY) {
  const m = plane(0.1, 0.06, new THREE.MeshBasicMaterial({ transparent: true, map: ctex(200, 120, (x, w, h) => {
    x.strokeStyle = '#c0302f'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#c0302f'; x.font = '800 34px Poppins'; x.textAlign = 'center'; x.fillText('APROVADA', w / 2, h / 2 + 12);
  }) }), { parent: pai, pos, rot: [-Math.PI / 2, 0, rotY] }); m.visible = false; return m;
}

/* ---------------- sala ---------------- */
function texCortica() {
  setSeed(5);
  return ctex(512, 340, (x, w, h) => {
    x.fillStyle = P.cortica; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { x.fillStyle = rnd() > 0.5 ? '#a77a4c' : '#c79a69'; x.fillRect(rnd() * w, rnd() * h, 2, 2); }
  });
}
function texMapa(seedN) {
  setSeed(seedN);
  return ctex(512, 380, (x, w, h) => {
    x.fillStyle = P.mapaAgua; x.fillRect(0, 0, w, h); x.fillStyle = P.mapaTerra; x.beginPath(); x.moveTo(0, h * 0.2);
    for (let i = 0; i <= 20; i++) x.lineTo(i / 20 * w * 0.8 + rnd() * 20, h * (0.15 + rnd() * 0.12) + i * 9);
    x.lineTo(w * 0.85, h); x.lineTo(0, h); x.closePath(); x.fill();
    x.strokeStyle = P.mapaEstrada; x.lineWidth = 3; for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(rnd() * w * 0.7, h * 0.3 + rnd() * h * 0.7); for (let j = 0; j < 5; j++) x.lineTo(rnd() * w * 0.8, h * 0.25 + rnd() * h * 0.75); x.stroke(); }
    x.strokeStyle = '#9aa6a8'; x.lineWidth = 1; for (let k = 0; k < 40; k++) { x.beginPath(); x.moveTo(rnd() * w, rnd() * h); x.lineTo(rnd() * w, rnd() * h); x.stroke(); }
  });
}
function texFoto(seedN) {
  setSeed(seedN);
  return ctex(128, 96, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fa2ae'); g.addColorStop(1, '#4b5258'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(${30 + rnd() * 60},${30 + rnd() * 60},${40 + rnd() * 60},0.8)`; x.fillRect(rnd() * w, h * 0.4 + rnd() * h * 0.5, 10 + rnd() * 40, 6 + rnd() * 30); }
    x.strokeStyle = '#fff'; x.lineWidth = 6; x.strokeRect(0, 0, w, h);
  });
}
function quadroCortica(pai, pos, rotY, w, h, fotos, mapa) {
  const g = grp(pai, pos, [0, rotY, 0]);
  box(w + 0.06, h + 0.06, 0.03, P.corticaMoldura, { parent: g, r: 0.006 });
  plane(w, h, new THREE.MeshToonMaterial({ map: texCortica(), gradientMap: T('#fff').gradientMap }), { parent: g, pos: [0, 0, 0.016] });
  if (mapa) plane(w * 0.55, h * 0.75, new THREE.MeshToonMaterial({ map: texMapa(3), gradientMap: T('#fff').gradientMap }), { parent: g, pos: [w * 0.12, h * 0.05, 0.019], rot: [0, 0, 0.02] });
  setSeed(17);
  for (let i = 0; i < fotos; i++) {
    const fx = -w / 2 + 0.12 + rnd() * (w - 0.24), fy = -h / 2 + 0.1 + rnd() * (h - 0.2);
    plane(0.17, 0.125, new THREE.MeshToonMaterial({ map: texFoto(20 + i), gradientMap: T('#fff').gradientMap }), { parent: g, pos: [mapa ? Math.min(fx, -w * 0.22) : fx, fy, 0.021 + i * 0.001], rot: [0, 0, (rnd() - 0.5) * 0.2] });
    sph(0.008, ['#d33', '#36c', '#2a2', '#fc3'][i % 4], { parent: g, pos: [mapa ? Math.min(fx, -w * 0.22) : fx, fy + 0.05, 0.03], seg: 8, seg2: 6, out: false });
  }
  return g;
}
function estanteMetal(pai, pos, rotY) {
  const g = grp(pai, pos, [0, rotY, 0]); const W = 0.9, H = 1.9, D = 0.38;
  for (const s of [-1, 1]) box(0.03, H, D, P.estante, { parent: g, pos: [s * W / 2, H / 2, 0], r: 0.004 });
  box(W, H, 0.02, '#4c5056', { parent: g, pos: [0, H / 2, -D / 2], r: 0 });
  setSeed(9); const cores = [P.pastaAz, P.pastaCinza, P.pastaBranca, '#2f3a4c', P.pastaAz];
  for (let k = 0; k < 5; k++) {
    const y = 0.05 + k * 0.42; box(W, 0.025, D, P.estante, { parent: g, pos: [0, y, 0], r: 0.004 });
    if (k === 4) continue;
    let x = -W / 2 + 0.04;
    while (x < W / 2 - 0.08) {
      if (rnd() < 0.18 && k % 2) { const c = box(0.3, 0.2, 0.3, P.caixaPapelao, { parent: g, pos: [x + 0.15, y + 0.112, 0], r: 0.01 }); x += 0.33; continue; }
      const bw = 0.05 + rnd() * 0.03, bh = 0.3 + rnd() * 0.04;
      box(bw, bh, 0.28, cores[Math.floor(rnd() * cores.length)], { parent: g, pos: [x + bw / 2, y + 0.0125 + bh / 2, 0], rot: [0, 0, rnd() < 0.1 ? 0.12 : 0], r: 0.006 });
      x += bw + 0.004;
    }
  }
  return g;
}
function prateleiraMadeira(pai, pos, rotY) {
  const g = grp(pai, pos, [0, rotY, 0]); const W = 0.8, H = 1.5, D = 0.36;
  for (const s of [-1, 1]) box(0.03, H, D, P.madeiraClara, { parent: g, pos: [s * W / 2, H / 2, 0], r: 0.004 });
  setSeed(23);
  for (let k = 0; k < 4; k++) {
    const y = 0.05 + k * 0.46; box(W, 0.025, D, P.madeiraClara, { parent: g, pos: [0, y, 0], r: 0.004 });
    if (k === 3) { box(0.34, 0.22, 0.3, P.caixaPapelao, { parent: g, pos: [-0.17, y + 0.12, 0], r: 0.01 }); box(0.3, 0.18, 0.28, '#9c7650', { parent: g, pos: [0.2, y + 0.1, 0], r: 0.01 }); continue; }
    if (k === 1) { for (let i = 0; i < 3; i++) box(0.36, 0.06, 0.26, ['#6d7480', '#8c929b', '#5d636e'][i], { parent: g, pos: [-0.12, y + 0.04 + i * 0.062, 0], r: 0.008 }); box(0.28, 0.22, 0.28, P.caixaPapelao, { parent: g, pos: [0.22, y + 0.125, 0], r: 0.01 }); continue; }
    let x = -W / 2 + 0.04; while (x < W / 2 - 0.08) { const bw = 0.055 + rnd() * 0.02; box(bw, 0.32, 0.27, rnd() < 0.5 ? P.pastaAz : P.pastaCinza, { parent: g, pos: [x + bw / 2, y + 0.17, 0], r: 0.006 }); x += bw + 0.005; }
  }
  return g;
}
function janela(pai, pos, rotY) {
  const g = grp(pai, pos, [0, rotY, 0]); const W = 1.3, H = 1.15;
  box(W + 0.1, 0.05, 0.08, P.portaMoldura, { parent: g, pos: [0, -H / 2 - 0.02, 0.03], r: 0.006 });
  box(W + 0.1, 0.05, 0.05, P.portaMoldura, { parent: g, pos: [0, H / 2 + 0.02, 0.01], r: 0.006 });
  for (const s of [-1, 1]) box(0.05, H + 0.08, 0.05, P.portaMoldura, { parent: g, pos: [s * (W / 2 + 0.025), 0, 0.01], r: 0.006 });
  plane(W, H, new THREE.MeshBasicMaterial({ color: '#f6f9fb' }), { parent: g, pos: [0, 0, -0.02] });
  const ripas = []; for (let i = 0; i < 26; i++) ripas.push(box(W - 0.02, 0.006, 0.04, P.persiana, { parent: g, pos: [0, H / 2 - 0.03 - i * 0.043, 0.0], rot: [0.5, 0, 0], r: 0, out: false }));
  return g;
}
function cortina(pai, pos, rotY, w, h) {
  const geo = new THREE.PlaneGeometry(w, h, 48, 1); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin((x / w) * Math.PI * 14) * 0.035); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, T(P.cortina, { side: THREE.DoubleSide })); m.castShadow = true; m.receiveShadow = true; m.position.set(...pos); m.rotation.y = rotY; pai.add(m);
  return m;
}
function aquecedor(pai, pos, rotY) {
  const g = grp(pai, pos, [0, rotY, 0]); box(1.0, 0.55, 0.09, P.aquecedor, { parent: g, r: 0.012 });
  for (let i = 0; i < 9; i++) box(0.9, 0.012, 0.01, '#d8d7d1', { parent: g, pos: [0, 0.2 - i * 0.03, 0.048], r: 0, out: false });
  return g;
}
function porta(pai, pos, rotY) {
  const g = grp(pai, pos, [0, rotY, 0]);
  box(0.96, 2.1, 0.06, P.portaMoldura, { parent: g, pos: [0, 1.05, 0], r: 0.01 });
  box(0.86, 2.02, 0.05, P.porta, { parent: g, pos: [0, 1.01, 0.02], r: 0.008 });
  sph(0.025, P.cromado, { parent: g, pos: [0.34, 1.0, 0.06] }); box(0.1, 0.02, 0.02, P.cromado, { parent: g, pos: [0.3, 1.0, 0.08], r: 0.008 });
  return g;
}
function quadroMapa(pai, pos, rotY) {
  const g = grp(pai, pos, [0, rotY, 0]); box(0.62, 0.5, 0.03, P.molduraMapa, { parent: g, r: 0.006 });
  plane(0.56, 0.44, new THREE.MeshToonMaterial({ map: texMapa(41), gradientMap: T('#fff').gradientMap }), { parent: g, pos: [0, 0, 0.016] });
  return g;
}
function calendario(pai, pos, rotY) {
  const g = grp(pai, pos, [0, rotY, 0]);
  plane(0.34, 0.46, new THREE.MeshToonMaterial({ gradientMap: T('#fff').gradientMap, map: ctex(170, 230, (x, w, h) => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#6a8bb0'; x.fillRect(8, 8, w - 16, 90);
    x.fillStyle = P.calendarioTopo; x.fillRect(8, 104, w - 16, 16); x.fillStyle = '#9aa0a8';
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) x.fillRect(12 + c * 21, 128 + r * 19, 14, 10);
  }) }), { parent: g });
  return g;
}

export function sala(cena) {
  const g = grp(cena);
  /* chão: carpete cinza escuro */
  const chao = plane(5, 5.4, new THREE.MeshToonMaterial({ gradientMap: T('#fff').gradientMap, map: ctex(512, 512, speckle(P.chao, [P.chaoPinta, '#55575e'], 9000, 512, 1.5), { rep: [3, 3] }) }), { parent: g, pos: [0, 0, 0.6], rot: [-Math.PI / 2, 0, 0] });
  const parede = T(P.parede);
  plane(4.8, 2.8, parede, { parent: g, pos: [0, 1.4, -1.7] });
  plane(4.6, 2.8, parede, { parent: g, pos: [-2.4, 1.4, 0.6], rot: [0, Math.PI / 2, 0] });
  plane(4.6, 2.8, parede, { parent: g, pos: [2.4, 1.4, 0.6], rot: [0, -Math.PI / 2, 0] });
  plane(4.8, 4.6, T(P.teto), { parent: g, pos: [0, 2.8, 0.6], rot: [Math.PI / 2, 0, 0] });
  box(4.8, 0.08, 0.02, P.rodape, { parent: g, pos: [0, 0.04, -1.69], r: 0 });
  box(0.02, 0.08, 4.6, P.rodape, { parent: g, pos: [-2.39, 0.04, 0.6], r: 0 });
  box(0.02, 0.08, 4.6, P.rodape, { parent: g, pos: [2.39, 0.04, 0.6], r: 0 });
  /* fundo: estante de metal atrás do recrutador, cortiça com mapa e fotos, calendário */
  estanteMetal(g, [-1.55, 0, -1.48], 0);
  quadroCortica(g, [0.05, 1.55, -1.68], 0, 1.5, 0.95, 5, true);
  calendario(g, [1.25, 1.6, -1.685], 0);
  /* parede esquerda (atrás do recrutador no close dele): janela com persiana, cortina, aquecedor, prateleira de madeira */
  janela(g, [-2.37, 1.55, -0.15], Math.PI / 2);
  cortina(g, [-2.3, 1.3, -0.66], Math.PI / 2, 0.5, 2.5);
  cortina(g, [-2.3, 1.3, 0.7], Math.PI / 2, 0.45, 2.5);
  aquecedor(g, [-2.34, 0.45, -0.15], Math.PI / 2);
  prateleiraMadeira(g, [-2.2, 0, -1.22], Math.PI / 2);
  /* parede direita (atrás da candidata no close dela): porta, cadeiras de espera, caixa de luz, cortiça com fotos, mapa */
  porta(g, [2.37, 0, 0.2], -Math.PI / 2);
  cadeiraEspera(g, [2.1, 0, -1.35], -Math.PI / 2);
  cadeiraEspera(g, [2.1, 0, -0.75], -Math.PI / 2);
  box(0.3, 0.4, 0.1, P.caixaLuz, { parent: g, pos: [2.34, 1.5, -1.1], r: 0.01 });
  quadroCortica(g, [2.38, 1.6, -1.47], -Math.PI / 2, 0.4, 0.55, 2, false);
  quadroMapa(g, [2.38, 1.78, -0.6], -Math.PI / 2);
  return g;
}
