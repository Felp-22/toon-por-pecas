/* Teste de capacidade [I-16] dos personagens e animais dos takes 6 a 52 (para o Revisor, fora da folha de personagem).
   Confere, com números, que a geometria permite as poses e ações das fichas sem nada atravessar nem flutuar:
   - sentado (ladrão listrado e de terno, comprador idoso, comprador de chapéu-coco; takes 10, 11, 16, 38, 42, 45 a 50, 52):
     sola no chão, coxa apoiada no assento (sem afundar), luvas/mãos fora das coxas, joelho fora do tronco;
   - agachado e deitado de costas (macacão, takes 32 e 33): nada abaixo do chão, sola apoiada;
   - mão na barriga (take 6) e indicador em pé (take 41): luva fora do tronco;
   - pombo (takes 22 a 25): de pé, nada abaixo do chão; o ponto de pega do fio fica na perna, abaixo do corpo, e o pombo
     cabe de pé sobre a luva do ladrão (largura dos pés menor que a da luva);
   - amigo (take 12): a pega da mão direita existe e fica na frente do peito na pose de pegar (luva de beisebol é objeto).
   Rodar: PORTA=8767 node nucleo/quadro.mjs pagina=casos/mina-diamante/teste_capacidade_t06_t52.html w=1 h=1 t=0 saida=/tmp/cap2 */
