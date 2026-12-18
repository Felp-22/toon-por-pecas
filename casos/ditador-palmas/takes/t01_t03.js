/* t01–t03 (0–7,4 s): galeria das cápsulas. Roleta para em STÁLIN, a porta dele abre (fugiu), aproximação e título. */
import { THREE, box, cyl, sph, grp, plane, ctex, T, B, clamp, ease, easeOut, lerp, setSeed, rnd } from '../../../nucleo/core.js';
import { PALETA as P } from '../estilo.js';
import { boneco, FIGURINO, capsula, brilho } from '../pecas.js';

const LISTA = [
  ['NERO', { roupa: '#e9e3d3', toga: '#f1ece0', louros: true, penteado: 'curto', cabelo: '#b0552a', calca: '#e9e3d3', sapato: '#8a6a3a' }],
  ['CALÍGULA', { roupa: '#5a2a6a', toga: '#6b3380', louros: true, penteado: 'curto', cabelo: '#4a2e1c', calca: '#5a2a6a', sapato: '#8a6a3a' }],
  ['NAPOLEÃO', { roupa: '#253a72', calca: '#e8e4da', bicorne: true, penteado: 'curto', cabelo: '#3a2a1e', botoes: '#e0b84a', gola: '#c8202a', botas: true }],
  ['FRANCO', { roupa: '#a8935e', calca: '#8e7c4e', boneMilitar: '#8e7c4e', bigode: '#2a221c', bolsos: '#968350', cinto: '#4a3020', botas: true }],
  ['POL POT', { roupa: '#1f1f22', calca: '#1f1f22', cachecol: '#b3242a', penteado: 'curto', cabelo: '#1a1716', pele: '#d7a57c' }],
  ['IDI AMIN', { sombra: true }],
  ['MUSSOLINI', { roupa: '#18181b', calca: '#3a3a3e', cinto: '#2a2a2e', botoes: '#c9a93a', botas: true }],
  ['STÁLIN', { stalin: true }],
  ['KIM JONG-IL', { sombra: true }],
];
export const ESP = 1.9, IDX = 7, XS = IDX * ESP;

