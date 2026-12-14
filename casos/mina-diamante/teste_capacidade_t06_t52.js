/* Teste de capacidade [I-16] dos personagens e animais dos takes 6 a 52 (para o Revisor, fora da folha de personagem).
   Confere, com números, que a geometria permite as poses e ações das fichas sem nada atravessar nem flutuar.
   Critérios (rodada 2, correções 1 e 2 do Revisor):
   - CONTATO (encostar): folga de 0 a 0,5 cm, dos dois lados: nem dentro, nem flutuando.
   - FOLGA (não encostar): distância maior que 0.
   - Toda medida conta os pontos que entraram na conta; se nenhum ponto foi medido, a medida FALHA (nunca vira verde).
   - Distância até o tronco e o colete: distância real até a superfície do sólido torneado (solidoTorneado em
     pecas_personagens.js), com a transformação atual, sem faixa de altura; vértices de todas as malhas, sem amostragem.
   Casos: sentados (ladrão listrado e de terno, comprador idoso, comprador de chapéu-coco; takes 10, 11, 16, 38, 42, 45 a 50,
   52); agachado e deitado de costas (macacão, takes 32 e 33); mão na barriga (take 6), indicador (take 41), mãos para cima
   (take 26) e mãos juntas no peito (take 44); pombo (takes 22 a 25); amigo (take 12).
   As poses vêm de pecas_personagens.js (sentar, agachar, deitarDeCostas, poseLadrao), as mesmas da folha.
   Rodar: PORTA=8767 node nucleo/quadro.mjs pagina=casos/mina-diamante/teste_capacidade_t06_t52.html w=1 h=1 t=0 saida=/tmp/cap2 */
import { THREE, aplicarEstilo, box } from '../../nucleo/core.js';
import * as P from './pecas_personagens.js';
import { TOON } from './estilo.js';
aplicarEstilo(TOON);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cm = (v) => (isFinite(v) ? ((Math.round(v * 1000) / 10) + 0).toFixed(1) : '—'); /* + 0: sem '-0.0' */
const CONTATO = [0, 0.005];
/* uma medida: valor (m), pontos medidos, tipo ('contato' | 'folga') */
const medida = (rotulo, v, n, tipo) => { const ok = n > 0 && isFinite(v) && (tipo === 'contato' ? v >= CONTATO[0] - 5e-5 && v <= CONTATO[1] : v > 0);
  return { ok, txt: n > 0 ? `${rotulo} ${cm(v)} cm` : `${rotulo}: NENHUM PONTO MEDIDO` }; };
/* tubo de membro (TubeGeometry): distância assinada até a superfície (negativa = dentro) */
function distTubo(pt, m) { const Pm = m.geometry.parameters; if (!Pm || !Pm.path) return Infinity; const loc = m.worldToLocal(pt.clone()); let best = Infinity; const s = m.getWorldScale(V()).x;
  for (let i = 0; i <= 120; i++) { const c = Pm.path.getPointAt(i / 120); best = Math.min(best, loc.distanceTo(c) - Pm.radius); } return best * s; }
/* min de f sobre pontos, contando quantos entraram */
const minPor = (pts, f) => { let v = Infinity, n = 0; for (const q of pts) { const d = f(q); if (d === null) continue; n++; v = Math.min(v, d); } return [v, n]; };
const res = []; const cenas = [];
const caso = (nome, s, ms, cam) => { res.push({ nome, ok: ms.every(x => x.ok), txt: `${nome}: ` + ms.map(x => (x.ok ? '' : '[!] ') + x.txt).join(' · ') }); cenas.push({ s, cam }); };
const cena = () => { const s = new THREE.Scene(); s.background = new THREE.Color('#e9eef2'); s.add(new THREE.HemisphereLight('#ffffff', '#b9a48e', 1.5)); const d = new THREE.DirectionalLight('#fff4e2', 1.8); d.position.set(4, 9, 7); s.add(d); return s; };
const H = 0.48; /* altura do assento */
const assento = (s) => box(0.62, H, 0.55, '#9ea7b1', { parent: s, pos: [0, H / 2, -0.05], r: 0.02 });
const tudo = (o) => P.pontosEm(o);
function sentadoTeste(nome, m, ladrao) { const s = cena(); s.add(m); assento(s); const u = m.userData; P.sentar(m, H);
  if (ladrao) u.arms([0.25, 1.16, 0.36], [-0.25, 1.16, 0.36], [-1.45, 0, 0], [-1.45, 0, 0]); else u.arms([0.24, 1.2, 0.5], [-0.24, 1.2, 0.5], [0, 1, 0.2], [0, 1, 0.2]);
  s.updateMatrixWorld(true);
  const pts = tudo(m); const [sola, ns] = minPor(pts, q => q.y);
  const [coxa, nc] = minPor(u.pernas.flatMap(tudo), q => (q.z < 0.2 && q.z > -0.3 && Math.abs(q.x) < 0.31) ? q.y - H : null);
  const mm = ladrao ? u.luvas : u.maos.map(x => x.g); const [maos, nm] = minPor(mm.flatMap(tudo), q => Math.min(...u.pernas.map(p => distTubo(q, p))));
  caso(nome, s, [medida('sola no chão', sola, ns, 'contato'), medida('coxa no assento', coxa, nc, 'contato'), medida('mãos × coxas', maos, nm, 'folga')], [[2.6, 1.3, 2.4], [0, 0.8, 0]]); }
