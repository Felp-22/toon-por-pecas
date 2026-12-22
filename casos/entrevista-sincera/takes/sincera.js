/* "Entrevista sincera": cortes presos às falas, boca pelo volume da voz, piadas visuais originais.
   Área segura: palco 0,91 centrado em x=505 (por viewOffset, o cenário continua até as bordas); legenda em y=1440. */
import { THREE, aplicarEstilo, box, clamp, lerp, ease, seg } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { carregarFonte } from '../../../nucleo/legenda.js';
import * as A from '../pecas.js';
import * as CN from '../cenas.js';
import { TOON, FONTE, PALETA } from '../estilo.js';
aplicarEstilo(TOON);
await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
const ler = async u => (await fetch(u)).json();
const LEG = await ler('./legendas.json'), BOCA = await ler('./boca.json');
const DUR = LEG.duracao, FALAS = LEG.falas, F = Object.fromEntries(FALAS.map(f => [f.id, f]));
const Q = new URLSearchParams(location.search);

const { W, H, camera, quadro } = criarPalco({ fov: 34, perto: 0.03, longe: 40 });
const PALCO = { s: 0.91, cx: 505, yOrig: 362, yDest: 330 };
camera.aspect = 1080 / 1920;
camera.setViewOffset(1080, 1920, 540 - PALCO.cx / PALCO.s, PALCO.yOrig - PALCO.yDest / PALCO.s, 1080 / PALCO.s, 1920 / PALCO.s);
const cena = new THREE.Scene(); cena.background = new THREE.Color(PALETA.parede);
cena.add(new THREE.HemisphereLight('#ffffff', '#9a8676', 1.45), new THREE.AmbientLight('#ffffff', 0.3));
const sol = new THREE.DirectionalLight('#fff3e0', 1.6); sol.position.set(1.2, 3.2, 2.2); sol.target.position.set(0, 0.7, -0.2);
sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02;
Object.assign(sol.shadow.camera, { left: -2, right: 2, top: 2.4, bottom: -2, near: 0.5, far: 9 }); cena.add(sol, sol.target);

const principal = new THREE.Group(); cena.add(principal);
const sala = A.sala(principal); const mesa = A.mesa(principal); const TAMPO = 0.74;
A.cadeira(principal, [-0.3, 0, -0.34]); const banco = A.banquinho(principal, [0.37, 0, 0.12]);
box(0.05, 0.018, 0.05, '#fcfaf2', { parent: principal, pos: [0.46, 0.006, 0.21], r: 0.003 });
const R = A.capivara(), C = A.sapo();
const BASE_R = [-0.3, 0.635, -0.27], BASE_C = [0.37, 0.69, 0.14];
R.raiz.position.set(...BASE_R); R.raiz.rotation.y = 0.32; R.raiz.scale.setScalar(1.06); principal.add(R.raiz);
C.raiz.position.set(...BASE_C); C.raiz.rotation.y = -0.5; principal.add(C.raiz);
const caneca = A.caneca(principal, [-0.52, TAMPO, 0.1]);
const cv = A.papel(principal, [-0.24, TAMPO + 0.003, 0.11], 0.12);
const cel = A.celular(principal, [0.07, TAMPO, 0.1], -0.25);
const carimbo = A.carimbo(principal, [-0.45, TAMPO, -0.07]);
const marca = A.marca(principal);