function montarGaleria(k) {
  setSeed(11);
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#1a0507', 9, 24);
  scene.add(new THREE.HemisphereLight('#ff6a6a', '#200608', 0.55));
  const fill = new THREE.DirectionalLight('#ffd0d0', 0.5); fill.position.set(2, 5, 8); scene.add(fill);
  /* parede de painéis vermelhos */
  const painel = ctex(512, 1024, (x, W, H) => { const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a0708'); gr.addColorStop(0.5, P.galeriaPainel); gr.addColorStop(1, '#1c0405'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(0,0,0,.45)'; for (let i = 0; i < 4; i++) x.fillRect(i * W / 4, 0, 6, H); x.fillRect(0, H * 0.5, W, 5);
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(0,0,0,${rnd() * 0.2})`; x.fillRect(rnd() * W, rnd() * H, 3, 8 + rnd() * 30); } }, { rep: [12, 1] });
  plane(ESP * 24, 6, T('#ffffff', { map: painel }), { parent: scene, pos: [XS - 4, 3, -1.4] });
  /* teto escuro com trilho de luz */
  plane(ESP * 24, 6, T('#140405'), { parent: scene, pos: [XS - 4, 4.4, 1.4], rot: [Math.PI / 2, 0, 0] });
  for (let i = -3; i < 12; i++) box(0.9, 0.06, 0.25, '#2a0a0b', { parent: scene, pos: [i * ESP, 3.3, -1.1], r: 0.02 });
  /* chão escuro com faixa de segurança */
  const chao = ctex(512, 512, (x, W, H) => { x.fillStyle = '#121014'; x.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${rnd() * 0.04})`; x.fillRect(rnd() * W, rnd() * H, 2, 2); } }, { rep: [20, 6] });
  plane(ESP * 24, 12, T('#ffffff', { map: chao }), { parent: scene, pos: [XS - 4, 0, 3], rot: [-Math.PI / 2, 0, 0] });
  const faixa = ctex(1024, 64, (x, W, H) => { for (let i = -2; i < 40; i++) { x.fillStyle = i % 2 ? P.faixaB : P.faixaA; x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32 + 32, 0); x.lineTo(i * 32, H); x.lineTo(i * 32 - 32, H); x.fill(); } }, { rep: [10, 1] });
  plane(ESP * 24, 0.22, T('#ffffff', { map: faixa }), { parent: scene, pos: [XS - 4, 0.005, 1.25], rot: [-Math.PI / 2, 0, 0] });
  /* cápsulas */
  const caps = [];
  LISTA.forEach(([nome, f], i) => {
    const c = capsula({ nome, cela: `CELA ${String(101 + i * 3).padStart(3, '0')}` }); c.position.set(i * ESP, 0, 0); scene.add(c);
    let b = null;
    if (f.stalin) {
      b = boneco(FIGURINO.stalin);
      /* cachimbo seguro na mão direita (filho da pega) */
      const cach = grp(b.BD.pega, [0, 0, 0.02], [0.3, 0, 0]); cyl(0.035, 0.028, 0.07, '#3a2216', { parent: cach, pos: [0, 0.02, 0.0] }); cyl(0.01, 0.01, 0.14, '#1a120c', { parent: cach, pos: [0, -0.02, -0.07], rot: [Math.PI / 2 - 0.3, 0, 0] });
      b.pose({ bD: [-0.7, 0, -0.25], cD: 1.3, bE: [0, 0, 0.1], cE: 0.2, cabeca: [0.05, 0, 0] });
    } else if (f.sombra) {
      b = boneco({ roupa: '#050505', calca: '#050505', pele: '#060606', sapato: '#050505', penteado: 'curto', cabelo: '#050505', nariz: '#060606', sobrancelha: false });
      b.iris.forEach(ir => ir.visible = false); b.olhos.forEach(og => { og.children[0].material = B('#ffd86a'); og.scale.set(0.55, 0.32, 1); });
    } else b = boneco({ ...f });
    b.g.position.set(0, 0.17, -0.05); c.add(b.g);
    const luz = new THREE.PointLight(f.sombra ? '#000000' : '#f1e4d6', f.sombra ? 0 : 1.7, 3.2, 1.6); luz.position.set(0, 2.1, 0.35); c.add(luz);
    if (f.sombra) { c.userData.lamp.material = B('#2a2a2a'); c.userData.fx.visible = false; }
    caps.push({ c, b, luz, f });
  });
  /* névoa baixa: sprites suaves no chão */
  for (let i = 0; i < 40; i++) { const s = brilho(2.2 + rnd() * 1.5, '#9aa7c0', 0.07); s.position.set(-2 + rnd() * (ESP * 11), 0.25 + rnd() * 0.2, 0.3 + rnd() * 1.2); scene.add(s); }
  return { scene, caps };
}

let G = null; const galeria = (k) => (G = G || montarGaleria(k));

/* ---------- t01 + t02: roleta e aproximação (0–4,6 s) ---------- */
export const t01 = {
  ini: 0, fim: 4.6, fundo: '#0b0203',
  montar({ W, H, k }) {
    const { scene, caps } = galeria(k); const cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 200);
    const S = caps[IDX];
    return {
      scene, cam,
      camera(c, t) {
        /* roleta: posição desacelerando até parar no centro de STÁLIN em 3,2 s */
        const u = clamp(t / 3.2); const x = lerp(0.4, XS, 1 - Math.pow(1 - u, 3.2));
        let z = 7.4, y = 1.85, ly = 1.6;
        if (t > 4.0) { const v = easeOut((t - 4.0) / 0.6); z = lerp(7.4, 3.6, v); y = lerp(1.85, 1.9, v); }
        c.position.set(x, y, z); c.lookAt(x, ly, 0);
        /* porta de STÁLIN desliza para trás (ele fugiu) e a luz fica vermelha */
        const ab = ease((t - 3.3) / 0.9); S.c.userData.porta.rotation.y = ab * 2.6;
        const vermelho = t > 3.9 ? (Math.floor((t - 3.9) * 10) % 2 === 0 ? 1 : 0.55) : 0;
        S.luz.color.set(vermelho ? '#ff2a2a' : '#f1e4d6'); S.luz.intensity = vermelho ? 3 * vermelho : 1.7;
        S.c.userData.lamp.material.color.set(vermelho ? '#ff3030' : '#ffffff'); S.c.userData.fx.material.uniforms.c.value.set(vermelho ? '#ff3a3a' : P.luzFria);
        /* olhos das sombras piscam devagar; os presos olham para a câmera quando ela passa */
        caps.forEach((p, i) => { const dx = clamp((x - i * ESP) / 3, -1, 1); if (!p.f.sombra) p.b.olhar(dx * 0.8, -0.1); });
        S.b.olhar(t > 3.4 ? 0 : clamp((x - XS) / 3, -1, 1) * 0.8, 0);
      },
      depois(ctx, W, H, t) {
        /* linha amarela de seleção fixa no centro do palco */
        const lx = 505, y0 = 420, y1 = 1180;
        ctx.save(); ctx.strokeStyle = P.selecao; ctx.lineWidth = 7; ctx.shadowColor = 'rgba(242,194,27,.8)'; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.moveTo(lx, y0); ctx.lineTo(lx, y1); ctx.stroke(); ctx.fillStyle = P.selecao;
        for (const [yy, d] of [[y0, 1], [y1, -1]]) { ctx.beginPath(); ctx.moveTo(lx - 16, yy - d * 12); ctx.lineTo(lx + 16, yy - d * 12); ctx.lineTo(lx, yy + d * 8); ctx.closePath(); ctx.fill(); }
        ctx.restore();
        if (t > 4.0) { const a = clamp(1 - (t - 4.0) / 0.5) * 0.55; ctx.fillStyle = `rgba(255,30,30,${a})`; ctx.fillRect(0, 0, W, H); }
      },
    };
  },
};

