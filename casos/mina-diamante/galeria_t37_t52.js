/* Galeria dos cenários, objetos e gráficos de tela dos takes 37 a 52: cada peça isolada (fundo neutro, sombra no
   chão) e cada ambiente montado, sempre AO LADO do recorte da referência (esquerda = referência, direita = nosso)
   [I-05, I-06]. Duas páginas: galeria_t37_t52.html (peças e gráficos de tela) e galeria_t37_t52_ambientes.html.
   node nucleo/quadro.mjs pagina=casos/mina-diamante/galeria_t37_t52.html w=1 h=1 t=0 saida=casos/mina-diamante/saida/gal_t37
   Recortes da referência: referencia/recortes/t37_* a t52_* (gerados dos quadros da referência, fora do git). */
import { THREE, aplicarEstilo } from '../../nucleo/core.js';
import * as A from './pecas.js';
import { TOON, FONTE, t37_PALETA as C } from './estilo.js';
aplicarEstilo(TOON);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PARTE = window.PARTE || 'pecas';
const PW = 400, PH = 400, AW = 396, AH = 704, LH = 46, COLS = 2;

(async () => {
  const f = new FontFace(FONTE.nome, `url(${FONTE.url})`, { weight: String(FONTE.peso) }); await f.load(); document.fonts.add(f);
  const E = await import('./pecas_t37_t52.js'); /* depois da fonte: placas, etiqueta, monitor e gravação desenham texto */
  const S = await import('./pecas_cenarios.js');
  const ref = (n) => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = `./referencia/recortes/${n}.png`; });
  /* personagens só para escala (papel Elementos/personagens); sem substituto provisório: se faltar, o erro aparece */
  let P = {}; try { P = await import('./pecas_personagens.js'); } catch (e) { console.error('personagens indisponíveis', e.message); }
  /* carro-forte: do papel Elementos (takes 21 a 36), que o cria no take 36; sem substituto */
  let carroForte = null; try { const M = await import('./pecas_t21_t36.js'); const k = Object.keys(M).find(n => /carro/i.test(n) && typeof M[n] === 'function'); if (k) carroForte = M[k]; else console.error('pecas_t21_t36.js sem construtor de carro-forte'); } catch (e) { console.error('carro-forte indisponível (pecas_t21_t36.js)', e.message); }
  const comPessoa = (scene, pos, ry, tipo) => { try { const w = P[tipo](); w.position.copy(pos); w.rotation.y = ry; scene.add(w); return w; } catch (e) { console.error(`personagem ${tipo} indisponível`, e.message); return null; } };
  /* ladrão sentado com o figurino do take (personagens: ladraoFigurino e sentar); recua = quanto o quadril fica atrás da
     marca, no sentido em que ele olha (cadeira: 0,07) */
  const sentado = (scene, pos, ry, h, o = {}) => { try { const w = P.ladraoFigurino({ figurino: o.figurino || 'listrado' }); P.sentar(w, h); if (o.lupa) w.userData.lupa(true);
    w.position.copy(pos).add(V(-Math.sin(ry) * (o.recua || 0), 0, -Math.cos(ry) * (o.recua || 0))); w.rotation.y = ry; scene.add(w); return w; } catch (e) { console.error('ladrão sentado indisponível', e.message); return null; } };

  const G = (...objs) => { const g = new THREE.Group(); objs.forEach(([o, x = 0, y = 0, z = 0, ry = 0]) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); }); return g; };
  /* peças isoladas: [rótulo, recorte, construtor, opções de câmera] */
  const pecas = [
    ['estrada, rota amarela e rastro azul-ciano', 't37_estrada_rota', () => { const pts = [[-6, 8], [4, 8], [-1, -4], [10, -14]]; const g = G([E.estrada(pts)], [E.estrada([[4, 8], [14, 8]])]); const r = E.rotaAmarela(pts); r.userData.ate(26); g.add(r); const c = E.rastroCiano(pts); c.userData.ate(9); g.add(c); const ch = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshToonMaterial({ color: C.areia })); ch.rotation.x = -Math.PI / 2; ch.receiveShadow = true; g.add(ch); g.userData.semCaixa = true; return g; }, { bg: '#99d0f0', dir: V(-0.35, 1.6, 1), k: 1.0, alvo: V(1, 0, -2), raio: 19 }],
    ['arbustos (deserto e cidade)', 't37_arbusto', () => G([E.arbusto(1.6, C.arbustoDeserto, 2, 1), -1.8, 0, 0], [E.arbusto(1.3, C.arbustoCidade, 1, 2), 2.0, 0, -0.5]), { bg: C.areia, dir: V(-0.4, 0.9, 1), k: 1.6 }],
    ['prédios baixos da mina', 't37_predios_mina', () => G([E.predioBaixo(2.6, 4.4, 2.6), -1.6, 0, -1.0], [E.predioBaixo(3.6, 2.8, 3.6, C.predioMina2), 1.4, 0, 0.4], [E.predioBaixo(3, 2.4, 3), 4.6, 0, -1.6]), { bg: C.areia, dir: V(-0.5, 1.0, 1), k: 1.5 }],
    ['sede (placa SEDE)', 't37_sede', () => E.torreSede(), { bg: '#99d0f0', dir: V(-0.55, 0.2, 1), k: 1.45 }],
    ['prédios da cidade', 't37_cidade', () => { const g = new THREE.Group(); [[0, 0, 6, 10], [7, -2, 5, 14], [-6, -3, 5, 8], [3, -9, 7, 18], [-3, 6, 4, 5], [9, 5, 5, 7]].forEach(([x, z, w, h], i) => { const b = E.predioCidade(w, h, w, C.cidade[i % 5], { janelas: i % 3 === 1 }); b.position.set(x, 0, z); g.add(b); }); return g; }, { bg: '#99d0f0', dir: V(-0.3, 0.55, 1), k: 1.5 }],
    ['prédio LAPIDAÇÃO (CUTTER) com sinal', 't51_lapidacao', () => { const g = E.predioLapidacao(); const s = E.sinalConferido(1.6); s.position.set(0, 7.6, 0); g.add(s); return g; }, { bg: C.areiaGrama, dir: V(0.5, 0.9, 1), k: 1.6 }],
    ['loja JOALHERIA (JEWELLER) com sinal', 't51_joalheria', () => { const g = E.lojaJoalheria(); const s = E.sinalConferido(1.6); s.position.set(0, 8.4, 0); g.add(s); return g; }, { bg: C.grama, dir: V(-0.5, 0.75, 1), k: 1.55 }],
    ['marcador do diamante (ID 2194731)', 't51_marcador', () => E.marcadorDiamante(), { bg: C.areia, dir: V(0, 0.85, 1), k: 1.5 }],
    ['sinal de conferido', 't51_sinal', () => { const s = E.sinalConferido(1.3); s.position.y = 1.5; return s; }, { bg: C.areia, dir: V(0, 0.2, 1), k: 1.6, semChao: true }],
    ['escavadeira', 't38_escavadeira', () => E.escavadeira(), { bg: C.cavaPiso, dir: V(-0.8, 1.2, 0.6), k: 1.35 }],
    ['torre de vigia', 't40_torre_vigia', () => G([E.torreVigia(), 0, 0, 0], [A.meshFence2(6, 2.6), 0, 0, 2.2]), { bg: C.ceuLaranja, dir: V(0, 0.1, 1), k: 1.5 }],
    ['tremonhas (funis da esteira)', 't41_tremonhas', () => G([E.tremonha(), 0, 0, 0], [E.tremonha({ h: 2.8, largura: 3.4 }), 4.6, 0, -1.2]), { bg: C.ceuLaranja, dir: V(-0.2, 0.2, 1), k: 1.5 }],
    ['nuvem de chuva e gotas', 't39_nuvem_chuva', () => { const g = E.nuvemChuva(); [[-0.6, -0.9], [0.1, -0.75], [0.7, -1.2], [-0.2, -1.5], [0.45, -1.8]].forEach(([x, y]) => { const d = E.gotaChuva(); d.position.set(x, y, 0.1); g.add(d); }); g.position.y = 2.2; return g; }, { bg: C.ceuLaranja, dir: V(0, 0.0, 1), k: 1.3, semChao: true }],
    ['bandeira branca', 't52_bandeira', () => E.bandeiraBranca(), { bg: C.cavaPiso, dir: V(0.6, 0.3, 1), k: 1.35 }],
    ['luminária de banqueiro', 't42_luminaria', () => E.luminariaBanqueiro(), { bg: C.mesaTampo, dir: V(0.5, 0.45, 1), k: 2.3 }],
    ['cadeira vermelha', 't42_cadeira', () => E.cadeiraVermelha(), { bg: C.piso, dir: V(0.6, 0.4, -1), k: 2.0 }],
    ['suporte com diamante verdadeiro', 't46_suporte_diamante', () => { const g = E.suporteDiamante(); const d = E.diamanteOito(0.05); d.position.y = g.userData.topo + 0.04; g.add(d); return g; }, { bg: C.mesaTampo, dir: V(0, 1.4, 1), k: 3.2 }],
    ['cópia de vidro no suporte', 't46_copia', () => { const g = E.suporteDiamante(); const d = E.diamanteOito(0.05, 'copia'); d.position.y = g.userData.topo + 0.04; g.add(d); return g; }, { bg: C.mesaTampo, dir: V(0, 1.4, 1), k: 3.2 }],
    ['papéis e bandeja com três diamantes', 't42_bandeja_papeis', () => G([E.folhaPapel(), -0.3, 0, 0.05, 0.4], [E.folhaPapel(), 0.05, 0, -0.15, -0.3], [E.bandejaDiamantes(), 0.35, 0, 0.1, 0.15]), { bg: C.mesaTampo, dir: V(0.3, 1.0, 1), k: 1.8 }],
    ['quadro marrom na parede verde', 't47_quadro', () => { const g = E.paredeLambri(3, 3.2); const q = E.quadroMarrom(); q.position.set(0.3, 2.55, 0.08); g.add(q); return g; }, { bg: C.paredeVerde, dir: V(-0.15, -0.1, 1), k: 0.95, alvo: V(0.2, 2.4, 0) }],
    ['scanner com diamante e feixe', 't47_scanner', () => { const g = E.scannerDiamante(); const d = E.diamanteGravado(0.07); d.position.y = g.userData.topoPedestal + 0.056; g.add(d); g.userData.varrer(0.25, 0.35, 0.1); return g; }, { bg: C.mesaTampo, dir: V(0.1, 0.55, 1), k: 1.6 }],
    ['monitor: leitura 3D (85%)', 't47_monitor_scan', () => { const m = E.monitorScanner(); m.userData.tela({ modo: 'scan', progresso: 0.85, giro: 0.4 }); return m; }, { bg: C.paredeVerde, dir: V(0, 0, 1), k: 1.0, alvo: V(0, 1.0, 0), semChao: true }],
    ['monitor: SÉRIE e CONFERE', 't47_monitor_confere', () => { const m = E.monitorScanner(); m.userData.tela({ modo: 'confere', giro: 0.2 }); return m; }, { bg: C.paredeVerde, dir: V(0, 0, 1), k: 1.0, alvo: V(0, 1.0, 0), semChao: true }],
    ['monitor: SEM SÉRIE (cópia)', 't49_monitor_reprovado', () => { const m = E.monitorScanner(); m.userData.tela({ modo: 'reprovado', giro: 0.2 }); return m; }, { bg: C.paredeVerde, dir: V(0, 0, 1), k: 1.0, alvo: V(0, 1.0, 0), semChao: true }],
    ['número gravado na mesa do diamante', 't48_numero', () => { const d = E.diamanteGravado(0.05); d.userData.gravar(1); d.position.y = 0.04; return d; }, { bg: '#8a949b', dir: V(0.05, 1.6, 0.6), k: 0.55, alvo: V(0, 0.058, 0) }],
    ['laser verde gravando', 't48_laser', () => { const g = new THREE.Group(); const d = E.diamanteGravado(0.05); d.userData.gravar(0.6); d.position.y = 0.04; g.add(d); const l = E.laserVerde(); l.position.set(0.005, 0.058, 0); l.scale.y = 0.6; l.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.55, 1, -0.35).normalize()); g.add(l); return g; }, { bg: '#8a949b', dir: V(0, 1.0, 1), k: 1.0, alvo: V(0, 0.05, 0), raio: 0.12 }],
    ['rótulos de tela (SEDE, SCANNER 3D, SÉRIE A LASER)', 't37_rotulo', null, { tela: (ctx, w, h, img) => { /* mesma escala do recorte: o recorte é um pedaço do quadro de 720 × 1280 em tamanho natural */ const sc = img ? Math.min(w / img.width, h / img.height) : w / 720; [[E.ROTULOS.t37.texto, 0.25], [E.ROTULOS.t47.texto, 0.5], [E.ROTULOS.t48.texto, 0.75]].forEach(([t, y]) => { ctx.save(); ctx.translate(w / 2 - 0.5 * 720 * sc, h * y - 0.175 * 1280 * sc); ctx.scale(sc, sc); S.desenharRotulo(ctx, 720, 1280, t, 1, { x: 0.5, y: 0.175 }); ctx.restore(); }); }, fundo: '#8fcaf0' }],
    ['balão de fala (2D)', 't50_balao', null, { tela: (ctx, w, h) => E.desenharBalao(ctx, w, h, E.TEXTOS.balao, 1, { x: 0.5, y: 0.42, largura: 0.62, fonte: 0.085 }) }],
  ];
  /* ambientes: [rótulo, recorte, montagem, marca da câmera, pessoas, preparo] */
  const ambientes = [
    ['t37 mapa (0 s)', 't37_mapa_mina', (sc) => E.ambienteMapa(sc, { carroForte, lojas: false }), 'camT37', null, (a) => { a.pecas.rotaAmarela.userData.ate(0); a.pecas.rastro.userData.ate(0); a.pecas.marcador.visible = false; Object.values(a.pecas.sinais).forEach(s => s.visible = false); }],
    ['t51 mapa (0,7 s): marcador, sinal e rota', 't51_mapa', (sc) => E.ambienteMapa(sc, {}), 'camT51', null, (a) => { a.pecas.rotaAmarela.userData.ate(999); a.pecas.rastro.userData.ate(4); const q = a.pecas.rastro.userData.ponto(4); a.pecas.marcador.position.set(q.pos.x, 0.05, q.pos.z); a.pecas.sinais.lapidacao.visible = a.pecas.sinais.joalheria.visible = false; }],
    ['t37 cidade (1,5 s)', 't37_sede', (sc) => E.ambienteMapa(sc, { carroForte, lojas: false }), 'camT37fim', null, (a) => { a.pecas.rotaAmarela.userData.ate(999); a.pecas.rastro.userData.ate(0); a.pecas.marcador.visible = false; Object.values(a.pecas.sinais).forEach(s => s.visible = false); }],
    ['t51 joalheria (4,5 s)', 't51_joalheria', (sc) => E.ambienteMapa(sc, {}), 'camT51fim', null, (a) => { a.pecas.rotaAmarela.userData.ate(999); a.pecas.rastro.userData.ate(999); const r = a.pecas.rastro.userData; const q = r.ponto(r.comprimento - 6); a.pecas.marcador.position.set(q.pos.x, 0.05, q.pos.z); a.pecas.sinais.saida.visible = false; }],
    ['t38 cava por dentro (0 s)', 't38_cava_dentro', (sc) => E.ambienteCava(sc), 'camT38', (sc, m) => sentado(sc, m.ladraoSentado38.pos, Math.PI, 0.0), null],
    ['t40 degrau, cerca e torre (0,3 s)', 't40_ambiente', (sc) => E.ambienteCava(sc), 'camT40', (sc, m) => comPessoa(sc, m.ladraoDegrau40.pos, -Math.PI / 2, 'ladrao'), null],
    ['t52 cava de cima, céu azul (3,5 s)', 't52_cava_cima', (sc) => E.ambienteCava(sc, { ceu: A.C.sky }), 'camT52fim', null, null],
    ['t42 sala de compra (0 s)', 't42_sala', (sc) => E.ambienteSalaCompra(sc), 'camT42', null, null],
    ['t45 sala de compra (0 s)', 't45_sala', (sc) => E.ambienteSalaCompra(sc), 'camT45', (sc, m) => { sentado(sc, m.ladraoSentado.pos, m.ladraoSentado.giro, 0.54, { figurino: 'terno', lupa: true, recua: 0.07 }); comPessoa(sc, m.guardaEmPe.pos, 0.3, 'guarda'); }, null],
    ['t44 corredor e porta (0 s)', 't44_porta_lambri', (sc) => E.ambienteCorredor(sc), 'camT44', (sc, m) => comPessoa(sc, m.ladraoNaPorta.pos, 0, 'ladrao'), null],
    ['t47 scanner (0 s)', 't47_scanner', (sc) => E.ambienteScanner(sc), 'camT47', null, (a) => { a.pecas.scanner.userData.varrer(0.3, 0.35, 0.1); }],
    ['t47 monitor, fim (3,6 s)', 't47_monitor_confere', (sc) => E.ambienteScanner(sc), 'camT47fim', null, (a) => { a.pecas.monitor.userData.tela({ modo: 'confere', giro: 0.3 }); a.pecas.scanner.userData.feixe.visible = false; }],
  ];

  const tiles = [];
  const luzGaleria = (scene) => { scene.add(new THREE.HemisphereLight('#ffffff', '#b9a48e', 1.5)); const sun = new THREE.DirectionalLight('#fff4e2', 2.0); sun.position.set(5, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 0.1, far: 80 }); scene.add(sun); };
  let H = 0, W = 0;
  if (PARTE === 'pecas') {
    for (let i = 0; i < pecas.length; i++) {
      const [nome, rn, mk, op] = pecas[i]; const x0 = (i % COLS) * PW * 2, y0 = Math.floor(i / COLS) * (PH + LH);
      const t = { nome, img: await ref(rn), x: x0, y: y0, w: PW, h: PH, tela: op.tela, fundoTela: op.fundo };
      if (mk) { const scene = new THREE.Scene(); scene.background = new THREE.Color(op.bg || '#e9eef2'); let obj; try { obj = mk(); } catch (e) { console.error(`peça ${nome}`, e.message); obj = new THREE.Group(); } scene.add(obj); luzGaleria(scene);
        if (!op.semChao) { const g = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.18 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g); }
        const bb = new THREE.Box3().setFromObject(obj); const c = op.alvo || bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3());
        const cam = new THREE.PerspectiveCamera(30, PW / PH, 0.005, 800); const R = op.raio || Math.max(s.x, s.y, s.z, s.length() * 0.62, 0.05);
        cam.position.copy(c).add(op.dir.clone().normalize().multiplyScalar(R * op.k * 1.7)); cam.lookAt(c);
        t.scene = scene; t.cam = cam; }
      tiles.push(t);
    }
    W = COLS * PW * 2; H = Math.ceil(pecas.length / COLS) * (PH + LH);
  } else {
    for (let i = 0; i < ambientes.length; i++) {
      const [nome, rn, monta, cm, gente, prep] = ambientes[i]; const scene = new THREE.Scene(); let amb;
      try { amb = monta(scene); if (gente) gente(scene, amb.marcas); if (prep) prep(amb); } catch (e) { console.error(`ambiente ${nome}`, e.message); continue; }
      const k = amb.marcas[cm]; const cam = new THREE.PerspectiveCamera(k.fov, AW / AH, 0.05, 900); cam.position.copy(k.pos); cam.lookAt(k.alvo); if (k.rolo) cam.rotateZ(k.rolo); /* rolo: giro da câmera em volta do próprio eixo (horizonte inclinado) */
      tiles.push({ nome, img: await ref(rn), x: (i % COLS) * AW * 2, y: Math.floor(i / COLS) * (AH + LH), w: AW, h: AH, scene, cam });
    }
    W = COLS * AW * 2; H = Math.ceil(ambientes.length / COLS) * (AH + LH);
  }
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
      if (t.tela) { const X = t.x + t.w; ctx.fillStyle = t.fundoTela || '#17202e'; ctx.fillRect(X, t.y, t.w, t.h); ctx.save(); ctx.beginPath(); ctx.rect(X, t.y, t.w, t.h); ctx.clip(); ctx.translate(X, t.y); t.tela(ctx, t.w, t.h, t.img); ctx.restore(); }
      ctx.fillStyle = '#9aa0aa'; ctx.font = '800 15px Poppins'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('referência', t.x + 8, t.y + 6); ctx.fillText('nosso', t.x + t.w + 8, t.y + 6);
      ctx.fillStyle = '#16161a'; ctx.fillRect(t.x, t.y + t.h, t.w * 2, LH); ctx.fillStyle = '#fff'; ctx.font = '800 19px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t.nome, t.x + t.w, t.y + t.h + LH / 2);
      ctx.strokeStyle = '#16161a'; ctx.lineWidth = 4; ctx.strokeRect(t.x, t.y, t.w * 2, t.h);
    }
    return out.toDataURL('image/jpeg', 0.92);
  };
  window.READY = true;
})();