/* ---------------- expressões ---------------- */
const EXPR = { /* por fala: [quem fala, quem ouve] */
  F01: [{}, {}], F02: [{ olhos: 'felizes' }, { preocupado: 0.4 }], F03: [{}, {}], F04: [{ preocupado: 0.9 }, { preocupado: 0.3 }],
  F05: [{}, {}], F06: [{ olhos: 'semi' }, { olhos: 'semi' }], F07: [{}, {}], F08: [{ preocupado: 0.3 }, { olhos: 'semi' }],
  F09: [{ olhos: 'felizes' }, {}], F10: [{ preocupado: 0.2 }, {}], F11: [{ olhos: 'felizes' }, { olhos: 'felizes' }], F12: [{ olhos: 'felizes' }, { preocupado: 0.2 }],
  F13: [{ olhos: 'felizes' }, {}], F14: [{ preocupado: 0.7 }, {}], F15: [{ olhos: 'semi' }, { preocupado: 0.8 }], F16: [{}, {}],
  F17: [{ olhos: 'semi', preocupado: 0.4 }, { preocupado: 0.8, tipoBoca: 'triste' }], F18: [{ preocupado: 0.3 }, {}], F19: [{ olhos: 'felizes' }, { preocupado: 0.5 }],
  F20: [{ preocupado: 1, tipoBoca: 'triste' }, { preocupado: 0.5 }], F21: [{ olhos: 'semi' }, { preocupado: 0.9 }], F22: [{ olhos: 'felizes' }, { preocupado: 0.3 }],
  F23: [{ olhos: 'felizes' }, { olhos: 'felizes' }], F24: [{ preocupado: 0.7 }, {}], F25: [{ olhos: 'semi' }, { olhos: 'felizes' }], F26: [{ olhos: 'piscada' }, { olhos: 'felizes' }],
};
const atualEm = t => { let k = 0; while (k + 1 < FALAS.length && t >= FALAS[k + 1].inicio) k++; return k; };
const boca = (q, t) => { const a = BOCA[q]; return a[Math.min(a.length - 1, Math.max(0, Math.floor(t * BOCA.fps)))]; };
const piscar = (t, p, f) => { const x = (t + f) % p; return x < 0.07 ? x / 0.07 : x < 0.14 ? 1 - (x - 0.07) / 0.07 : 0; };
const tri = (t, a, b) => (t < a || t > b) ? 0 : Math.sin(Math.PI * (t - a) / (b - a));
const V = id => F[id].voz_ini;
/* instantes das piadas */
const T_JANELA = LEG.legendas.find(l => l.texto.includes('janela')).inicio;
const T_CARIMBO = V('F23') + 0.9;

/* ---------------- cortes: um plano por fala ---------------- */
const CAM = {
  A: { pos: [0.22, 1.42, 3.45], alvo: [0.0, 1.13, -0.1], fov: 33 },
  R: { pos: [0.12, 1.24, 1.42], alvo: [-0.3, 1.15, -0.24], fov: 39 },
  C: { pos: [-0.08, 1.16, 1.78], alvo: [0.37, 1.04, 0.14], fov: 36 },
  M: { pos: [-0.1, 1.78, 1.66], alvo: [-0.24, 1.03, -0.05], fov: 39 },
  S: { pos: [-0.05, 0.98, 2.95], alvo: [0.37, 0.7, 0.12], fov: 38 }, /* o banquinho manco */
};
const INSERTS = { G: CN.geladeira(), D: CN.sonho(), P: CN.pagamento(), J: CN.fachada() };
for (const k in INSERTS) { cena.add(INSERTS[k].grupo); INSERTS[k].grupo.visible = false; CAM[k] = INSERTS[k].cam; }
const leg = s => LEG.legendas.find(l => l.texto.includes(s));
const T_ESSA = leg('que essa').inicio, T_CHEGA = V('F17') + 1.15, T_SAI = V('F17') + 2.75, T_PULO = leg('pela janela').inicio + 0.05;
const PLANO = 'A C R C R C A C R C R A A C R C A C M C R C M C R C'.split(' ');
const TROCAS = [ /* planos das piadas: [plano, início, fim] */
  ['G', V('F04') + 0.75, F.F05.inicio], ['D', F.F06.inicio, T_ESSA], ['S', T_ESSA, F.F07.inicio],
  ['P', T_CHEGA, F.F18.inicio], ['J', V('F21') + 1.0, F.F22.inicio],
];
function planoEm(t) {
  const x = TROCAS.find(([, a, b]) => t >= a && t < b); if (x) return { tipo: x[0], u: clamp((t - x[1]) / (x[2] - x[1])) };
  const k = atualEm(t); let tipo = PLANO[k]; if (k === 22 && t < T_CARIMBO - 0.45) tipo = 'R';
  return { tipo, u: clamp((t - FALAS[k].inicio) / (FALAS[k].fim - FALAS[k].inicio)) };
}
const PUSH = new Set([0, 3, 12, 21, 25]); /* aproximação lenta, no máximo 1,08x */
function poeCamera(t) {
  const i = atualEm(t); const { tipo, u } = planoEm(t); const q = Q.get('plano') || tipo; const c = CAM[q];
  camera.position.set(...c.pos); camera.position.x += Math.sin(t * 0.7 + i) * 0.004; camera.position.y += Math.sin(t * 0.53 + i * 2) * 0.004;
  camera.lookAt(new THREE.Vector3(...c.alvo));
  camera.fov = INSERTS[q] ? c.fov / lerp(1, 1.06, ease(u)) : PUSH.has(i) && q !== 'S' ? c.fov / lerp(1, 1.08, ease(u)) : c.fov; camera.updateProjectionMatrix();
  principal.visible = !INSERTS[q]; for (const k in INSERTS) INSERTS[k].grupo.visible = k === q;
  cena.background.set(INSERTS[q] ? INSERTS[q].fundo : PALETA.parede);
  mesa.userData.placa.visible = q !== 'M';
  return q;
}
/* boca: menos aberta na fala calma; só as falas exaltadas abrem mais */
const ALTAS = new Set(['F20', 'F26']);
const abre = (q, t) => { const v = boca(q, t); return Math.min(0.8, (ALTAS.has(FALAS[atualEm(t)].id) ? 0.75 : 0.52) * Math.pow(v, 1.5)); };
function inserts(t, tipo) {
  const q = FALAS[atualEm(t)].quem;
  if (tipo === 'G' || tipo === 'D') INSERTS[tipo].animar(t, abre(q, t));
  if (tipo === 'P') INSERTS.P.animar(t, 0, T_CHEGA, T_SAI);
  if (tipo === 'J') INSERTS.J.animar(t, T_PULO);
}

