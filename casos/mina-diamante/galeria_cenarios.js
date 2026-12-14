/* Galeria dos cenários e objetos dos takes 2 a 5: cada peça isolada (fundo neutro, sombra no chão) e cada
   ambiente montado, sempre AO LADO do recorte da referência (esquerda = referência, direita = nosso) [I-05, I-06].
   node nucleo/quadro.mjs pagina=casos/mina-diamante/galeria_cenarios.html w=1 h=1 t=0 saida=/tmp/galc */
import { THREE, aplicarEstilo } from '../../nucleo/core.js';
import * as A from './pecas.js';
import { TOON, FONTE } from './estilo.js';
aplicarEstilo(TOON);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PW = 400, PH = 400, AW = 396, AH = 704, LH = 46, COLS_P = 2, COLS_A = 2;

(async () => {
  const f = new FontFace(FONTE.nome, `url(${FONTE.url})`, { weight: String(FONTE.peso) }); await f.load(); document.fonts.add(f);
  const S = await import('./pecas_cenarios.js'); /* depois da fonte: as placas desenham texto em canvas */
  const ref = (n) => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = `./referencia/recortes/${n}.png`; });
  /* personagens só para escala (são do papel Elementos/personagens). O ladrão é o MESMO da folha de personagens
     (galeria_personagens.js: worker2 com botaAlta e pernaExtra 0,4, pose de descanso, braços baixos) [revisão fase A,
     correção 6]; se pecas_personagens.js passar a exportar ladrao(), usa o de lá. Sem personagem provisório:
     se um personagem não carregar, o erro aparece no console em vez de entrar um substituto errado. */
  let P = {}; try { P = await import('./pecas_personagens.js'); } catch (e) { console.error('personagens indisponíveis', e.message); }
  const MAO_BAIXO = [0, 0, Math.PI];
  const ladrao = (descalco = false) => { if (P.ladrao) return P.ladrao({ descalco });
    const m = A.worker2({ botaAlta: true, pernaExtra: 0.4, diamond: false }); const u = m.userData;
    if (descalco) { u.calcado('descalco'); u.legs([0.15, 0.122, 0], [-0.15, 0.122, 0]); } else { u.calcado('bota'); u.legs([0.17, 0.121, 0], [-0.17, 0.121, 0]); }
    u.arms([0.38, 0.84, 0.06], [-0.38, 0.84, 0.06], MAO_BAIXO, [0, 0, Math.PI]); return m; };
  const GENTE = { ladrao: () => ladrao(false), ladraoDescalco: () => ladrao(true), trabalhadorMarrom: () => P.trabalhadorMarrom(), trabalhadorBranco: () => P.trabalhadorBranco(), guarda: () => P.guarda() };
  const comPessoa = (scene, pos, ry, tipo) => { let w; try { w = GENTE[tipo](); } catch (e) { console.error(`personagem ${tipo} indisponível`, e.message); return null; } w.position.copy(pos); w.rotation.y = ry; scene.add(w); return w; };
  const escalaLadrao = ladrao().userData.escala; const opBota = { largo: true, k: escalaLadrao };

  /* peças isoladas: [rótulo, recorte, construtor, opções de câmera] */
  const pecas = [
    ['nuvem', 't02_nuvem', () => S.nuvem(), { bg: A.C.sky, dir: V(0, 0.05, 1), k: 1.9, semChao: true }],
    ['cone de trânsito', 't02_cone', () => { const g = new THREE.Group(); const a = S.coneTransito(); a.position.set(-0.35, 0, 0.2); const b = S.coneTransito(); b.position.set(0.45, 0, -0.5); g.add(a, b); return g; }, { bg: '#f2b778', dir: V(0.15, 0.32, 1), k: 2.2 }],
    ['prédio de chapa ondulada', 't02_predio', () => { const g = new THREE.Group(); const p = S.predioChapa(7, 8, 8); g.add(p); const s = S.silo(1.2, 6.5); s.position.set(-4.2, 0, -5.2); g.add(s); return g; }, { bg: A.C.sky, dir: V(-0.55, 0.25, 1), k: 1.9 }],
    ['caixote AMOSTRAS', 't02_caixote', () => S.caixoteTexto(0.62, 'AMOSTRAS'), { bg: '#f2b778', dir: V(-0.35, 0.75, 1), k: 2.6, rotY: 0.35 }],
    ['placa POSTO DE SEGURANÇA', 't03_placa', () => S.placaParede(), { bg: '#d3d5cc', dir: V(0.5, -0.12, 1), k: 1.35, semChao: true }],
    ['mesa de aço', 't03_mesa', () => S.mesaAco(), { bg: '#d3d5cc', dir: V(-0.85, 0.42, 1), k: 2.0 }],
    ['bandeja azul', 't03_bandeja', () => S.bandejaAzul(), { bg: '#d3d5cc', dir: V(-0.6, 0.55, 1), k: 2.4 }],
    ['postes de fila com corda', 't03_fila', () => S.filaComCorda([[-1.2, 0.3], [0.0, 0.3], [1.2, 0.3], [0.6, -1.3]], { ramos: [] }), { bg: '#d3d5cc', dir: V(0.45, 0.7, 1), k: 1.7 }],
    ['piso, faixa e parede', 't04_piso_parede', () => { const g = new THREE.Group(); const p = S.pisoLadrilho(5, 3, 0.5); p.position.z = 1.5; g.add(p); g.add(S.paredeDoisTons(5, 1.6, 1.15)); const fx = S.faixaChao(5); fx.position.z = 0.9; g.add(fx); return g; }, { bg: '#d3d5cc', dir: V(0.0, 0.32, 1), k: 1.05, alvo: V(0, 0.45, 1.2) }],
    ['rótulo REVISTA (2D, por cima do quadro)', 't03_rotulo', null, { rotulo: true }],
    ['linhas de mau cheiro', 't04_cheiro', () => { const g = new THREE.Group(); const c = S.linhasCheiro({ tempo: 0.9 }); c.position.set(0, 1.5, 0.3); g.add(c); g.userData.cheiro = c; return g; }, { bg: '#d3d5cc', pessoa: 'guarda', pessoaRy: -1.3, dir: V(0, 0.05, 1), k: 2.2, alvo: V(0, 2.05, 0), semChao: false }],
    ['botas soltas sobre a mesa', 't04_botas_mesa', () => { const g = new THREE.Group(); const w = S.paredeDoisTons(3, 1.6, 1.15); w.position.z = -0.45; g.add(w); const m = S.mesaAco(); g.add(m); const b = S.parDeBotas(opBota); b.position.copy(m.userData.pontoBotas); g.add(b); return g; }, { bg: '#d3d5cc', dir: V(0.3, 0.12, 1), k: 0.62, alvo: V(0.33, 1.08, -0.09) }],
    /* a meia nunca está no chão nos takes: na referência ela está erguida pela mão do guarda (meia_mao). Por isso
       sem chão e sem sombra, para ler como suspensa pela boca, em vez de flutuar 2 cm acima de um chão [revisão
       fase A r2, correção 4; I-07]. */
    ['meia branca (isolada, suspensa pela boca)', 'meia_mao', () => { const g = new THREE.Group(); const mm = S.meiaBranca(); mm.position.y = mm.userData.comp + 0.02; mm.rotation.z = 0.12; g.add(mm); return g; }, { bg: '#d3d5cc', dir: V(0.25, 0.15, 1), k: 2.2, semChao: true }],
    ['armários do vestiário', 't05_armarios', () => S.fileiraArmarios(4), { bg: '#d3d5cc', dir: V(0.05, 0.0, 1), k: 1.9 }],
    ['bancos (claro e de madeira; ref. 0,03 s e 0,58 s)', 't05_bancos', () => { const g = new THREE.Group(); const a = S.banco(1.7, { tampo: A.C.bancoClaro || '#c3c9d3', saia: '#b07d4e' }); a.position.x = -1.0; const b = S.banco(1.7, { tampo: '#b07d4e', faixa: '#e6352e' }); b.position.x = 1.0; g.add(a, b); return g; }, { bg: '#d3d5cc', dir: V(0.1, 0.35, 1), k: 1.25 }],
    ['placa SORRIA!', 't05_placa', () => S.placaSorria(), { bg: '#d3d5cc', dir: V(0, 0, 1), k: 2.3, semChao: true }],
  ];
  /* ambientes: [rótulo, recorte, montagem, marca da câmera, pessoas] */
  const ambientes = [
    ['t02 pátio (0 s)', 't02_ambiente', S.ambientePatio, 'camT02', (sc, m) => { comPessoa(sc, m.ladraoInicio.pos, 0, 'ladrao'); comPessoa(sc, m.segundoTrabalhador.pos, Math.PI * 0.9, 'trabalhadorMarrom'); }],
    ['t03 posto de segurança (0 s)', 't03_ambiente', S.ambientePostoSeguranca, 'camT03', (sc, m) => { comPessoa(sc, m.camisaMarrom.pos, Math.PI, 'trabalhadorMarrom'); comPessoa(sc, m.capaceteBranco.pos, Math.PI, 'trabalhadorBranco'); }],
    ['t04 posto, plano aberto (1,2 s)', 't04_ambiente', (sc) => S.ambientePostoSeguranca(sc, { botas: true, opBota }), 'camT04', (sc, m, amb) => { comPessoa(sc, m.ladrao.pos, 0, 'ladraoDescalco'); comPessoa(sc, m.guarda.pos, -Math.PI / 2 - 0.6, 'guarda'); const c = S.linhasCheiro({ tempo: 0.9 }); c.position.copy(m.guarda.pos).add(V(0.05, 1.6, 0.15)); sc.add(c); amb.cheiro = c; }],
    ['t05 vestiário (0,6 s)', 't05_ambiente', S.ambienteVestiario, 'camT05', (sc, m) => { comPessoa(sc, m.ladrao.pos, 0, 'ladrao'); }],
  ];

  /* cenas */
  const tiles = [];
  const luzGaleria = (scene) => { scene.add(new THREE.HemisphereLight('#ffffff', '#b9a48e', 1.5)); const sun = new THREE.DirectionalLight('#fff4e2', 2.0); sun.position.set(5, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); scene.add(sun); };
  let y = 0;
  for (let i = 0; i < pecas.length; i++) {
    const [nome, rn, mk, op] = pecas[i]; const col = i % COLS_P, row = Math.floor(i / COLS_P); const x0 = col * PW * 2, y0 = row * (PH + LH);
    const t = { nome, img: await ref(rn), x: x0, y: y0, w: PW, h: PH, rotulo: op.rotulo };
    if (mk) { const scene = new THREE.Scene(); scene.background = new THREE.Color(op.bg || '#e9eef2'); const obj = mk(); if (op.rotY) obj.rotation.y = op.rotY; scene.add(obj); luzGaleria(scene);
      if (op.pessoa) comPessoa(scene, V(0, 0, 0), op.pessoaRy || 0, op.pessoa);
      if (!op.semChao) { const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.18 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g); }
      const bb = new THREE.Box3().setFromObject(obj); const c = op.alvo || bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3());
      const cam = new THREE.PerspectiveCamera(30, PW / PH, 0.05, 500); const R = Math.max(s.x, s.y, s.z, s.length() * 0.62, 0.5);
      cam.position.copy(c).add(op.dir.clone().normalize().multiplyScalar(R * op.k)); cam.lookAt(c);
      t.scene = scene; t.cam = cam; t.obj = obj; }
    tiles.push(t);
  }
  y = Math.ceil(pecas.length / COLS_P) * (PH + LH);
  for (let i = 0; i < ambientes.length; i++) {
    const [nome, rn, monta, cm, gente] = ambientes[i]; const col = i % COLS_A, row = Math.floor(i / COLS_A);
    const scene = new THREE.Scene(); const amb = monta(scene); gente(scene, amb.marcas, amb);
    const k = amb.marcas[cm]; const cam = new THREE.PerspectiveCamera(k.fov, AW / AH, 0.05, 600); cam.position.copy(k.pos); cam.lookAt(k.alvo);
    tiles.push({ nome, img: await ref(rn), x: col * AW * 2, y: y + row * (AH + LH), w: AW, h: AH, scene, cam, amb });
  }
  const W = Math.max(COLS_P * PW * 2, COLS_A * AW * 2), H = y + Math.ceil(ambientes.length / COLS_A) * (AH + LH);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setScissorTest(true);
  const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d');

  window.frame = () => {
    renderer.setScissor(0, 0, W, H); renderer.setViewport(0, 0, W, H); renderer.setClearColor('#16161a'); renderer.clear();
    for (const t of tiles) { if (!t.scene) continue; const X = t.x + t.w, Y = H - t.y - t.h;
      const ch = t.obj?.userData.cheiro || t.amb?.cheiro; if (ch) ch.quaternion.copy(t.cam.quaternion);
      renderer.setViewport(X, Y, t.w, t.h); renderer.setScissor(X, Y, t.w, t.h); renderer.render(t.scene, t.cam); }
    ctx.fillStyle = '#16161a'; ctx.fillRect(0, 0, W, H); ctx.drawImage(renderer.domElement, 0, 0);
    for (const t of tiles) {
      /* referência à esquerda, encaixada sem distorcer */
      ctx.fillStyle = '#2a2a30'; ctx.fillRect(t.x, t.y, t.w, t.h);
      if (t.img) { const s = Math.min(t.w / t.img.width, t.h / t.img.height); const iw = t.img.width * s, ih = t.img.height * s; ctx.drawImage(t.img, t.x + (t.w - iw) / 2, t.y + (t.h - ih) / 2, iw, ih); }
      if (t.rotulo) { const X = t.x + t.w; ctx.fillStyle = '#d3d5cc'; ctx.fillRect(X, t.y, t.w, t.h); ctx.save(); ctx.beginPath(); ctx.rect(X, t.y, t.w, t.h); ctx.clip(); ctx.translate(X, t.y); /* mesma escala do recorte: caixa de 420 px de um quadro de 720 */ const sc = (t.w / 420); ctx.translate(t.w / 2 - 0.456 * 720 * sc, t.h / 2 - 0.175 * 1280 * sc); ctx.scale(sc, sc); S.desenharRotulo(ctx, 720, 1280, 'REVISTA', 1); ctx.restore(); }
      ctx.fillStyle = '#9aa0aa'; ctx.font = '800 15px Poppins'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('referência', t.x + 8, t.y + 6); ctx.fillText('nosso', t.x + t.w + 8, t.y + 6);
      ctx.fillStyle = '#16161a'; ctx.fillRect(t.x, t.y + t.h, t.w * 2, LH); ctx.fillStyle = '#fff'; ctx.font = '800 21px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t.nome, t.x + t.w, t.y + t.h + LH / 2);
      ctx.strokeStyle = '#16161a'; ctx.lineWidth = 4; ctx.strokeRect(t.x, t.y, t.w * 2, t.h);
    }
    return out.toDataURL('image/jpeg', 0.92);
  };
  window.READY = true;
})();
