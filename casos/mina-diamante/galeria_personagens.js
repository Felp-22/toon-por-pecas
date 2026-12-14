/* Galeria dos personagens: cada par = recorte da referência (esquerda) × nosso (direita).
   Lote 1 (takes 2 a 5): pagina=casos/mina-diamante/galeria_personagens.html
   Lote 2 (takes 6 a 52): pagina=casos/mina-diamante/galeria_personagens.html?t06 (personagens e animais novos, figurinos, poses e expressões)
   Rodar: PORTA=8767 node nucleo/quadro.mjs pagina=... w=1 h=1 t=0 saida=/tmp/galp */
import { THREE, aplicarEstilo, box } from '../../nucleo/core.js';
import * as A from './pecas.js';
import * as P from './pecas_personagens.js';
import { TOON } from './estilo.js';
aplicarEstilo(TOON);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/* close: pagina=...galeria_personagens.html?close15.13.14x2.4 (quadros 15, 13, 14 em escala 2,4) */
const CL = location.search.match(/close([\d.]+)x([\d.]+)/); const ESC = CL ? +CL[2] : 1; const PAIRS = 3, TW = 300 * ESC, TH = 450 * ESC, LH = 44;

/* Folha de personagem [I-16]: só personagens (frente, três quartos, costas), poses-chave paradas e expressões.
   Nenhuma ação: nada de objeto sendo usado nem contato entre personagens (isso é da Atuação). */
const MAO_BAIXO = [0, 0, Math.PI];
const ladrao = (o = {}) => P.ladrao(o); /* o mesmo ladrão que as outras galerias e os takes usam */
const corpo = (alvoY = 1.05, d = 4.3, fov = 34) => [[0.0, 1.2, d], [0, alvoY, 0], fov];
const rosto = (y = 1.9) => [[0.0, y + 0.02, 1.75], [0, y - 0.08, 0], 36];
const vista = (obj, ry, s) => { obj.rotation.y = ry; s.add(obj); return obj; };
/* pose de contato do passo: pés no máximo da passada, braços opostos (balanço medido na referência) */
function passo(m) { const u = m.userData; const p = P.passada(0, { passo: 0.4, balanco: 0.75, tornozelo: 0.121, quadrilX: 0.15, ombroX: 0.28, ombro: 1.46, braco: 0.64 });
  u.legs(p.pe, p.pd); u.root.position.y = -0.06; u.arms(p.pulsoE, p.pulsoD, MAO_BAIXO, [0, 0, Math.PI]); }
/* pé +x apoiado num caixote de 0,5: coxa subindo de leve, canela vertical, joelho bem à frente do colete; mãos livres */
function peNoCaixote(m, s) { const u = m.userData; const c = A.crate(0.5); c.position.set(0.14, 0, 0.56); s.add(c); /* bico comprido: pé inteiro no tampo */
  u.legs([0.14, 0.5 / u.escala + 0.121, 0.5], [-0.14, 0.122, -0.05]); u.tronco(0.14, -0.1, 0.02); u.cabeca(0.2, -0.1, 0);
  u.arms([0.4, 1.02, 0.22], [-0.36, 0.95, 0.12], [0.3, 0, Math.PI], [0.2, 0, Math.PI]); }