/* ---------------- atuação ---------------- */
function atuar(P, q, t, tipo) {
  const i = atualEm(t), f = FALAS[i]; const falaMinha = f.quem === q;
  const par = EXPR[f.id]; let e = { olhos: 'abertos', preocupado: 0, tipoBoca: 'feliz', ...(falaMinha ? par[0] : par[1]) };
  if (e.olhos === 'piscada') e.olhos = t > f.voz_fim - 0.1 ? 'felizes' : 'abertos';
  const b = falaMinha ? abre(q, t) : 0;
  const pis = e.olhos === 'abertos' || e.olhos === 'semi' ? piscar(t, q === 'R' ? 3.4 : 2.9, q === 'R' ? 0.8 : 1.9) : 0;
  P.rosto({ ...e, boca: b, piscar: pis, olhar: tipo === 'A' || tipo === 'M' ? [q === 'R' ? 0.5 : -0.6, 0] : [0, 0] });
  const fase = q === 'R' ? 0 : 1.7;
  P.tronco.scale.y = (q === 'R' ? 1.12 : 1.08) * (1 + 0.014 * Math.sin(t * 2.4 + fase));
  P.cabeca.rotation.set(-0.08 * b + 0.015 * Math.sin(t * 0.9 + fase), q === 'R' ? 0.3 : 0, 0.04 * Math.sin(t * 1.3 + fase) * (falaMinha ? 1.5 : 0.6));
  P.pescoco.rotation.set(0, 0, 0); P.corpo.rotation.set(0, 0, 0); P.corpo.position.set(0, 0.006 * b, 0);
  for (const br of P.bracos) { br.ombro.rotation.set(0, 0, br.s * 0.32); br.mao.scale.set(1, 1, 1); }
  if (falaMinha && b > 0.03) { const br = P.bracos[q === 'R' ? 1 : 0]; br.ombro.rotation.x = -0.3 - 0.75 * b; br.ombro.rotation.z = br.s * 0.55; }
}
function gestos(t) {
  const [rE, rD] = R.bracos, [cE, cD] = C.bracos;
  /* F08: o celular vibra e ele olha */
  const tv = V('F08') + 0.25, vib = t >= tv && t < tv + 0.7; cel.g.position.x = 0.07 + (vib ? Math.sin(t * 190) * 0.003 : 0); cel.acender(t >= tv && t < F.F08.fim);
  /* F10: finge que está ocupadíssimo */
  const oc = seg(t, V('F10') + 0.15, V('F10') + 0.4) * (1 - seg(t, F.F10.fim - 0.25, F.F10.fim));
  if (oc > 0) C.bracos.forEach((b, k) => { b.ombro.rotation.x = -1.2 * oc - 0.3 * Math.max(0, Math.sin(t * 34 + k * 3)) * oc; b.ombro.rotation.z = b.s * (0.32 - 0.25 * oc); });
  /* F13: Tobias abre os braços para a "família" */
  const ab = seg(t, V('F13') + 1.8, V('F13') + 2.3) * (1 - seg(t, F.F13.fim - 0.2, F.F13.fim));
  if (ab > 0) R.bracos.forEach(b => { b.ombro.rotation.z = b.s * lerp(0.32, 1.9, ab); b.ombro.rotation.x = -0.5 * ab; });
  /* F19: a caneca vazia vai para o lado do Pipo */
  const arr = seg(t, V('F19') + 0.8, V('F19') + 1.5) * (1 - seg(t, F.F22.inicio, F.F22.inicio + 0.01));
  caneca.position.set(lerp(-0.52, 0.04, arr), TAMPO, lerp(0.1, 0.17, arr));
  /* F20: a mão bate na mesa */
  const ts = V('F20') - 0.05; if (t > ts - 0.35 && t < ts + 0.7) { const k = seg(t, ts - 0.35, ts - 0.1) * (1 - seg(t, ts + 0.3, ts + 0.7)), bate = seg(t, ts - 0.1, ts);
    cE.ombro.rotation.x = lerp(-2.3, -1.0, bate) * k; C.corpo.rotation.x += 0.2 * k; cE.mao.scale.y = 1 + 0.5 * k; }
  /* F23: carimbo */
  const tk = T_CARIMBO; const sobe = seg(t, tk - 0.45, tk - 0.15), desce = seg(t, tk - 0.1, tk), sai = seg(t, tk + 0.25, tk + 0.6);
  carimbo.position.set(lerp(-0.45, -0.24, sobe * (1 - sai)), TAMPO + 0.22 * sobe * (1 - desce), lerp(-0.07, 0.11, sobe * (1 - sai)));
  if (t > tk - 0.45 && t < tk + 0.45) { rE.ombro.rotation.x = -1.5 + 0.35 * desce; R.corpo.rotation.x += 0.14 * desce * (1 - sai); }
  marca.visible = t >= tk; marca.position.set(-0.24, TAMPO + 0.008, 0.11);
  /* F06 "que essa": o banquinho manco balança com o Pipo em cima */
  const bam = t >= T_ESSA && t < F.F07.inicio ? Math.sin((t - T_ESSA) * 13) * 0.11 : 0;
  banco.rotation.z = bam; banco.position.x = 0.37 - bam * 0.1; C.raiz.rotation.z = bam * 1.3; C.raiz.position.x = BASE_C[0] - bam * 0.7;
  if (bam) C.bracos.forEach(b => { b.ombro.rotation.z = b.s * (1.3 + Math.abs(bam) * 3); });
  /* F26: tchauzinho */
  if (t >= V('F26')) { const k = seg(t, V('F26'), V('F26') + 0.3); cE.ombro.rotation.set(0, 0, lerp(-0.32, -2.3 + Math.sin(t * 11) * 0.35, k)); }
}

