/* Galeria dos cenários, objetos e gráficos de tela dos takes 21 a 36: cada peça isolada (fundo neutro, sombra no
   chão) e cada ambiente montado, sempre AO LADO do recorte da referência (esquerda = referência, direita = nosso)
   [I-05, I-06]. Peças que se mexem aparecem no estado do recorte (roda caída, persianas fechadas, tampa aberta...).
   node nucleo/quadro.mjs pagina=casos/mina-diamante/galeria_t21_t36.html w=1 h=1 t=0 saida=casos/mina-diamante/saida/galeria_t21_t36 */
import { THREE, aplicarEstilo } from '../../nucleo/core.js';
import * as A from './pecas.js';
import { TOON, FONTE, t21_PALETA as C, t21_TEXTOS as TX } from './estilo.js';
aplicarEstilo(TOON);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PW = 380, PH = 380, AW = 360, AH = 640, LH = 44, COLS_P = 2, COLS_A = 2;

(async () => {
  const f = new FontFace(FONTE.nome, `url(${FONTE.url})`, { weight: String(FONTE.peso) }); await f.load(); document.fonts.add(f);
  const S = await import('./pecas_t21_t36.js'); /* depois da fonte: placas, cartão e lata desenham texto em canvas */
  const SC = await import('./pecas_cenarios.js');
  const ref = (n) => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = `./referencia/recortes/${n}.png`; });
  /* personagens só para escala (são do papel Elementos/personagens). Sem personagem provisório: se não carregar,
     o erro aparece no console. */
  let P = {}; try { P = await import('./pecas_personagens.js'); } catch (e) { console.error('personagens indisponíveis', e.message); }
  const pessoa = (scene, tipo, pos, ry = 0) => { try { const w = P[tipo](); w.position.copy(pos); w.rotation.y = ry; scene.add(w); return w; } catch (e) { console.error(`personagem ${tipo} indisponível`, e.message); return null; } };
  const grupo = (...os) => { const g = new THREE.Group(); os.forEach(([o, x = 0, y = 0, z = 0, ry = 0]) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); }); return g; };

  /* peças isoladas: [rótulo, recorte, construtor, opções de câmera] */
  const pecas = [
    ['caminhão fora de estrada, roda solta deitada', 't21_caminhao', () => { const c = S.caminhaoFora({ lado: -1 }); c.userData.soltarRoda(1); return c; }, { bg: '#87c9ee', dir: V(-0.8, 0.12, 0.6), k: 1.6, alvo: V(-0.5, 2.2, 1.0) }],
    ['fumaça do motor (0,35 s)', 't21_fumaca', () => { const g = S.fumacaMotor(); g.userData.t(0.35); return g; }, { bg: '#87c9ee', dir: V(0.2, 0.1, 1), k: 2.0, semChao: true }],
    ['caminhões marrons e arbusto', 't21_marrons', () => grupo([S.caminhaoQuebra({ marrom: true, carga: true }), 0, 0, 0, 0.2], [S.arbusto(0.5), -2.7, 0, 1.2]), { bg: '#87c9ee', dir: V(-0.6, 0.15, 1), k: 1.5 }],
    ['fios elétricos', 't22_fios', () => S.fiosEletricos([-3, 1.5, 0], [3, 2.2, 0], { n: 4, dy: 0.42, barriga: 0.3 }), { bg: '#87c9ee', dir: V(0.1, -0.15, 1), k: 1.5, semChao: true }],
    ['lâmpada de ideia', 't22_lampada', () => { const l = S.lampadaIdeia(); l.userData.billboard = true; return l; }, { bg: '#87c9ee', dir: V(0, 0, 1), k: 2.4, semChao: true }],
    [`cartão ${TX.cartao}`, 't23_cartao', () => S.cartaoCasa(), { bg: '#d9c0a2', dir: V(0.25, 0.05, 1), k: 2.6, semChao: true }],
    ['balcão de madeira', 't23_balcao', () => S.balcaoMadeira(), { bg: '#f2b778', dir: V(-0.7, 0.5, 1), k: 1.9 }],
    ['diamante pendurado no fio', 't24_pendurado', () => { const g = S.diamantePendurado(0.07, 0.022); g.position.y = 0.12; g.userData.balancar(0.15); return g; }, { bg: '#f2b778', dir: V(0.3, 0.1, 1), k: 0.7, semChao: true, alvo: V(0, 0.05, 0) }],
    ['redoma de vidro (assentada)', 't26_redoma', () => { const g = new THREE.Group(); const e = A.conveyor2(5, true); g.add(e); const r = S.redomaVidro(3.4, 2.6, 2.4); r.position.y = 1.45; g.add(r); return g; }, { bg: '#87c9ee', dir: V(0.15, 0.15, 1), k: 1.6 }],
    ['fachada: placa, janelas, porta aberta', 't27_fachada', () => fachada(0, 1), { bg: '#87c9ee', dir: V(-0.55, -0.15, 1), k: 1.25, alvo: V(-1.5, 4.0, 6) }],
    ['fachada lacrada: persianas e porta fechadas', 't27_fechado', () => fachada(1, 0), { bg: '#87c9ee', dir: V(-0.3, 0.05, 1), k: 1.3, alvo: V(-0.5, 3.6, 6) }],
    ['placa de vagas', 't30_placa', () => S.placaVagas(), { bg: '#e6d4bd', dir: V(0.1, 0.05, 1), k: 1.5, alvo: V(0, 1.4, 0) }],
    ['tambores', 't30_tambores', () => grupo([S.tambor(C.tamborVerde), -0.8, 0, 0.5], [S.tambor(C.tamborAzul), 0, 0, -0.1], [S.tambor(C.tamborVermelho), 0.9, 0, 0.1]), { bg: '#f2b778', dir: V(-0.2, 0.35, 1), k: 2.0 }],
    ['calha de despejo, pilar e painel', 't28_calha', () => grupo([S.calhaDespejo(2.2, 0.42), 0.6, 1.6, 0], [S.pilarAmarelo(3.4), -1.0, 0, -0.5], [S.painelRoxo(), -1.8, 2.9, -0.6]), { bg: C.paredeInterna, dir: V(0.35, 0.05, 1), k: 2.1, semChao: true, alvo: V(-0.6, 1.9, 0) }],
    ['feixe de raio X, faixa listrada, diamante', 't28_feixe', () => { const g = grupo([S.faixaListrada(4, 0.26), 0, 0.85, -0.5], [S.feixeRaioX(4, 0.16, 0.9), 0, 1.1, 0]); const d = A.diamond(0.06); d.position.set(0.3, 0.98, 0.3); g.add(d); const s = A.sparkle2(0.25); s.position.set(0.36, 1.02, 0.36); s.userData.billboard = true; g.add(s); const p = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.5), new THREE.MeshToonMaterial({ color: C.paredeInterna })); p.position.set(0, 1, -0.52); g.add(p); return g; }, { bg: C.paredeInterna, dir: V(0.05, 0.05, 1), k: 1.0, semChao: true, alvo: V(0, 1.0, 0) }],
    ['bocais, sopro, detector e caçamba', 't29_detector', () => { const g = grupo([S.cacambaRejeito(2.4, 1.8, 0.9), -0.2, 0, 0], [S.bocaisAr(5), -1.1, 1.55, 0], [S.caixaDetectora(), 1.9, 1.95, 0], [S.feixeRaioX(3, 0.16, 0.9), -0.1, 1.95, 0], [S.faixaListrada(6, 0.26), 0, 1.75, -1.2]); const n = S.nuvemAr(); n.userData.t(0.12); n.position.set(-0.5, 1.55, 0); g.add(n); return g; }, { bg: C.paredeInterna, dir: V(-0.05, 0.1, 1), k: 1.35 }],
    ['calha inclinada e caixa azul trancada', 't29_caixa', () => grupo([S.calhaInclinada(2.9, 1.35, 0.75), -2.95, 0, 0], [S.caixaAzul(), 0, 0, 0.05], [S.pisoLadrilhoGrande(8, 5, 1.2), 0, 0.001, 0]), { bg: C.paredeInterna, dir: V(0.15, 0.55, 1), k: 1.2, alvo: V(-0.6, 0.6, 0) }],
    [`placa ${TX.autorizados}`, 't31_placa', () => grupo([S.paredeInterna(5, 3), 0, -1.5, 0], [S.faixaListrada(5, 0.26), 0, -0.2, 0], [S.placaAviso(), 0, 0.9, 0.01]), { bg: C.paredeInterna, dir: V(0.1, 0, 1), k: 1.15, semChao: true }],
    ['caixa de ferramentas', 't31_ferramentas', () => { const c = S.caixaFerramentas(); c.position.y = 0.32; return c; }, { bg: '#78819b', dir: V(0.4, 0.3, 1), k: 4.0 }],
    ['máquina de triagem, tampa e faíscas', 't32_maquina', () => { const m = S.maquinaTriagem(); const g = grupo([m, 0, 0, 0], [S.pisoLadrilhoGrande(10, 6, 1.2), 0, 0.001, 1.5]); const t = S.tampaMaquina(); t.position.set(1.4, 0.03, 1.6); t.rotation.y = 0.4; g.add(t); const fx = S.faiscas({ taxa: 25, duracao: 0.6, vel: 1.1, comp: 0.05 }); fx.userData.t(0.45); fx.position.set(-0.5, 0.42, 1.2); g.add(fx); return g; }, { bg: C.paredeInterna, dir: V(0.15, -0.02, 1), k: 0.95, alvo: V(0, 1.4, 1.1) }],
    ['caixa aberta, cadeado aberto, brilho', 't33_caixa', () => { const c = S.caixaAzul(); c.userData.abrirTampa(1); c.userData.cadeado.userData.abrir(1); const d = A.diamond(0.05); d.position.set(0.1, 0.07, 0.05); c.add(d); const s = A.sparkle2(0.35); s.position.set(0.1, 0.2, 0.05); s.userData.billboard = true; c.add(s); return c; }, { bg: '#78819b', dir: V(0.75, 0.9, 0.6), k: 2.2 }],
    ['lata subindo com poeira', 't34_poeira', () => { const g = new THREE.Group(); const l = S.lataAco(); l.userData.fecharTampa(0); l.userData.tampa.visible = false; g.add(l); const p = S.poeira(0.5); p.userData.t(0.12); g.add(p); return g; }, { bg: '#78819b', dir: V(-0.1, 0.45, 1), k: 2.2 }],
    ['lata de aço fechada, antes da solda (t34)', 't34_lata', () => { const l = S.lataAco(); l.userData.soldar(0); return l; }, { bg: '#78819b', dir: V(0.05, 0.6, 1), k: 2.2 }],
    ['braço robô soldando (costura quente)', 't35_braco', () => { const g = new THREE.Group(); const l = S.lataAco(); g.add(l); l.userData.soldar(0.45, Math.PI * 0.6); const b = S.bracoRoboSolda(); b.position.set(1.15, 0, -0.5); g.add(b); const alvo = l.userData.pontoSolda(0.45, Math.PI * 0.6).sub(b.position); b.userData.alcancar(alvo); const fx = S.faiscas({ taxa: 50, duracao: 0.8 }); fx.userData.t(0.5); b.userData.ponta.add(fx); return g; }, { bg: C.paredeInterna, dir: V(-0.5, 0.45, 1), k: 1.45 }],
    ['carro-forte, portas abertas', 't36_carro', () => S.carroForte(), { bg: '#87c9ee', dir: V(-0.9, 0.2, -1), k: 1.5 }],
    ['rótulo de tela (2D, por cima do quadro)', 't28_rotulo', null, { rotulo: TX.rotulo28 }],
    ['faíscas e parafusos', 't32_faiscas', () => { const fx = S.faiscas({ taxa: 25, duracao: 0.6, vel: 1.1, comp: 0.05 }); fx.userData.t(0.45); fx.position.y = 0.2; return fx; }, { bg: '#78819b', dir: V(0, 0.2, 1), k: 2.0, semChao: true }],
  ];
  /* fachada do galpão isolada: u persianas (0 abertas, 1 fechadas), porta (1 aberta, 0 fechada) */
  function fachada(pers, porta) { const g = new THREE.Group(); const gp = S.galpaoProcessamento(16, 6.5, 12, { chamine: true }); g.add(gp); const F = 6;
    const pl = S.placaFachada(TX.fachada, 8.2, 1.0); pl.position.set(-2.2, 5.2, F); g.add(pl);
    [-5.0, -2.2, 0.6].forEach(x => { const j = S.janelaPersiana(1.3, 0.95); j.position.set(x, 3.8, F); j.userData.fechar(pers); g.add(j); });
    const p = S.portaEnrolar(2.6, 3.1); p.position.set(4.4, 0, F); p.userData.abrir(porta); g.add(p);
    const v = S.placaVagas(); v.position.set(2.9, 0, F + 0.35); v.rotation.y = -0.12; g.add(v);
    [[C.tamborVerde, 0.5, F + 1.5], [C.tamborAzul, 1.3, F + 1.0], [C.tamborVermelho, 2.6, F + 1.2]].forEach(([c, x, z]) => { const t = S.tambor(c); t.position.set(x, 0, z); g.add(t); });
    return g; }

  /* ambientes: [rótulo, recorte, montagem, marca da câmera, ajuste (pessoas e estado)] */
  const ambientes = [
    ['t21 pátio do caminhão (0 s)', 't21_ambiente', S.ambientePatioCaminhao, 'camT21', (sc, m) => { pessoa(sc, 'ladrao', m.ladrao.pos, Math.PI + 0.5); }],
    ['t22 cerca e fios (0 s)', 't22_ambiente', S.ambienteCerca, 'camT22', (sc, m) => { pessoa(sc, 'ladrao', m.ladrao.pos, 0); }],
    ['t26 esteira, redoma subindo (0 s)', 't26_ambiente', S.ambienteEsteiraRedoma, 'camT26', (sc, m) => { pessoa(sc, 'ladrao', m.ladrao.pos, 0); }],
    ['t27 fachada do galpão (0 s)', 't27_ambiente', (sc) => S.ambienteGalpao(sc, { carroForte: false }), 'camT27', () => {}],
    ['t30 lateral do galpão (0 s)', 't30_ambiente', S.ambienteGalpao, 'camT30', (sc, m, a) => { a.pecas.porta.userData.abrir(0); a.pecas.janelas.forEach(j => j.userData.fechar(1)); const l = pessoa(sc, 'ladrao', m.ladraoT30.pos, 0); }],
    ['t28 dentro da máquina (0 s)', 't28_ambiente', S.ambienteSalaMaquina, 'camT28', () => {}],
    ['t29 caixa azul (2,0 s)', 't29_ambiente', S.ambienteSalaMaquina, 'camT34', () => {}],
    ['t32 base da máquina (0 s)', 't32_ambiente', S.ambienteSalaMaquina, 'camT32', () => {}],
    ['t36 porta dos fundos e carro-forte (0 s)', 't36_ambiente', S.ambienteGalpao, 'camT36', (sc, m) => { pessoa(sc, 'guarda', m.guardaLata.pos, Math.PI / 2); }],
  ];

  const tiles = [];
  const luzGaleria = (scene) => { scene.add(new THREE.HemisphereLight('#ffffff', '#b9a48e', 1.5)); const sun = new THREE.DirectionalLight('#fff4e2', 2.0); sun.position.set(5, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); scene.add(sun); };
  for (let i = 0; i < pecas.length; i++) {
    const [nome, rn, mk, op] = pecas[i]; const col = i % COLS_P, row = Math.floor(i / COLS_P); const x0 = col * PW * 2, y0 = row * (PH + LH);
    const t = { nome, img: await ref(rn), x: x0, y: y0, w: PW, h: PH, rotulo: op.rotulo };
    if (mk) { const scene = new THREE.Scene(); scene.background = new THREE.Color(op.bg || '#e9eef2'); const obj = mk(); scene.add(obj); luzGaleria(scene);
      if (!op.semChao) { const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.18 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g); }
      const bb = new THREE.Box3().setFromObject(obj); const c = op.alvo || bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3());
      const cam = new THREE.PerspectiveCamera(30, PW / PH, 0.02, 500); const R = Math.max(s.x, s.y, s.z, s.length() * 0.62, 0.5);
      cam.position.copy(c).add(op.dir.clone().normalize().multiplyScalar(R * op.k)); cam.lookAt(c);
      t.scene = scene; t.cam = cam; }
    tiles.push(t);
  }
  const y = Math.ceil(pecas.length / COLS_P) * (PH + LH);
  for (let i = 0; i < ambientes.length; i++) {
    const [nome, rn, monta, cm, ajuste] = ambientes[i]; const col = i % COLS_A, row = Math.floor(i / COLS_A);
    const scene = new THREE.Scene(); const amb = monta(scene); ajuste(scene, amb.marcas, amb);
    const k = amb.marcas[cm]; const cam = new THREE.PerspectiveCamera(k.fov, AW / AH, 0.05, 600); cam.position.copy(k.pos); cam.lookAt(k.alvo); if (k.rolo) cam.rotateZ(k.rolo); /* rolo: giro da câmera em volta do próprio eixo (horizonte inclinado) */
    tiles.push({ nome, img: await ref(rn), x: col * AW * 2, y: y + row * (AH + LH), w: AW, h: AH, scene, cam });
  }
  const W = Math.max(COLS_P * PW * 2, COLS_A * AW * 2), H = y + Math.ceil(ambientes.length / COLS_A) * (AH + LH);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setScissorTest(true);
  const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d');

  window.frame = () => {
    renderer.setScissor(0, 0, W, H); renderer.setViewport(0, 0, W, H); renderer.setClearColor('#16161a'); renderer.clear();
    for (const t of tiles) { if (!t.scene) continue; const X = t.x + t.w, Y = H - t.y - t.h;
      t.scene.traverse(o => { if (o.userData.billboard) o.quaternion.copy(t.cam.quaternion); });
      renderer.setViewport(X, Y, t.w, t.h); renderer.setScissor(X, Y, t.w, t.h); renderer.render(t.scene, t.cam); }
    ctx.fillStyle = '#16161a'; ctx.fillRect(0, 0, W, H); ctx.drawImage(renderer.domElement, 0, 0);
    for (const t of tiles) {
      ctx.fillStyle = '#2a2a30'; ctx.fillRect(t.x, t.y, t.w, t.h);
      if (t.img) { const s = Math.min(t.w / t.img.width, t.h / t.img.height); const iw = t.img.width * s, ih = t.img.height * s; ctx.drawImage(t.img, t.x + (t.w - iw) / 2, t.y + (t.h - ih) / 2, iw, ih); }
      if (t.rotulo) { const X = t.x + t.w; ctx.fillStyle = C.paredeInterna; ctx.fillRect(X, t.y, t.w, t.h); ctx.save(); ctx.beginPath(); ctx.rect(X, t.y, t.w, t.h); ctx.clip(); ctx.translate(X, t.y);
        /* mesma escala do recorte (o recorte é um pedaço do quadro de 720 × 1280 em tamanho natural) */ const sc = t.img ? Math.min(t.w / t.img.width, t.h / t.img.height) : t.w / 720; ctx.translate(t.w / 2 - 0.5 * 720 * sc, t.h / 2 - 0.18 * 1280 * sc); ctx.scale(sc, sc); SC.desenharRotulo(ctx, 720, 1280, t.rotulo, 1, { x: 0.5, y: 0.18 }); ctx.restore(); }
      ctx.fillStyle = '#9aa0aa'; ctx.font = '800 14px Poppins'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('referência', t.x + 8, t.y + 6); ctx.fillText('nosso', t.x + t.w + 8, t.y + 6);
      ctx.fillStyle = '#16161a'; ctx.fillRect(t.x, t.y + t.h, t.w * 2, LH); ctx.fillStyle = '#fff'; ctx.font = '800 19px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t.nome, t.x + t.w, t.y + t.h + LH / 2);
      ctx.strokeStyle = '#16161a'; ctx.lineWidth = 4; ctx.strokeRect(t.x, t.y, t.w * 2, t.h);
    }
    return out.toDataURL('image/jpeg', 0.92);
  };
  window.READY = true;
})();