sentadoTeste('ladrão sentado', P.ladraoFigurino(), true);
sentadoTeste('ladrão de terno sentado', P.ladraoFigurino({ figurino: 'terno' }), true);
sentadoTeste('comprador idoso sentado', P.compradorIdoso(), false);
sentadoTeste('comprador chapéu-coco sentado', P.compradorCoco(), false);
/* agachado (macacão): sola no chão; coxa × tronco, a partir de 22 cm da junta do quadril (a coxa nasce dentro do quadril); luvas × coxas */
{ const s = cena(); const m = P.ladraoFigurino({ figurino: 'macacao' }); s.add(m); const u = m.userData; P.agachar(m); s.updateMatrixWorld(true);
  const [y, ny] = minPor(tudo(m), q => q.y); const f = P.corpo(u); const quad = u.pecas.quadris.map(h => h.getWorldPosition(V()));
  const [coxa, nc] = minPor(u.pernas.flatMap(tudo), q => Math.min(...quad.map(h => h.distanceTo(q))) > 0.22 ? f(q) : null);
  const [lv, nl] = minPor(u.luvas.flatMap(tudo), q => Math.min(...u.pernas.map(p => distTubo(q, p))));
  caso('macacão agachado', s, [medida('sola no chão', y, ny, 'contato'), medida('coxa × tronco', coxa, nc, 'folga'), medida('luvas × coxas', lv, nl, 'folga')], [[2.9, 1.3, 2.6], [0, 0.85, 0]]); }
/* deitado de costas (macacão): costas, solas e luva do braço ao longo do corpo no chão; luva no peito encostada; nada abaixo do chão */
{ const s = cena(); const m = P.ladraoFigurino({ figurino: 'macacao' }); s.add(m); const u = m.userData; P.deitarDeCostas(m); s.updateMatrixWorld(true);
  const [y, ny] = minPor(tudo(m), q => q.y); const [c, nc] = minPor(tudo(u.pecas.tor), q => q.y);
  const [b, nb] = minPor(u.botas.flatMap(tudo), q => q.y); const [lg, nl] = minPor(tudo(u.luvas[0]), q => q.y);
  const [pe, np] = [P.folgaAoCorpo(u, u.luvas[1]), tudo(u.luvas[1]).length];
  caso('macacão deitado', s, [medida('ponto mais baixo', y, ny, 'contato'), medida('costas no chão', c, nc, 'contato'), medida('solas no chão', b, nb, 'contato'), medida('luva no chão', lg, nl, 'contato'), medida('luva no peito', pe, np, 'contato')], [[3.9, 1.6, -1.0], [0, 0.25, -1.0]]); }
/* ladrão em pé: mão na barriga (contato com o colete, observação 1), indicador, susto, mãos juntas no peito (folga do corpo) */
for (const [nome, pose, tipo] of [['mão na barriga', 'barriga', 'contato'], ['indicador em pé', 'indicador', 'folga'], ['mãos para cima (susto)', 'susto', 'folga'], ['mãos juntas no peito', 'maosNoPeito', 'folga']]) {
  const s = cena(); const m = P.ladraoFigurino(pose === 'maosNoPeito' ? { figurino: 'terno' } : {}); s.add(m); const u = m.userData; P.poseLadrao[pose](m); s.updateMatrixWorld(true);
  const ms = []; if (tipo === 'contato') ms.push(medida('luva +x × colete', P.folgaAoCorpo(u, u.luvas[1]), tudo(u.luvas[1]).length, 'contato'), medida('luva -x × corpo', P.folgaAoCorpo(u, u.luvas[0]), tudo(u.luvas[0]).length, 'folga'));
  else ms.push(...u.luvas.map((l, i) => medida(`luva ${i ? '+x' : '-x'} × corpo`, P.folgaAoCorpo(u, l), tudo(l).length, 'folga')));
  caso(nome, s, ms, [[0.6, 1.5, 2.6], [0, 1.25, 0]]); }