/* ---------------- desenhos por cima (coordenadas 1080x1920) ---------------- */
const pop = (t, a, b) => (t < a || t > b) ? 0 : Math.min(1, (t - a) / 0.16, (b - t) / 0.1);
function caixa(x, cx, cy, w, h, k, desenho, cor = '#ffffff', r = 34) {
  if (k <= 0) return; x.save(); x.translate(cx, cy); const s = 0.7 + 0.3 * k; x.scale(s, s); x.globalAlpha = Math.min(1, k * 1.5);
  x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, r); x.fillStyle = cor; x.fill(); x.lineWidth = 8; x.strokeStyle = '#201a1c'; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#201a1c'; desenho(x); x.restore();
}
const texto = (x, s, y, px, cor = '#201a1c') => { x.font = `700 ${px}px Poppins`; x.fillStyle = cor; x.fillText(s, 0, y); };
function enfeites(x, t, tipo) {
  /* selo do topo, uma linha só */
  caixa(x, 505, 290, 590, 78, 1, x => texto(x, 'ENTREVISTA SINCERA', 3, 40), '#ffd45c', 39);
  /* eco da geladeira: cada repetição menor e mais fraca */
  if (tipo === 'G') { const t0 = leg('fazer eco').inicio + 0.55;
    [['ECO!', 640, 470, 120], ['eco…', 800, 620, 84], ['eco…', 690, 745, 60], ['eco…', 770, 850, 42]].forEach(([s, cx, cy, px], k) => { const a = pop(t, t0 + k * 0.28, F.F05.inicio + 0.2); if (a <= 0) return;
      x.save(); x.globalAlpha = 1 - k * 0.16; x.font = `700 ${px * (0.7 + 0.3 * a)}px Poppins`; x.textAlign = 'center'; x.lineWidth = px * 0.16; x.lineJoin = 'round'; x.strokeStyle = '#1c1719'; x.strokeText(s, cx, cy); x.fillStyle = '#bfe9ff'; x.fillText(s, cx, cy); x.restore(); }); }
  if (tipo === 'D') caixa(x, 505, 445, 500, 96, pop(t, F.F06.inicio + 0.3, T_ESSA), x => texto(x, 'VAGA DOS SONHOS', 3, 40), '#ffffff', 48);
  if (tipo === 'S') caixa(x, 505, 395, 460, 92, pop(t, T_ESSA + 0.05, F.F07.inicio), x => texto(x, 'a cadeira atual', 3, 40), '#ffe1df', 48);
  if (tipo === 'P') { caixa(x, 690, 520, 230, 100, pop(t, T_CHEGA + 0.75, T_SAI + 0.3), x => texto(x, 'Oi!', 4, 48));
    caixa(x, 620, 520, 260, 100, pop(t, T_SAI + 0.3, T_SAI + 1.3), x => texto(x, 'Tchau!', 4, 48));
    caixa(x, 505, 440, 440, 112, pop(t, T_SAI + 1.3, F.F18.inicio + 0.2), x => texto(x, 'Saldo: R$ 0,00', 3, 42), '#ffe1df'); }
  /* notas dos jurados para o salto */
  if (tipo === 'J') [['10', 250], ['10', 505], ['9,8', 760]].forEach(([n, cx], k) => caixa(x, cx, 455, 210, 190, pop(t, leg('foi bonito').inicio + k * 0.18, F.F22.inicio + 0.2), x => texto(x, n, 6, 96), '#ffffff', 26));
  /* rascunho não enviado */
  caixa(x, 370, 450, 520, 170, pop(t, V('F08') + 0.35, F.F08.fim), x => { texto(x, 'Rascunho não enviado', -28, 36); texto(x, '"já tô indo!" (há 3 dias)', 34, 32, '#6b7280'); });
  /* nível de gerência */
  caixa(x, 730, 440, 420, 130, pop(t, V('F11'), V('F11') + 1.7), x => { texto(x, 'NÍVEL: GERÊNCIA', 3, 36); }, '#ffd45c');
  /* reuniões em pilha */
  [0, 1, 2].forEach(k => caixa(x, 640 + k * 40, 410 + k * 108, 460, 104, pop(t, V('F15') + 1.0 + k * 0.55, F.F15.fim), x => texto(x, k === 0 ? 'Reunião' : k === 1 ? 'Reunião da reunião' : 'Reunião sobre reunião', 3, 34), k % 2 ? '#d9ecff' : '#ffffff'));
  /* segunda x terça */
  const c = pop(t, V('F24') + 1.0, F.F25.fim);
  for (const [n, cx] of [['SEG', 300], ['TER', 720]]) caixa(x, cx, 455, 250, 210, c, x => { x.fillStyle = '#d9453d'; x.fillRect(-135, -115, 270, 62); texto(x, n === 'SEG' ? 'SEGUNDA' : 'TERÇA', -82, 32, '#fff'); texto(x, n === 'SEG' ? '27' : '28', 30, 92);
    x.lineWidth = 16; x.lineCap = 'round'; if (n === 'SEG') { x.strokeStyle = '#d9453d'; x.beginPath(); x.moveTo(-90, -20); x.lineTo(90, 90); x.moveTo(90, -20); x.lineTo(-90, 90); x.stroke(); } else { x.strokeStyle = '#2f8f6a'; x.beginPath(); x.ellipse(0, 30, 100, 70, -0.1, 0, 7); x.stroke(); } });
  /* chamada final */
  caixa(x, 505, 430, 420, 130, pop(t, V('F26') + 0.2, DUR + 1), x => texto(x, '+ Seguir', 4, 58, '#ffffff'), '#d9503f', 65);
}
function legenda(x, t) {
  const L = LEG.legendas; const i = L.findIndex((l, k) => t >= l.inicio - 0.04 && t < Math.min(l.fim + 0.45, (L[k + 1]?.inicio ?? 999) - 0.04)); if (i < 0) return;
  const l = L[i]; x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  let linhas, fs = 66; /* no máximo duas linhas: diminui a letra até caber */
  do { fs -= 2; x.font = `700 ${fs}px Poppins`; linhas = ['']; for (const p of l.texto.split(' ')) { const n = linhas[linhas.length - 1]; const tst = n ? n + ' ' + p : p; if (x.measureText(tst).width > 766 && n) linhas.push(p); else linhas[linhas.length - 1] = tst; } } while (linhas.length > 2 && fs > 48);
  linhas.forEach((s, k) => { const y = 1440 + (k - (linhas.length - 1) / 2) * 78; x.lineWidth = 14; x.strokeStyle = '#1c1719'; x.strokeText(s, 478, y); x.fillStyle = l.quem === 'R' ? '#ffffff' : '#e4ff9e'; x.fillText(s, 478, y); });
  x.restore();
}

window.frame = t => {
  const tipo = poeCamera(t);
  atuar(R, 'R', t, tipo); atuar(C, 'C', t, tipo); gestos(t); inserts(t, tipo);
  return quadro(cena, x => { if (Q.get('limpo')) return; x.save(); x.scale(W / 1080, H / 1920); enfeites(x, t, tipo); legenda(x, t); x.restore(); });
};
window.DURACAO = DUR; window.READY = true;