const SEM = ' (ref.: só de costas)';
const items = [
  ['ladrão: frente', 'ladrao_frente', (s) => { vista(ladrao(), 0, s); return { cam: corpo() }; }],
  ['ladrão: três quartos', 'ladrao_34', (s) => { vista(ladrao(), 0.75, s); return { cam: corpo() }; }],
  ['ladrão: costas', 'ladrao_costas', (s) => { vista(ladrao(), Math.PI, s); return { cam: corpo() }; }],
  ['guarda: frente', 'guarda_rosto', (s) => { vista(P.guarda(), 0, s); return { cam: corpo(1.2, 4.8) }; }],
  ['guarda: três quartos', 'guarda_corpo', (s) => { vista(P.guarda(), -0.9, s); return { cam: corpo(1.2, 4.8) }; }],
  ['guarda: costas', 'guarda_costas', (s) => { vista(P.guarda(), Math.PI, s); return { cam: corpo(1.2, 4.8) }; }],
  ['trab. marrom: frente' + SEM, 'marrom', (s) => { vista(P.trabalhadorMarrom(), 0, s); return { cam: corpo() }; }],
  ['trab. marrom: três quartos', 'marrom', (s) => { vista(P.trabalhadorMarrom(), Math.PI - 0.75, s); return { cam: corpo() }; }],
  ['trab. marrom: costas', 'marrom_costas', (s) => { vista(P.trabalhadorMarrom(), Math.PI, s); return { cam: corpo() }; }],
  ['trab. branco: frente' + SEM, 'branco', (s) => { vista(P.trabalhadorBranco(), 0, s); return { cam: corpo() }; }],
  ['trab. branco: três quartos', 'branco', (s) => { vista(P.trabalhadorBranco(), Math.PI - 0.6, s); return { cam: corpo() }; }],
  ['trab. branco: costas', 'branco_costas', (s) => { vista(P.trabalhadorBranco(), Math.PI, s); return { cam: corpo() }; }],
  ['pose: em pé', 'ladrao_frente', (s) => { vista(ladrao(), 0, s); return { cam: [[0.4, 0.75, 4.0], [0, 1.05, 0], 34] }; }],
  ['pose: passo (contato)', 'andando_costas', (s) => { const m = vista(ladrao(), Math.PI, s); passo(m); return { cam: [[-1.3, 1.15, 3.5], [0, 0.95, 0], 36] }; }],
  ['pose: pé no caixote', 'pe_caixote', (s) => { const m = ladrao(); s.add(m); peNoCaixote(m, s); return { cam: [[0.75, 0.78, 1.75], [0.12, 1.0, 0.3], 52] }; }],
  ['pose: braços em T', 'bracos_t', (s) => { const m = vista(ladrao(), 0, s); m.userData.arms([0.9, 1.48, 0.03], [-0.9, 1.48, 0.03], [0, 0, -Math.PI / 2], [0, 0, Math.PI / 2]); return { cam: [[0.45, 1.45, 4.4], [0, 1.15, 0], 40] }; }], /* aberto o bastante para as duas luvas caberem inteiras [I-05] */
  ['pose: descalço em pé', 'descalco_corpo', (s) => { const m = ladrao({ descalco: true }); s.add(m); return { cam: [[0.3, 1.25, 3.8], [0, 1.0, 0], 36] }; }],
  ['ladrão: neutro', 'ladrao_neutro', (s) => { const m = vista(ladrao(), 0, s); m.userData.boca(0, -1, 0); return { cam: rosto() }; }],
  ['ladrão: sorriso', 'ladrao_sorriso', (s) => { const m = vista(ladrao(), 0, s); m.userData.boca(0, 1, 0); return { cam: rosto() }; }],
  ['ladrão: sorriso de canto', 'sorriso', (s) => { const m = vista(ladrao(), 0, s); m.userData.boca(0, 1, 1); m.userData.cabeca(0, 0.06, 0.03); return { cam: rosto() }; }],
  ['ladrão: boca aberta', 'boca_aberta', (s) => { const m = vista(ladrao(), 0, s); m.userData.boca(0.85, 0, 0); m.userData.olhar(0, 0.2); return { cam: rosto() }; }],
  ['guarda: neutro', 'guarda_rosto', (s) => { vista(P.guarda(), 0, s); return { cam: rosto(2.1) }; }],
  ['guarda: olhos fechados', 'guarda_olhos_fechados', (s) => { const g = vista(P.guarda(), -0.9, s); g.userData.olhos(1); g.userData.cabeca(0.12, 0, 0); return { cam: [[0.0, 2.15, 1.8], [0, 2.05, 0], 36] }; }],
];