/* ---------- t03: STÁLIN na cápsula aberta + título (4,6–7,4 s) ---------- */
export const t03 = {
  ini: 4.6, fim: 7.4, fundo: '#0b0203', semLegenda: [4.6, 7.4],
  montar({ W, H, k }) {
    const { scene, caps } = galeria(k); const cam = new THREE.PerspectiveCamera(34, W / H, 0.05, 200);
    const S = caps[IDX];
    return {
      scene, cam,
      camera(c, t) {
        S.c.userData.porta.rotation.y = 2.6;
        S.luz.color.set('#f6d9cc'); S.luz.intensity = 1.9; S.c.userData.lamp.material.color.set('#ffffff'); S.c.userData.fx.material.uniforms.c.value.set('#ffb0b0');
        const v = ease(t / 2.8); c.position.set(XS + 0.05, lerp(1.6, 1.68, v), lerp(4.3, 3.9, v)); c.lookAt(XS, lerp(1.2, 1.3, v), 0);
        /* olhos vão para a câmera quando o nome é dito (5,54 s absolutos = 0,94 local) */
        const o = ease((t - 0.85) / 0.25); S.b.olhar(lerp(-0.7, 0, o), lerp(0.1, -0.15, o)); S.b.hd.rotation.y = lerp(-0.25, 0, o);
        S.b.piscar(t > 2.0 && t < 2.12 ? 1 : 0);
      },
      depois(ctx, W, H, t) {
        /* linhas vermelhas de velocidade saindo do centro */
        setSeed(5 + Math.floor(t * 12)); ctx.save(); ctx.translate(505, 860);
        for (let i = 0; i < 46; i++) { const a = rnd() * Math.PI * 2, r0 = 420 + rnd() * 260, L = 160 + rnd() * 320; ctx.strokeStyle = `rgba(230,30,35,${0.35 + rnd() * 0.5})`; ctx.lineWidth = 3 + rnd() * 6;
          ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 1.4); ctx.lineTo(Math.cos(a) * (r0 + L), Math.sin(a) * (r0 + L) * 1.4); ctx.stroke(); }
        ctx.restore();
        /* título: STÁ branco + LIN vermelho, entra com batida; subtítulo espaçado */
        const a = clamp(t / 0.18); const sc = 1.25 - 0.25 * easeOut(t / 0.3);
        ctx.save(); ctx.globalAlpha = a; ctx.translate(505, 1150); ctx.scale(sc, sc); ctx.font = '900 170px Poppins'; ctx.textBaseline = 'middle';
        const w1 = ctx.measureText('STÁ').width, w2 = ctx.measureText('LIN').width; const x0 = -(w1 + w2) / 2;
        ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#0d0506'; ctx.textAlign = 'left';
        ctx.strokeText('STÁ', x0, 0); ctx.strokeText('LIN', x0 + w1, 0); ctx.fillStyle = '#ffffff'; ctx.fillText('STÁ', x0, 0); ctx.fillStyle = '#ff2a2f'; ctx.fillText('LIN', x0 + w1, 0);
        ctx.font = '700 44px Poppins'; ctx.letterSpacing = '5px'; ctx.textAlign = 'center'; ctx.lineWidth = 9; const sub = 'NUNCA PARE DE APLAUDIR';
        ctx.strokeText(sub, 0, 120); ctx.fillStyle = '#f4efe6'; ctx.fillText(sub, 0, 120); ctx.restore();
      },
    };
  },
};