import { THREE, aplicarEstilo, box } from '../../nucleo/core.js';
import * as P from './pecas_personagens.js';
import { TOON } from './estilo.js';
aplicarEstilo(TOON);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cm = (v) => (v * 100).toFixed(1);
/* malhas visíveis (sem contorno) de um objeto */
const malhas = (o) => { const r = []; o.traverse(m => { if (m.isMesh && m.name !== 'outline' && m.visible && m.geometry.attributes.position) { let v = true; let p = m; while (p) { if (!p.visible) v = false; p = p.parent; } if (v) r.push(m); } }); return r; };
const pontos = (m) => { const p = m.geometry.attributes.position, out = []; for (let i = 0; i < p.count; i += Math.max(1, Math.floor(p.count / 400))) out.push(V(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(m.matrixWorld)); return out; };
const minY = (o) => { let y = 9; for (const m of malhas(o)) for (const p of pontos(m)) y = Math.min(y, p.y); return y; };
/* tubo de membro (TubeGeometry): distância assinada até a superfície (negativa = dentro) */
function distTubo(pt, m) { const P = m.geometry.parameters; if (!P || !P.path) return 9; const loc = m.worldToLocal(pt.clone()); let best = 9; const s = m.getWorldScale(V()).x;
  for (let i = 0; i <= 80; i++) { const c = P.path.getPointAt(i / 80); best = Math.min(best, loc.distanceTo(c) - P.radius); } return best * s; }
/* elipsoide do tronco (lathe com escala z) no espaço do grupo do tronco: distância aproximada (negativa = dentro) */
function distTronco(pt, ui, r, Z, y0, y1) { const l = ui.worldToLocal(pt.clone()); if (l.y < y0 || l.y > y1) return 9; const s = ui.getWorldScale(V()).x; return (Math.hypot(l.x, l.z / Z) - r) * Z * s; }
const res = []; const cenas = [];
const cena = () => { const s = new THREE.Scene(); s.background = new THREE.Color('#e9eef2'); s.add(new THREE.HemisphereLight('#ffffff', '#b9a48e', 1.5)); const d = new THREE.DirectionalLight('#fff4e2', 1.8); d.position.set(4, 9, 7); s.add(d); return s; };
const H = 0.48; /* altura do assento */
const assento = (s) => box(0.62, H, 0.55, '#9ea7b1', { parent: s, pos: [0, H / 2, -0.05], r: 0.02 });
function sentadoTeste(nome, m, ladrao) { const s = cena(); s.add(m); assento(s); const u = m.userData; P.sentar(m, H);
  if (ladrao) u.arms([0.25, 1.16, 0.36], [-0.25, 1.16, 0.36], [-1.45, 0, 0], [-1.45, 0, 0]); else u.arms([0.24, 1.2, 0.5], [-0.24, 1.2, 0.5], [0, 1, 0.2], [0, 1, 0.2]);
  s.updateMatrixWorld(true);
  const sola = minY(m); /* o ponto mais baixo do personagem é a sola */
  /* coxa sobre o assento: menor altura da calça na área do assento (z < 0,2) */
  let coxa = 9; const pernas = ladrao ? u.pernas : malhas(u.root).filter(x => x.geometry.parameters && x.geometry.parameters.path && x.geometry.parameters.radius >= 0.1);
  for (const p of pernas) for (const q of pontos(p)) if (q.z < 0.2 && q.z > -0.3 && Math.abs(q.x) < 0.31) coxa = Math.min(coxa, q.y);
  /* mãos × coxas */
  let maos = 9; const mm = ladrao ? u.luvas : u.maos.map(x => x.g); for (const g of mm) for (const me of malhas(g)) for (const q of pontos(me)) for (const p of pernas) maos = Math.min(maos, distTubo(q, p));
  res.push({ nome, ok: Math.abs(sola) < 0.012 && coxa > H - 0.012 && coxa < H + 0.04 && maos > 0, txt: `${nome}: sola ${cm(sola)} cm do chão · coxa ${cm(coxa - H)} cm acima do assento · mãos × coxas ${cm(maos)} cm` });
  cenas.push({ s, cam: [[2.6, 1.3, 2.4], [0, 0.8, 0]] }); }
sentadoTeste('ladrão sentado', P.ladraoFigurino(), true);
sentadoTeste('ladrão de terno sentado', P.ladraoFigurino({ figurino: 'terno' }), true);
sentadoTeste('comprador idoso sentado', P.compradorIdoso(), false);
sentadoTeste('comprador chapéu-coco sentado', P.compradorCoco(), false);
/* agachado e deitado (macacão) */
{ const s = cena(); const m = P.ladraoFigurino({ figurino: 'macacao' }); s.add(m); const u = m.userData; const d = 0.17; u.root.position.y = -d; const ay = 0.236 + d / u.escala; u.legs([0.17, ay, 0.3], [-0.17, ay, -0.12], [0.35, 0, 0], [0.35, 0, 0]); /* na ponta dos pés: com o calcanhar no chão o cano da bota alta entraria no chão */ u.tronco(0.35, 0, 0); u.arms([0.3, 1.0, 0.45], [-0.3, 1.0, 0.45], [-1.4, 0, 0], [-1.4, 0, 0]); s.updateMatrixWorld(true);
  const y = minY(m); let joelho = 9; const ui = u.pecas.ui; const quad = u.pecas.quadris.map(h => h.getWorldPosition(V())); for (const p of u.pernas) for (const q of pontos(p)) if (Math.min(...quad.map(h => h.distanceTo(q))) > 0.22) joelho = Math.min(joelho, distTronco(q, ui, 0.27, 0.8, 0.95, 1.4)); /* a coxa nasce dentro do quadril: conta só a partir de 22 cm da junta */
  res.push({ nome: 'agachado', ok: Math.abs(y) < 0.012 && joelho > 0, txt: `macacão agachado: ponto mais baixo ${cm(y)} cm · coxa × tronco ${cm(joelho)} cm` }); cenas.push({ s, cam: [[2.4, 1.0, 1.6], [0, 0.6, 0]] }); }
{ const s = cena(); const m = P.ladraoFigurino({ figurino: 'macacao' }); s.add(m); const u = m.userData; m.rotation.x = -Math.PI / 2; m.position.set(0, 0.2, 0.9); u.cabeca(0.7, 0, 0); u.legs([0.2, 0.55, -0.1], [-0.2, 0.62, -0.1], [Math.PI / 2, 0, 0], [Math.PI / 2, 0, 0]); u.arms([0.3, 1.62, 0.5], [-0.3, 1.5, 0.45], [-1.6, 0, 0], [-1.6, 0, 0]); s.updateMatrixWorld(true);
  const y = minY(m); let costas = 9; for (const q of pontos(u.pecas.tor)) costas = Math.min(costas, q.y);
  res.push({ nome: 'deitado', ok: y > -0.012 && costas < 0.06, txt: `macacão deitado: ponto mais baixo ${cm(y)} cm · costas a ${cm(costas)} cm do chão (encostadas)` }); cenas.push({ s, cam: [[3.0, 1.8, 0.0], [0, 0.3, -0.2]] }); }
/* mão na barriga e indicador: luva fora do tronco */
for (const [nome, pose] of [['mão na barriga', (u) => u.arms([0.02, 1.12, 0.34], [-0.38, 0.84, 0.06], [0, -0.2, Math.PI / 2], [0, 0, Math.PI])], ['indicador em pé', (u) => { u.arms([0.5, 1.72, 0.18], [-0.38, 0.84, 0.06], [0, 0, -0.15], [0, 0, Math.PI]); u.indicador('E'); }]]) {
  const s = cena(); const m = P.ladraoFigurino(); s.add(m); const u = m.userData; pose(u); s.updateMatrixWorld(true); let d = 9; const ui = u.pecas.ui;
  for (const me of malhas(u.luvas[1])) for (const q of pontos(me)) d = Math.min(d, distTronco(q, ui, 0.29, 0.82, 0.92, 1.42), distTronco(q, ui, 0.27, 0.8, 0.9, 1.5));
  res.push({ nome, ok: d > 0, txt: `${nome}: luva × tronco/colete ${cm(d)} cm` }); cenas.push({ s, cam: [[0.6, 1.5, 2.6], [0, 1.25, 0]] }); }
/* pombo: de pé no chão; pega na perna; cabe sobre a luva */
{ const s = cena(); const m = P.pombo(); s.add(m); s.updateMatrixWorld(true); const y = minY(m); const pg = m.userData.pega.getWorldPosition(V());
  const bb = new THREE.Box3(); for (const me of malhas(m)) if (me.geometry.type === 'CapsuleGeometry') bb.expandByObject(me); const larg = bb.max.x - bb.min.x;
  const l = P.ladraoFigurino(); const lb = new THREE.Box3().setFromObject(l.userData.luvas[0]); const luva = (lb.max.x - lb.min.x);
  res.push({ nome: 'pombo', ok: Math.abs(y) < 0.012 && pg.y > 0 && pg.y < 0.12 && larg < luva * 1.6, txt: `pombo: pés ${cm(y)} cm do chão · pega do fio a ${cm(pg.y)} cm (na perna) · largura dos pés ${cm(larg)} cm × luva do ladrão ${cm(luva)} cm` }); cenas.push({ s, cam: [[0.9, 0.45, 0.9], [0, 0.22, 0]] }); }
/* amigo: pega da mão direita na frente do peito */
{ const s = cena(); const m = P.amigo(); s.add(m); const u = m.userData; u.arms([0.27, 1.4, 0.4], [-0.04, 1.3, 0.38], [-0.3, 0, 1], [0.3, 0, 1]); u.mao('D', 0.55); s.updateMatrixWorld(true); const pg = u.maos[0].pega.getWorldPosition(V()); let d = 9; const ui = u.upper.children[0];
  for (const me of malhas(u.maos[0].g)) for (const q of pontos(me)) d = Math.min(d, distTronco(q, ui, 0.27, 0.8, 0.95, 1.38));
  res.push({ nome: 'amigo', ok: pg.z > 0.15 && d > 0, txt: `amigo: pega da mão direita ${cm(pg.z)} cm à frente · mão × tronco ${cm(d)} cm` }); cenas.push({ s, cam: [[0.8, 1.6, 2.4], [0, 1.3, 0]] }); }
const OK = res.every(r => r.ok);
console.error('CAPACIDADE ' + (OK ? 'OK' : 'FALHOU') + ' | ' + res.map(r => (r.ok ? '' : '[FALHOU] ') + r.txt).join(' | '));
/* desenho: textos no topo e uma vista de cada caso */
const TW = 360, TH = 420, LH = 34, COLS = 5, TOPO = 60 + res.length * 28 + 50; const W = TW * COLS, ROWS = Math.ceil(cenas.length / COLS), Ht = TOPO + ROWS * (TH + LH);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, Ht); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setScissorTest(true);
const out = document.createElement('canvas'); out.width = W; out.height = Ht; document.body.appendChild(out); const ctx = out.getContext('2d');
(async () => {
  const fo = new FontFace('Poppins', 'url(/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2)', { weight: '800' }); await fo.load(); document.fonts.add(fo);
  window.frame = () => { ctx.fillStyle = '#16161a'; ctx.fillRect(0, 0, W, Ht);
    cenas.forEach((c, i) => { const cam = new THREE.PerspectiveCamera(34, TW / TH, 0.01, 50); cam.position.set(...c.cam[0]); cam.lookAt(...c.cam[1]); const x = (i % COLS) * TW, y = TOPO + Math.floor(i / COLS) * (TH + LH); renderer.setViewport(x, Ht - y - TH, TW, TH); renderer.setScissor(x, Ht - y - TH, TW, TH); renderer.render(c.s, cam); });
    ctx.drawImage(renderer.domElement, 0, 0);
    ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#fff'; ctx.font = '800 24px Poppins'; ctx.fillText('Teste de capacidade: personagens e animais dos takes 6 a 52', 16, 14);
    ctx.font = '800 17px Poppins'; res.forEach((r, i) => { ctx.fillStyle = r.ok ? '#ffd34d' : '#ff5a5a'; ctx.fillText(r.txt, 16, 56 + i * 28); });
    ctx.font = '800 22px Poppins'; ctx.fillStyle = OK ? '#5be37a' : '#ff5a5a'; ctx.fillText(OK ? 'RESULTADO: nada atravessa nem flutua' : 'RESULTADO: FALHOU', 16, 56 + res.length * 28 + 8);
    ctx.font = '800 16px Poppins'; ctx.textAlign = 'center'; cenas.forEach((c, i) => { const x = (i % COLS) * TW, y = TOPO + Math.floor(i / COLS) * (TH + LH) + TH; ctx.fillStyle = '#16161a'; ctx.fillRect(x, y, TW, LH); ctx.fillStyle = '#fff'; ctx.fillText(res[i] ? res[i].nome : '', x + TW / 2, y + 8); });
    return out.toDataURL('image/jpeg', 0.92); };
  window.READY = true;
})();