/* ---------- lote 2: takes 6 a 52 ---------- */
const LF = (o = {}) => P.ladraoFigurino(o);
const banco = (s, h = 0.48, z = -0.05) => { const b = box(0.62, h, 0.55, '#9ea7b1', { parent: s, pos: [0, h / 2, z], r: 0.02 }); return b; }; /* apoio neutro para as poses sentadas */
const sentadoLadrao = (m) => { const u = m.userData; P.sentar(m, 0.48); u.arms([0.25, 1.16, 0.36], [-0.25, 1.16, 0.36], [-1.45, 0, 0], [-1.45, 0, 0]); };
const sentadoBoneco = (m, mesa = false) => { const u = m.userData; P.sentar(m, 0.48); const y = mesa ? 1.2 : 1.02, z = mesa ? 0.5 : 0.42; u.arms([0.24, y, z], [-0.24, y, z], [0, 1, 0.2], [0, 1, 0.2]); };
const DIM_GUARDA = { passo: 0.4, balanco: 0.75, tornozelo: 0.1, quadrilX: 0.13, ombroX: 0.255, ombro: 1.55, braco: 0.66 };
const pomboCam = (d = 1.25, y = 0.24) => [[0, y + 0.08, d], [0, y, 0], 34];
const DE_LADO = ' (ref.: de lado)', SO_COSTAS = ' (ref.: só de costas)';
const items2 = [
  ['ladrão macacão: frente' + DE_LADO, 'pers_macacao_lado', (s) => { vista(LF({ figurino: 'macacao' }), 0, s); return { cam: corpo() }; }],
  ['ladrão macacão: três quartos', 'pers_macacao_lado', (s) => { vista(LF({ figurino: 'macacao' }), 0.9, s); return { cam: corpo() }; }],
  ['ladrão macacão: costas' + DE_LADO, 'pers_macacao_lado', (s) => { vista(LF({ figurino: 'macacao' }), Math.PI, s); return { cam: corpo() }; }],
  ['ladrão terno: frente', 'pers_terno_frente', (s) => { vista(LF({ figurino: 'terno' }), 0, s); return { cam: corpo() }; }],
  ['ladrão terno: três quartos', 'pers_terno_corpo', (s) => { vista(LF({ figurino: 'terno' }), -0.6, s); return { cam: corpo() }; }],
  ['ladrão terno: costas' + DE_LADO, 'pers_terno_corpo', (s) => { vista(LF({ figurino: 'terno' }), Math.PI, s); return { cam: corpo() }; }],
  ['amigo: frente', 'pers_amigo_corpo', (s) => { vista(P.amigo(), 0, s); return { cam: corpo() }; }],
  ['amigo: três quartos', 'pers_amigo_34', (s) => { vista(P.amigo(), 0.7, s); return { cam: corpo() }; }],
  ['amigo: costas' + DE_LADO, 'pers_amigo_corpo', (s) => { vista(P.amigo(), Math.PI, s); return { cam: corpo() }; }],
  ['comprador idoso: frente' + SO_COSTAS, 'pers_idoso_costas', (s) => { vista(P.compradorIdoso(), 0, s); return { cam: corpo() }; }],
  ['comprador idoso: três quartos' + SO_COSTAS, 'pers_idoso_costas', (s) => { vista(P.compradorIdoso(), 0.8, s); return { cam: corpo() }; }],
  ['comprador idoso: costas', 'pers_idoso_costas', (s) => { vista(P.compradorIdoso(), Math.PI, s); return { cam: corpo() }; }],
  ['comprador chapéu-coco: frente', 'pers_coco_corpo', (s) => { vista(P.compradorCoco(), 0, s); return { cam: corpo() }; }],
  ['comprador chapéu-coco: três quartos', 'pers_coco_corpo', (s) => { vista(P.compradorCoco(), -0.7, s); return { cam: corpo() }; }],
  ['comprador chapéu-coco: costas' + SO_COSTAS.replace('só de costas', 'sem costas'), 'pers_coco_corpo', (s) => { vista(P.compradorCoco(), Math.PI, s); return { cam: corpo() }; }],
  ['guarda com distintivo: frente', 'pers_guarda_distintivo', (s) => { vista(P.guarda({ distintivo: true }), 0, s); return { cam: corpo(1.2, 4.8) }; }],
  ['pombo: de lado', 'pers_pombo_mao', (s) => { vista(P.pombo(), Math.PI / 2, s); return { cam: pomboCam() }; }],
  ['pombo: frente', 'pers_pombo_pe', (s) => { vista(P.pombo(), 0, s); return { cam: pomboCam() }; }],
  ['pombo: costas (três quartos)', 'pers_pombo_pe', (s) => { vista(P.pombo(), Math.PI * 0.8, s); return { cam: pomboCam() }; }],
  ['pose: sentado (lado)', 'pers_ladrao_sentado_lado', (s) => { const m = vista(LF(), -1.1, s); banco(s); sentadoLadrao(m); return { cam: [[0.3, 1.1, 3.9], [0, 0.85, 0], 36] }; }],
  ['pose: sentado (costas)', 'pers_ladrao_sentado_costas', (s) => { const m = vista(LF(), Math.PI - 0.5, s); banco(s); sentadoLadrao(m); return { cam: [[0.3, 1.3, 3.6], [0, 0.85, 0], 36] }; }],
  ['pose: sentado (frente)', 'pers_ladrao_sentado_tambor', (s) => { const m = vista(LF(), 0, s); banco(s); sentadoLadrao(m); return { cam: [[0.2, 1.0, 3.8], [0, 0.85, 0], 36] }; }],
  ['pose: mão na barriga, sorriso', 'pers_ladrao_barriga', (s) => { const m = vista(LF(), 0, s); const u = m.userData; P.poseLadrao.barriga(m); u.boca(0, 1, 0); return { cam: [[0, 1.6, 2.6], [0, 1.42, 0], 36] }; }],
  ['pose: indicador em pé, sorriso', 'pers_ladrao_indicador', (s) => { const m = vista(LF(), 0, s); const u = m.userData; P.poseLadrao.indicador(m); u.boca(0, 1, 0); return { cam: [[0, 1.35, 3.6], [0, 1.25, 0], 36] }; }],
  ['pose: mãos para cima (susto)', 't26_redoma', (s) => { const m = vista(LF(), 0, s); const u = m.userData; P.poseLadrao.susto(m); u.boca(0.85, 0, 0); return { cam: [[0, 1.45, 3.4], [0, 1.3, 0], 36] }; }],
  ['pose: terno, mãos juntas no peito', 't44_porta_lambri', (s) => { const m = vista(LF({ figurino: 'terno' }), 0, s); const u = m.userData; P.poseLadrao.maosNoPeito(m); u.boca(0, 1, 0); return { cam: [[0, 1.4, 3.6], [0, 1.2, 0], 36] }; }],
  ['pose: andando de cabeça baixa', 'pers_ladrao_cabeca_baixa', (s) => { const m = vista(LF(), -1.2, s); passo(m); m.userData.tronco(0.12, 0, 0); m.userData.cabeca(0.45, 0, 0); m.userData.olhar(0, -0.6); return { cam: [[0.3, 1.25, 3.8], [0, 0.95, 0], 36] }; }],
  ['pose: macacão agachado', 'pers_macacao_agachado', (s) => { const m = vista(LF({ figurino: 'macacao' }), -1.3, s); P.agachar(m); /* na ponta dos pés: com o calcanhar no chão o cano da bota alta entraria no chão */ return { cam: [[0.2, 1.0, 4.4], [0, 0.85, 0], 36] }; }],
  ['pose: macacão deitado de costas', 'pers_macacao_deitado', (s) => { const m = LF({ figurino: 'macacao' }); s.add(m); m.position.z = 0.75; P.deitarDeCostas(m); return { cam: [[4.3, 1.85, -0.4], [0, 0.3, -0.42], 40] }; }],
  ['pose: terno sentado, lupa', 'pers_terno_lupa', (s) => { const m = vista(LF({ figurino: 'terno' }), 0, s); banco(s); const u = m.userData; P.sentar(m, 0.48); u.arms([0.1, 1.24, 0.42], [-0.22, 1.1, 0.42], [-1.2, 0, 0.3], [-1.35, 0, 0]); u.lupa(); u.boca(0, 1, 1); return { cam: [[0, 1.3, 2.7], [0, 1.1, 0], 36] }; }],
  ['pose: guarda andando (contato)', 'pers_guarda_andando', (s) => { const g = vista(P.guarda({ distintivo: true }), -1.2, s); const u = g.userData; const p = P.passada(0, DIM_GUARDA); u.legs(p.pe, p.pd); u.root.position.y = -0.05; u.arms(p.pulsoE, p.pulsoD); return { cam: [[0.3, 1.3, 4.6], [0, 1.1, 0], 36] }; }],
  ['pose: guarda, indicador levantado ("não"), sério', 'pers_guarda_aceno', (s) => { const g = vista(P.guarda({ distintivo: true }), 0, s); const u = g.userData; u.arms([0.58, 1.84, 0.12], [-0.33, 0.95, 0.06], [-1, 0, 0.35], undefined, [1, -0.35, 0.3]); u.apontar('E'); u.boca(0, -1.3, 0); return { cam: [[0.25, 1.75, 3.4], [0.1, 1.5, 0], 36] }; }],
  ['pose: guarda mão estendida, palma para cima', 'pers_guarda_palma', (s) => { const g = vista(P.guarda({ distintivo: true }), 0, s); const u = g.userData; u.arms([0.33, 0.95, 0.06], [-0.22, 1.32, 0.5], undefined, [0.25, 1, 0], undefined, [-0.6, -0.6, -0.5]); u.mao('D', 0); u.boca(0, 1, 0); return { cam: [[-0.2, 2.35, 3.2], [-0.05, 1.5, 0], 36] }; }],
  ['pose: amigo punho fechado, mão no peito', 'pers_amigo_34', (s) => { const m = vista(P.amigo(), 0.7, s); const u = m.userData; u.arms([0.27, 1.4, 0.4], [-0.04, 1.3, 0.38], [-0.3, 0, 1], [0.3, 0, 1]); u.mao('E', 1); u.mao('D', 0.4); u.boca(0, 1, 0); return { cam: [[0, 1.45, 3.2], [0, 1.3, 0], 36] }; }],
  ['pose: comprador idoso sentado (costas)', 'pers_idoso_costas', (s) => { const m = vista(P.compradorIdoso(), Math.PI - 0.3, s); banco(s); sentadoBoneco(m, true); return { cam: [[0.2, 2.1, 2.8], [0, 1.2, 0], 36] }; }],
  ['pose: comprador chapéu-coco sentado', 'pers_coco_corpo', (s) => { const m = vista(P.compradorCoco(), -0.3, s); banco(s); sentadoBoneco(m, true); return { cam: [[0.2, 1.5, 3.2], [0, 1.1, 0], 36] }; }],
  ['pose: pombo asas para cima (pouso)', 'pers_pombo_asas', (s) => { const m = vista(P.pombo(), 0.3, s); m.userData.asas(1, 1.25); return { cam: pomboCam(1.6, 0.3) }; }],
  ['pose: pombo voando', 'pers_pombo_voando', (s) => { const m = vista(P.pombo(), 0.5, s); const u = m.userData; u.root.position.y = 0.2; u.asas(1, 0.35); u.pernas(1); u.corpo(0.3); return { cam: pomboCam(1.7, 0.42) }; }],
  ['ladrão: triste', 'pers_ladrao_triste', (s) => { const m = vista(LF(), 0, s); const u = m.userData; u.boca(0, -1.6, 0); u.olhar(0, -0.7); u.cabeca(0.18, 0, 0); return { cam: rosto(1.86) }; }],
  ['ladrão terno: susto e gota de suor', 'pers_susto_gota', (s) => { const m = vista(LF({ figurino: 'terno' }), 0, s); const u = m.userData; u.boca(0.85, 0, 0); u.gota(); return { cam: rosto(1.92) }; }],
  ['ladrão terno: lupa e sorriso de canto', 'pers_terno_lupa', (s) => { const m = vista(LF({ figurino: 'terno' }), -0.25, s); const u = m.userData; u.lupa(); u.boca(0, 1, 1); return { cam: rosto(1.92) }; }],
  ['amigo: sorriso', 'pers_amigo_34', (s) => { const m = vista(P.amigo(), 0.5, s); m.userData.boca(0, 1, 0); return { cam: rosto(1.92) }; }],
  ['comprador chapéu-coco: rosto', 'pers_coco_rosto', (s) => { vista(P.compradorCoco(), 0, s); return { cam: [[0.12, 1.95, 1.3], [0.04, 1.88, 0], 34] }; }],
  ['guarda: falando (boca aberta)', 'pers_guarda_palma', (s) => { const g = vista(P.guarda({ distintivo: true }), 0, s); g.userData.boca(0.55, 0, 0); return { cam: rosto(2.1) }; }],
  ['guarda: sorrindo', 'pers_guarda_palma', (s) => { const g = vista(P.guarda({ distintivo: true }), 0, s); g.userData.boca(0, 1.7, 0); return { cam: rosto(2.1) }; }],
  ['guarda: sério (boca para baixo)', 'pers_guarda_aceno', (s) => { const g = vista(P.guarda({ distintivo: true }), 0, s); g.userData.boca(0, -1.3, 0); return { cam: rosto(2.1) }; }],
];
if (location.search.includes('t06')) { items.length = 0; items.push(...items2); }