/* pombo: de pé no chão; pega na perna; cabe sobre a luva */
{ const s = cena(); const m = P.pombo(); s.add(m); s.updateMatrixWorld(true); const [y, ny] = minPor(tudo(m), q => q.y); const pg = m.userData.pega.getWorldPosition(V());
  const bb = new THREE.Box3(); for (const me of P.malhasVisiveis(m)) if (me.geometry.type === 'CapsuleGeometry') bb.expandByObject(me); const larg = bb.max.x - bb.min.x;
  const l = P.ladraoFigurino(); const lb = new THREE.Box3().setFromObject(l.userData.luvas[0]); const luva = (lb.max.x - lb.min.x);
  caso('pombo', s, [medida('pés no chão', y, ny, 'contato'), { ok: pg.y > 0 && pg.y < 0.12, txt: `pega do fio a ${cm(pg.y)} cm (na perna)` }, { ok: larg < luva * 1.6, txt: `largura dos pés ${cm(larg)} cm × luva do ladrão ${cm(luva)} cm` }], [[0.9, 0.45, 0.9], [0, 0.22, 0]]); }
/* amigo: pega da mão direita na frente do peito, mão fora do tronco */
{ const s = cena(); const m = P.amigo(); s.add(m); const u = m.userData; u.arms([0.27, 1.4, 0.4], [-0.04, 1.3, 0.38], [-0.3, 0, 1], [0.3, 0, 1]); u.mao('D', 0.55); s.updateMatrixWorld(true); const pg = u.maos[0].pega.getWorldPosition(V());
  caso('amigo', s, [{ ok: pg.z > 0.15, txt: `pega da mão direita ${cm(pg.z)} cm à frente` }, medida('mão × tronco', P.folgaAoCorpo(u, u.maos[0].g), tudo(u.maos[0].g).length, 'folga')], [[0.8, 1.6, 2.4], [0, 1.3, 0]]); }
const OK = res.every(r => r.ok);
console.error('CAPACIDADE ' + (OK ? 'OK' : 'FALHOU') + ' | ' + res.map(r => (r.ok ? '' : '[FALHOU] ') + r.txt).join(' | '));
/* desenho: textos no topo e uma vista de cada caso */
const TW = 360, TH = 420, LH = 34, COLS = 6, TOPO = 60 + res.length * 28 + 50; const W = TW * COLS, ROWS = Math.ceil(cenas.length / COLS), Ht = TOPO + ROWS * (TH + LH);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, Ht); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setScissorTest(true);
const out = document.createElement('canvas'); out.width = W; out.height = Ht; document.body.appendChild(out); const ctx = out.getContext('2d');
(async () => {
  const fo = new FontFace('Poppins', 'url(/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2)', { weight: '800' }); await fo.load(); document.fonts.add(fo);
  window.frame = () => { ctx.fillStyle = '#16161a'; ctx.fillRect(0, 0, W, Ht);
    cenas.forEach((c, i) => { const cam = new THREE.PerspectiveCamera(34, TW / TH, 0.01, 50); cam.position.set(...c.cam[0]); cam.lookAt(...c.cam[1]); const x = (i % COLS) * TW, y = TOPO + Math.floor(i / COLS) * (TH + LH); renderer.setViewport(x, Ht - y - TH, TW, TH); renderer.setScissor(x, Ht - y - TH, TW, TH); renderer.render(c.s, cam); });
    ctx.drawImage(renderer.domElement, 0, 0);
    ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#fff'; ctx.font = '800 24px Poppins'; ctx.fillText('Teste de capacidade: personagens e animais dos takes 6 a 52', 16, 14);
    ctx.font = '800 16px Poppins'; res.forEach((r, i) => { ctx.fillStyle = r.ok ? '#ffd34d' : '#ff5a5a'; ctx.fillText(r.txt, 16, 56 + i * 28); });
    ctx.font = '800 22px Poppins'; ctx.fillStyle = OK ? '#5be37a' : '#ff5a5a'; ctx.fillText(OK ? 'RESULTADO: nada atravessa nem flutua (contato: folga de 0 a 0,5 cm)' : 'RESULTADO: FALHOU', 16, 56 + res.length * 28 + 8);
    ctx.font = '800 16px Poppins'; ctx.textAlign = 'center'; cenas.forEach((c, i) => { const x = (i % COLS) * TW, y = TOPO + Math.floor(i / COLS) * (TH + LH) + TH; ctx.fillStyle = '#16161a'; ctx.fillRect(x, y, TW, LH); ctx.fillStyle = '#fff'; ctx.fillText(res[i] ? res[i].nome : '', x + TW / 2, y + 8); });
    return out.toDataURL('image/jpeg', 0.92); };
  window.READY = true;
})();