/* ---------- render ---------- */
const SO = CL ? CL[1].split('.').map(Number) : []; if (SO.length) { const keep = SO.map(i => items[i - 1]); items.length = 0; items.push(...keep); }
const N = items.length, ROWS = Math.ceil(N / PAIRS), W = PAIRS * TW * 2, H = ROWS * (TH + LH);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setScissorTest(true);
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d');
const carregar = (n) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = `./referencia/recortes/${n}.png`; });
(async () => {
  const f = new FontFace('Poppins', 'url(/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2)', { weight: '800' }); await f.load(); document.fonts.add(f);
  const refs = await Promise.all(items.map(it => carregar(it[1])));
  const tiles = items.map(([name, , mk]) => {
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#e9eef2');
    scene.add(new THREE.HemisphereLight('#ffffff', '#b9a48e', 1.5));
    const sun = new THREE.DirectionalLight('#fff4e2', 2.0); sun.position.set(4, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); sun.shadow.bias = -0.0005; scene.add(sun);
    const gnd = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.2 })); gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; scene.add(gnd);
    const r = mk(scene); const [p, a, fov] = r.cam; const cam = new THREE.PerspectiveCamera(fov, TW / TH, 0.02, 200); cam.position.set(...p); cam.lookAt(...a);
    return { name, scene, cam };
  });
  window.frame = () => {
    ctx.fillStyle = '#16161a'; ctx.fillRect(0, 0, W, H);
    tiles.forEach((t, i) => { const cx = (i % PAIRS) * TW * 2 + TW, cy = Math.floor(i / PAIRS) * (TH + LH); const y = H - cy - TH; renderer.setViewport(cx, y, TW, TH); renderer.setScissor(cx, y, TW, TH); renderer.render(t.scene, t.cam); });
    ctx.drawImage(renderer.domElement, 0, 0);
    tiles.forEach((t, i) => { const x0 = (i % PAIRS) * TW * 2, y0 = Math.floor(i / PAIRS) * (TH + LH);
      ctx.fillStyle = '#2a2a30'; ctx.fillRect(x0, y0, TW, TH); const im = refs[i];
      if (im) { const k = Math.min(TW / im.width, TH / im.height); const w = im.width * k, h = im.height * k; ctx.drawImage(im, x0 + (TW - w) / 2, y0 + (TH - h) / 2, w, h); }
      ctx.fillStyle = '#16161a'; ctx.fillRect(x0, y0 + TH, TW * 2, LH); ctx.fillStyle = '#fff'; ctx.font = '800 19px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(`${i + 1}. ${t.name}`, x0 + TW, y0 + TH + LH / 2); ctx.font = '800 13px Poppins'; ctx.fillStyle = '#ffd34d'; ctx.fillText('REFERÊNCIA', x0 + 52, y0 + 14); ctx.fillText('NOSSO', x0 + TW + 34, y0 + 14);
      ctx.strokeStyle = '#16161a'; ctx.lineWidth = 4; ctx.strokeRect(x0, y0, TW * 2, TH); ctx.beginPath(); ctx.moveTo(x0 + TW, y0); ctx.lineTo(x0 + TW, y0 + TH); ctx.stroke(); });
    return out.toDataURL('image/jpeg', 0.92);
  };
  window.READY = true;
})();
